package entity

import "time"

type OrderStatus string

const (
	OrderStatusPendiente     OrderStatus = "pendiente"
	OrderStatusPagada        OrderStatus = "pagada"
	OrderStatusEnPreparacion OrderStatus = "en_preparacion"
	OrderStatusEnviada       OrderStatus = "enviada"
	OrderStatusCancelada     OrderStatus = "cancelada"
)

type Order struct {
	ID            int64       `json:"id"`
	CustomerEmail string      `json:"customer_email"`
	CustomerName  string      `json:"customer_name"`
	Address       string      `json:"address"`
	Phone         string      `json:"phone"`
	Status        OrderStatus `json:"status"`
	Total         float64     `json:"total"`
	DiscountTotal float64     `json:"discount_total,omitempty"`
	CouponCode    string      `json:"coupon_code,omitempty"`
	Items         []OrderItem `json:"items,omitempty"`
	CreatedAt     time.Time   `json:"created_at"`
	UpdatedAt     time.Time   `json:"updated_at"`
}

type OrderItem struct {
	ID          int64   `json:"id"`
	OrderID     int64   `json:"order_id"`
	ProductID   int64   `json:"product_id"`
	ProductName string  `json:"product_name,omitempty"`
	ProductSlug string  `json:"product_slug,omitempty"`
	Quantity    int     `json:"quantity"`
	UnitPrice   float64 `json:"unit_price"`
	Subtotal    float64 `json:"subtotal"`
}
