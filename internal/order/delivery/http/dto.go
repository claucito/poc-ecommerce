package http

// CartItemRequest ítem del carrito en peticiones HTTP (validar orden, validar cupón, crear orden).
type CartItemRequest struct {
	ProductID int64   `json:"product_id"`
	Quantity  int     `json:"quantity"`
	UnitPrice float64 `json:"unit_price"`
}

// ValidateOrderRequest cuerpo de POST /api/orders/validate.
type ValidateOrderRequest struct {
	Items []CartItemRequest `json:"items"`
}

// ValidateOrderResponse respuesta de validación de orden.
type ValidateOrderResponse struct {
	Status string `json:"status"`
}

// CreateOrderRequest cuerpo de POST /api/orders (checkout).
type CreateOrderRequest struct {
	CustomerEmail string            `json:"customer_email"`
	CustomerName  string            `json:"customer_name"`
	Address       string            `json:"address"`
	Phone         string            `json:"phone"`
	Items         []CartItemRequest  `json:"items"`
	CouponCode    string            `json:"coupon_code,omitempty"`
	CouponCodes   []string          `json:"coupon_codes,omitempty"`
}

// ValidateCouponRequest cuerpo de POST /api/coupons/validate.
type ValidateCouponRequest struct {
	Code  string            `json:"code"`
	Items []CartItemRequest `json:"items"`
}

// ValidateCouponResponse respuesta de validación de cupón.
type ValidateCouponResponse struct {
	Valid          bool    `json:"valid"`
	DiscountAmount float64 `json:"discount_amount"`
}

// UpdateStatusRequest cuerpo de PATCH /api/admin/orders/:id/status.
type UpdateStatusRequest struct {
	Status string `json:"status"`
}

// UpdateStatusResponse respuesta de actualización de estado.
type UpdateStatusResponse struct {
	Status string `json:"status"`
}
