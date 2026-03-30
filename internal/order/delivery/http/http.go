package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	ordererrors "poc_ecommerce/internal/order/errors"
	"poc_ecommerce/internal/order/entity"
	"poc_ecommerce/internal/order/usecase"
	"poc_ecommerce/internal/pkg/httputil"
)

// Handler expone el dominio Order por HTTP. Solo accede a los use cases inyectados (órdenes y métricas).
type Handler struct {
	orders  usecase.UseCase
	metrics usecase.MetricsUseCase
}

// NewHandler construye el handler con los use cases de órdenes y métricas.
func NewHandler(orders usecase.UseCase, metrics usecase.MetricsUseCase) *Handler {
	return &Handler{orders: orders, metrics: metrics}
}

func (h *Handler) ValidateOrder(w http.ResponseWriter, r *http.Request) {
	var req ValidateOrderRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	items := cartItemsFromRequest(req.Items)
	if err := h.orders.ValidateOrder(r.Context(), items); err != nil {
		code := http.StatusBadRequest
		if !errors.Is(err, ordererrors.ErrCartInvalid) && !errors.Is(err, ordererrors.ErrStock) {
			code = http.StatusInternalServerError
		}
		httputil.RespondErr(w, err, code)
		return
	}
	httputil.RespondJSON(w, ValidateOrderResponse{Status: "ok"})
}

func (h *Handler) CreateOrder(w http.ResponseWriter, r *http.Request) {
	var req CreateOrderRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	checkout := entity.CheckoutRequest{
		CustomerEmail: req.CustomerEmail,
		CustomerName:  req.CustomerName,
		Address:       req.Address,
		Phone:         req.Phone,
		Items:         cartItemsFromRequest(req.Items),
		CouponCode:    req.CouponCode,
		CouponCodes:   req.CouponCodes,
	}
	order, err := h.orders.CreateOrder(r.Context(), checkout)
	if err != nil {
		code := http.StatusBadRequest
		if !errors.Is(err, ordererrors.ErrCartInvalid) && !errors.Is(err, ordererrors.ErrStock) && !errors.Is(err, ordererrors.ErrCouponInvalid) {
			code = http.StatusInternalServerError
		}
		httputil.RespondErr(w, err, code)
		return
	}
	if order == nil {
		http.Error(w, "carrito inválido o vacío", http.StatusBadRequest)
		return
	}
	httputil.RespondJSON(w, order)
}

func (h *Handler) ValidateCoupon(w http.ResponseWriter, r *http.Request) {
	var req ValidateCouponRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	items := cartItemsFromRequest(req.Items)
	discount, err := h.orders.ValidateCoupon(r.Context(), req.Code, items)
	if err != nil {
		code := http.StatusBadRequest
		if !errors.Is(err, ordererrors.ErrCouponInvalid) {
			code = http.StatusInternalServerError
		}
		httputil.RespondErr(w, err, code)
		return
	}
	httputil.RespondJSON(w, ValidateCouponResponse{Valid: discount >= 0, DiscountAmount: discount})
}

func (h *Handler) GetOrder(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	order, err := h.orders.GetOrder(r.Context(), id)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	if order == nil {
		http.NotFound(w, r)
		return
	}
	httputil.RespondJSON(w, order)
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	filter := entity.Filter{
		Status:         r.URL.Query().Get("status"),
		CustomerSearch: strings.TrimSpace(r.URL.Query().Get("q")),
		DateFrom:       r.URL.Query().Get("date_from"),
		DateTo:         r.URL.Query().Get("date_to"),
	}
	if limit, _ := strconv.Atoi(r.URL.Query().Get("limit")); limit > 0 {
		filter.Limit = limit
	}
	if filter.Limit <= 0 {
		filter.Limit = 50
	}
	if offset, _ := strconv.Atoi(r.URL.Query().Get("offset")); offset > 0 {
		filter.Offset = offset
	}
	list, err := h.orders.ListOrders(r.Context(), filter)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	total, _ := h.orders.CountOrders(r.Context(), filter)
	httputil.RespondJSON(w, map[string]interface{}{"items": list, "total": total})
}

func (h *Handler) UpdateStatus(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	var req UpdateStatusRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	status := entity.OrderStatus(req.Status)
	switch status {
	case entity.OrderStatusPendiente, entity.OrderStatusPagada, entity.OrderStatusEnPreparacion, entity.OrderStatusEnviada, entity.OrderStatusCancelada:
	default:
		http.Error(w, "status inválido", http.StatusBadRequest)
		return
	}
	if err := h.orders.UpdateOrderStatus(r.Context(), id, status); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, UpdateStatusResponse{Status: "ok"})
}

func (h *Handler) Dashboard(w http.ResponseWriter, r *http.Request) {
	period := r.URL.Query().Get("period")
	res, err := h.metrics.Dashboard(r.Context(), period)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, res)
}

func cartItemsFromRequest(items []CartItemRequest) []entity.CartItem {
	if len(items) == 0 {
		return nil
	}
	out := make([]entity.CartItem, len(items))
	for i := range items {
		out[i] = entity.CartItem{
			ProductID: items[i].ProductID,
			Quantity:  items[i].Quantity,
			UnitPrice: items[i].UnitPrice,
		}
	}
	return out
}
