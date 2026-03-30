package entity

import "time"

type DiscountType string

const (
	CouponTypeFixed      DiscountType = "fixed"
	CouponTypePercentage DiscountType = "percentage"
)

type Scope string

const (
	ScopeCart       Scope = "cart"
	ScopeProduct    Scope = "product"
	ScopeProducts   Scope = "products"
	ScopeCategories Scope = "categories"
)

type Coupon struct {
	ID                int64        `json:"id"`
	Code              string       `json:"code"`
	Type              DiscountType `json:"type"`
	Value             float64      `json:"value"`
	Scope             Scope        `json:"scope"`
	ProductID         *int64       `json:"product_id,omitempty"`
	ProductIDs        []int64      `json:"product_ids,omitempty"`
	CategoryIDs       []int64      `json:"category_ids,omitempty"`
	Active            bool         `json:"active"`
	Stackable         bool         `json:"stackable"`
	MinOrderAmount    float64      `json:"min_order_amount"`
	MaxDiscountAmount float64      `json:"max_discount_amount"`
	MaxUses           int          `json:"max_uses"`
	UsageCount        int          `json:"usage_count"`
	ValidFrom         time.Time     `json:"valid_from"`
	ValidUntil        time.Time     `json:"valid_until"`
	CreatedAt         time.Time     `json:"created_at"`
	UpdatedAt         time.Time     `json:"updated_at"`
}
