package usecase

import (
	"context"

	"poc_ecommerce/internal/order/entity"
)

// UseCase define los casos de uso del dominio Order.
type UseCase interface {
	ValidateOrder(ctx context.Context, items []entity.CartItem) error
	CreateOrder(ctx context.Context, req entity.CheckoutRequest) (*entity.Order, error)
	GetOrder(ctx context.Context, id int64) (*entity.Order, error)
	ListOrders(ctx context.Context, filter entity.Filter) ([]entity.Order, error)
	// ListOrdersByCustomer lista órdenes por email del cliente (para "mis órdenes"); evita que el caller conozca Filter.
	ListOrdersByCustomer(ctx context.Context, customerEmail string, limit, offset int) ([]entity.Order, error)
	CountOrders(ctx context.Context, filter entity.Filter) (int, error)
	UpdateOrderStatus(ctx context.Context, id int64, status entity.OrderStatus) error
	ValidateCoupon(ctx context.Context, code string, items []entity.CartItem) (discountAmount float64, err error)
}

// MetricsUseCase dashboard de métricas (órdenes/ventas).
type MetricsUseCase interface {
	Dashboard(ctx context.Context, period string) (*entity.MetricsResult, error)
}
