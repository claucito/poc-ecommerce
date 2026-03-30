package repository

import (
	"context"

	"poc_ecommerce/internal/product/entity"
)

// Repository define el puerto de persistencia del dominio Product.
type Repository interface {
	List(ctx context.Context, filter entity.Filter) ([]entity.Product, error)
	Count(ctx context.Context, filter entity.Filter) (int, error)
	GetByID(ctx context.Context, id int64) (*entity.Product, error)
	GetBySlug(ctx context.Context, slug string) (*entity.Product, error)
	Create(ctx context.Context, p *entity.Product) error
	Update(ctx context.Context, p *entity.Product) error
	Delete(ctx context.Context, id int64) error
	UpdateStock(ctx context.Context, productID int64, delta int) error
}
