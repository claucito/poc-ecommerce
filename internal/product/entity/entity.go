package entity

import (
	"time"

	catentity "poc_ecommerce/internal/category/entity"
	tagentity "poc_ecommerce/internal/tag/entity"
)

type Product struct {
	ID             int64               `json:"id"`
	CategoryID     int64               `json:"category_id"`
	Category       *catentity.Category `json:"category,omitempty"`
	Name           string              `json:"name"`
	Slug           string              `json:"slug"`
	Description    string              `json:"description"`
	Price          float64             `json:"price"`
	DiscountType   string              `json:"discount_type,omitempty"`
	DiscountValue  float64             `json:"discount_value,omitempty"`
	Stock          int                 `json:"stock"`
	ImageURL       string              `json:"image_url"`
	Images         []string            `json:"images,omitempty"`
	Active         bool                `json:"active"`
	Featured       bool                `json:"featured"`
	IsNew          bool                `json:"is_new"`
	Tags           []tagentity.Tag     `json:"tags,omitempty"`
	CreatedAt      time.Time           `json:"created_at"`
	UpdatedAt      time.Time           `json:"updated_at"`
}
