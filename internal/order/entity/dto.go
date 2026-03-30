package entity

// CartItem representa un ítem del carrito para validación y creación de orden.
type CartItem struct {
	ProductID int64   `json:"product_id"`
	Quantity  int     `json:"quantity"`
	UnitPrice float64 `json:"unit_price"`
	Name      string  `json:"name"`
	ImageURL  string  `json:"image_url"`
}

// CheckoutRequest es el DTO de entrada para crear una orden.
type CheckoutRequest struct {
	CustomerEmail string     `json:"customer_email"`
	CustomerName  string     `json:"customer_name"`
	Address       string     `json:"address"`
	Phone         string     `json:"phone"`
	CardNumber    string     `json:"card_number"`
	CardExpiry    string     `json:"card_expiry"`
	CardCVV       string     `json:"card_cvv"`
	Items         []CartItem  `json:"items"`
	CouponCode    string     `json:"coupon_code,omitempty"`
	CouponCodes   []string   `json:"coupon_codes,omitempty"`
}

// DailySale resultado de métricas por día.
type DailySale struct {
	Date  string  `json:"date"`
	Total float64 `json:"total"`
	Count int     `json:"count"`
}

// MonthlySale resultado de métricas por mes.
type MonthlySale struct {
	YearMonth string  `json:"year_month"`
	Total     float64 `json:"total"`
	Count     int     `json:"count"`
}

// MetricsResult resultado del dashboard de métricas.
type MetricsResult struct {
	TotalRevenue float64       `json:"total_revenue"`
	OrderCount   int           `json:"order_count"`
	DailySales   []DailySale   `json:"daily_sales,omitempty"`
	MonthlySales []MonthlySale `json:"monthly_sales,omitempty"`
}
