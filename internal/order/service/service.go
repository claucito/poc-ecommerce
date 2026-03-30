package service

import (
	"context"
	"database/sql"
	"fmt"
	"strings"
	"time"

	couponentity "poc_ecommerce/internal/coupon/entity"
	ordererrors "poc_ecommerce/internal/order/errors"
	orderentity "poc_ecommerce/internal/order/entity"
	"poc_ecommerce/internal/order/repository"
	ordersqlite "poc_ecommerce/internal/order/repository/sqlite"
	productentity "poc_ecommerce/internal/product/entity"
)

// ProductProvider interfaz mínima que order necesita de productos (evita depender del repo de product).
type ProductProvider interface {
	GetByID(ctx context.Context, id int64) (*productentity.Product, error)
	UpdateStock(ctx context.Context, productID int64, delta int) error
}

// CouponProvider interfaz mínima que order necesita de cupones.
type CouponProvider interface {
	GetByCode(ctx context.Context, code string) (*couponentity.Coupon, error)
	IncrementUsage(ctx context.Context, id int64) error
}

type Service struct {
	repo     repository.Repository
	products ProductProvider
	coupons  CouponProvider
}

// NewService crea el service creando solo el repository de órdenes; product y coupon se inyectan como interfaces.
func NewService(db *sql.DB, products ProductProvider, coupons CouponProvider) *Service {
	return &Service{
		repo:     ordersqlite.NewOrderRepository(db),
		products: products,
		coupons:  coupons,
	}
}

func (s *Service) ValidateOrder(ctx context.Context, items []orderentity.CartItem) error {
	if len(items) == 0 {
		return ordererrors.ErrCartInvalid
	}
	for _, it := range items {
		prod, err := s.products.GetByID(ctx, it.ProductID)
		if err != nil || prod == nil {
			return fmt.Errorf("%w: producto no encontrado (id %d)", ordererrors.ErrCartInvalid, it.ProductID)
		}
		if it.Quantity <= 0 {
			return fmt.Errorf("%w: cantidad inválida para %s", ordererrors.ErrCartInvalid, prod.Name)
		}
		if prod.Stock < it.Quantity {
			return fmt.Errorf("%w: no hay stock suficiente para \"%s\" (solicitado: %d, disponible: %d)", ordererrors.ErrStock, prod.Name, it.Quantity, prod.Stock)
		}
	}
	return nil
}

func (s *Service) CreateOrder(ctx context.Context, req orderentity.CheckoutRequest) (*orderentity.Order, error) {
	if err := s.ValidateOrder(ctx, req.Items); err != nil {
		return nil, err
	}
	var subtotal float64
	var items []orderentity.OrderItem
	for _, it := range req.Items {
		prod, _ := s.products.GetByID(ctx, it.ProductID)
		if prod == nil {
			continue
		}
		sub := it.UnitPrice * float64(it.Quantity)
		subtotal += sub
		items = append(items, orderentity.OrderItem{
			ProductID: it.ProductID,
			Quantity:  it.Quantity,
			UnitPrice: it.UnitPrice,
			Subtotal:  sub,
		})
	}
	if subtotal == 0 || len(items) == 0 {
		return nil, ordererrors.ErrCartInvalid
	}
	codes := req.CouponCodes
	if len(codes) == 0 && req.CouponCode != "" {
		codes = []string{req.CouponCode}
	}
	var discountTotal float64
	var appliedCoupons []*couponentity.Coupon
	for _, code := range codes {
		code = strings.TrimSpace(strings.ToUpper(code))
		if code == "" {
			continue
		}
		disc, coup, err := s.applyCoupon(ctx, code, items)
		if err != nil {
			return nil, err
		}
		if coup == nil {
			continue
		}
		if len(appliedCoupons) > 0 {
			if !coup.Stackable {
				return nil, fmt.Errorf("%w: el cupón %s no es acumulable con otros", ordererrors.ErrCouponInvalid, coup.Code)
			}
			for _, prev := range appliedCoupons {
				if !prev.Stackable {
					return nil, fmt.Errorf("%w: el cupón %s no es acumulable con otros", ordererrors.ErrCouponInvalid, prev.Code)
				}
			}
		}
		discountTotal += disc
		appliedCoupons = append(appliedCoupons, coup)
	}
	total := subtotal - discountTotal
	if total < 0 {
		total = 0
	}
	couponCode := ""
	for i, coup := range appliedCoupons {
		if i > 0 {
			couponCode += ","
		}
		couponCode += coup.Code
	}
	o := &orderentity.Order{
		CustomerEmail: req.CustomerEmail,
		CustomerName:  req.CustomerName,
		Address:       req.Address,
		Phone:         req.Phone,
		Status:        orderentity.OrderStatusPagada,
		Total:         total,
		DiscountTotal: discountTotal,
		CouponCode:    couponCode,
		Items:         items,
	}
	if err := s.repo.Create(ctx, o); err != nil {
		return nil, err
	}
	for _, coup := range appliedCoupons {
		_ = s.coupons.IncrementUsage(ctx, coup.ID)
	}
	for _, it := range items {
		_ = s.products.UpdateStock(ctx, it.ProductID, -it.Quantity)
	}
	return o, nil
}

func (s *Service) applyCoupon(ctx context.Context, code string, items []orderentity.OrderItem) (float64, *couponentity.Coupon, error) {
	c, err := s.coupons.GetByCode(ctx, code)
	if err != nil || c == nil {
		return 0, nil, fmt.Errorf("%w: cupón no encontrado o sin usos disponibles", ordererrors.ErrCouponInvalid)
	}
	now := time.Now()
	if now.Before(c.ValidFrom) {
		return 0, nil, fmt.Errorf("%w: cupón aún no vigente", ordererrors.ErrCouponInvalid)
	}
	if now.After(c.ValidUntil) {
		return 0, nil, fmt.Errorf("%w: cupón expirado", ordererrors.ErrCouponInvalid)
	}
	var cartSubtotal float64
	for _, it := range items {
		cartSubtotal += it.Subtotal
	}
	if c.MinOrderAmount > 0 && cartSubtotal < c.MinOrderAmount {
		return 0, nil, fmt.Errorf("%w: el cupón requiere un monto mínimo de compra de $%.0f", ordererrors.ErrCouponInvalid, c.MinOrderAmount)
	}
	var disc float64
	switch c.Scope {
	case couponentity.ScopeCart:
		disc = s.calcCartDiscount(c, items)
	case couponentity.ScopeProduct:
		if c.ProductID == nil {
			return 0, nil, fmt.Errorf("%w: cupón de producto sin producto asociado", ordererrors.ErrCouponInvalid)
		}
		disc = s.calcProductDiscount(c, items)
	case couponentity.ScopeProducts:
		if len(c.ProductIDs) == 0 {
			return 0, nil, fmt.Errorf("%w: cupón de productos sin lista asociada", ordererrors.ErrCouponInvalid)
		}
		disc = s.calcProductsDiscount(c, items)
	case couponentity.ScopeCategories:
		if len(c.CategoryIDs) == 0 {
			return 0, nil, fmt.Errorf("%w: cupón de categorías sin lista asociada", ordererrors.ErrCouponInvalid)
		}
		disc = s.calcCategoriesDiscount(ctx, c, items)
	default:
		return 0, nil, nil
	}
	return capDiscount(c, disc), c, nil
}

func (s *Service) calcCartDiscount(c *couponentity.Coupon, items []orderentity.OrderItem) float64 {
	var subtotal float64
	for _, it := range items {
		subtotal += it.Subtotal
	}
	return calcDiscount(c, subtotal)
}

func (s *Service) calcProductDiscount(c *couponentity.Coupon, items []orderentity.OrderItem) float64 {
	if c.ProductID == nil {
		return 0
	}
	var sum float64
	for _, it := range items {
		if it.ProductID == *c.ProductID {
			sum += calcDiscount(c, it.Subtotal)
		}
	}
	return sum
}

func (s *Service) calcProductsDiscount(c *couponentity.Coupon, items []orderentity.OrderItem) float64 {
	allowed := make(map[int64]bool)
	for _, id := range c.ProductIDs {
		allowed[id] = true
	}
	var sum float64
	for _, it := range items {
		if allowed[it.ProductID] {
			sum += calcDiscount(c, it.Subtotal)
		}
	}
	return sum
}

func (s *Service) calcCategoriesDiscount(ctx context.Context, c *couponentity.Coupon, items []orderentity.OrderItem) float64 {
	allowedCategories := make(map[int64]bool)
	for _, id := range c.CategoryIDs {
		allowedCategories[id] = true
	}
	var sum float64
	for _, it := range items {
		prod, _ := s.products.GetByID(ctx, it.ProductID)
		if prod != nil && allowedCategories[prod.CategoryID] {
			sum += calcDiscount(c, it.Subtotal)
		}
	}
	return sum
}

func calcDiscount(c *couponentity.Coupon, amount float64) float64 {
	switch c.Type {
	case couponentity.CouponTypeFixed:
		if c.Value >= amount {
			return amount
		}
		return c.Value
	case couponentity.CouponTypePercentage:
		pct := c.Value
		if pct <= 0 || pct > 100 {
			return 0
		}
		return amount * (pct / 100)
	default:
		return 0
	}
}

func capDiscount(c *couponentity.Coupon, totalDiscount float64) float64 {
	if c.MaxDiscountAmount <= 0 {
		return totalDiscount
	}
	if totalDiscount > c.MaxDiscountAmount {
		return c.MaxDiscountAmount
	}
	return totalDiscount
}

func (s *Service) ValidateCoupon(ctx context.Context, code string, items []orderentity.CartItem) (float64, error) {
	if code == "" || len(items) == 0 {
		return 0, nil
	}
	var orderItems []orderentity.OrderItem
	for _, it := range items {
		orderItems = append(orderItems, orderentity.OrderItem{
			ProductID: it.ProductID,
			Quantity:  it.Quantity,
			UnitPrice: it.UnitPrice,
			Subtotal:  it.UnitPrice * float64(it.Quantity),
		})
	}
	disc, _, err := s.applyCoupon(ctx, code, orderItems)
	return disc, err
}

func (s *Service) GetOrder(ctx context.Context, id int64) (*orderentity.Order, error) {
	o, err := s.repo.GetByID(ctx, id)
	if err != nil || o == nil {
		return o, err
	}
	for i := range o.Items {
		prod, _ := s.products.GetByID(ctx, o.Items[i].ProductID)
		if prod != nil {
			o.Items[i].ProductName = prod.Name
			o.Items[i].ProductSlug = prod.Slug
		}
	}
	return o, nil
}

func (s *Service) ListOrders(ctx context.Context, filter orderentity.Filter) ([]orderentity.Order, error) {
	return s.repo.List(ctx, filter)
}

func (s *Service) ListOrdersByCustomer(ctx context.Context, customerEmail string, limit, offset int) ([]orderentity.Order, error) {
	if limit <= 0 {
		limit = 50
	}
	return s.repo.List(ctx, orderentity.Filter{CustomerEmail: customerEmail, Limit: limit, Offset: offset})
}

func (s *Service) CountOrders(ctx context.Context, filter orderentity.Filter) (int, error) {
	return s.repo.Count(ctx, filter)
}

func (s *Service) UpdateOrderStatus(ctx context.Context, id int64, status orderentity.OrderStatus) error {
	return s.repo.UpdateStatus(ctx, id, status)
}

// CreateOrderDirect inserta una orden con ítems (para seed/admin); no valida carrito ni cupones.
func (s *Service) CreateOrderDirect(ctx context.Context, o *orderentity.Order) error {
	return s.repo.Create(ctx, o)
}
