package usecase

import (
	"context"

	bannerentity "poc_ecommerce/internal/banner/entity"
	categoryentity "poc_ecommerce/internal/category/entity"
	productentity "poc_ecommerce/internal/product/entity"
)

// UseCase define los casos de uso del catálogo público (tienda).
// Orquesta repositorios de category, product y banner.
type UseCase interface {
	ListCategories(ctx context.Context) ([]categoryentity.Category, error)
	GetCategoryBySlug(ctx context.Context, slug string) (*categoryentity.Category, error)
	ListProducts(ctx context.Context, filter productentity.Filter) ([]productentity.Product, error)
	GetProductBySlug(ctx context.Context, slug string) (*productentity.Product, error)
	SearchProducts(ctx context.Context, q string, limit, offset int) ([]productentity.Product, error)
	ListBanners(ctx context.Context) ([]bannerentity.Banner, error)
	ListFeatured(ctx context.Context, limit int) ([]productentity.Product, error)
	ListNew(ctx context.Context, limit int) ([]productentity.Product, error)
	ProductsByCategory(ctx context.Context, categorySlug string, limit int) ([]productentity.Product, error)
}
