package usecase

import (
	"context"

	"poc_ecommerce/internal/product/entity"
)

// UseCase define los casos de uso del dominio Product (admin CRUD).
// Las lecturas de catálogo (ListFeatured, GetBySlug para tienda) se orquestan desde catalog.
type UseCase interface {
	List(ctx context.Context, filter entity.Filter) ([]entity.Product, error)
	Count(ctx context.Context, filter entity.Filter) (int, error)
	GetByID(ctx context.Context, id int64) (*entity.Product, error)
	Create(ctx context.Context, p *entity.Product) error
	Update(ctx context.Context, p *entity.Product) error
	Delete(ctx context.Context, id int64) error
	SetProductTags(ctx context.Context, productID int64, tagIDs []int64) error
}
