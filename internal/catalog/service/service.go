package service

import (
	"context"

	bannerentity "poc_ecommerce/internal/banner/entity"
	categoryentity "poc_ecommerce/internal/category/entity"
	productentity "poc_ecommerce/internal/product/entity"
)

// CategoryReader interfaz mínima que el catálogo necesita de categorías (evita depender del repo).
type CategoryReader interface {
	List(ctx context.Context) ([]categoryentity.Category, error)
	GetBySlug(ctx context.Context, slug string) (*categoryentity.Category, error)
}

// ProductReader interfaz mínima que el catálogo necesita de productos.
type ProductReader interface {
	List(ctx context.Context, filter productentity.Filter) ([]productentity.Product, error)
	GetBySlug(ctx context.Context, slug string) (*productentity.Product, error)
}

// BannerReader interfaz mínima que el catálogo necesita de banners.
type BannerReader interface {
	List(ctx context.Context) ([]bannerentity.Banner, error)
}

type Service struct {
	categories CategoryReader
	products   ProductReader
	banners    BannerReader
}

// NewService crea el service inyectando los readers (use cases de category, product, banner).
// El catálogo no conoce la persistencia de otros dominios.
func NewService(categories CategoryReader, products ProductReader, banners BannerReader) *Service {
	return &Service{categories: categories, products: products, banners: banners}
}

func (s *Service) ListCategories(ctx context.Context) ([]categoryentity.Category, error) {
	return s.categories.List(ctx)
}

func (s *Service) GetCategoryBySlug(ctx context.Context, slug string) (*categoryentity.Category, error) {
	return s.categories.GetBySlug(ctx, slug)
}

func (s *Service) ListProducts(ctx context.Context, filter productentity.Filter) ([]productentity.Product, error) {
	return s.products.List(ctx, filter)
}

func (s *Service) GetProductBySlug(ctx context.Context, slug string) (*productentity.Product, error) {
	return s.products.GetBySlug(ctx, slug)
}

func (s *Service) SearchProducts(ctx context.Context, q string, limit, offset int) ([]productentity.Product, error) {
	if limit <= 0 {
		limit = 20
	}
	return s.products.List(ctx, productentity.Filter{
		Search: q,
		Active: boolPtr(true),
		Limit:  limit,
		Offset: offset,
	})
}

func (s *Service) ListBanners(ctx context.Context) ([]bannerentity.Banner, error) {
	return s.banners.List(ctx)
}

func (s *Service) ListFeatured(ctx context.Context, limit int) ([]productentity.Product, error) {
	if limit <= 0 {
		limit = 8
	}
	return s.products.List(ctx, productentity.Filter{
		Active:   boolPtr(true),
		Featured: boolPtr(true),
		Limit:    limit,
	})
}

func (s *Service) ListNew(ctx context.Context, limit int) ([]productentity.Product, error) {
	if limit <= 0 {
		limit = 8
	}
	return s.products.List(ctx, productentity.Filter{
		Active: boolPtr(true),
		IsNew:  boolPtr(true),
		Limit:  limit,
	})
}

func (s *Service) ProductsByCategory(ctx context.Context, categorySlug string, limit int) ([]productentity.Product, error) {
	cat, err := s.categories.GetBySlug(ctx, categorySlug)
	if err != nil || cat == nil {
		return nil, err
	}
	if limit <= 0 {
		limit = 8
	}
	return s.products.List(ctx, productentity.Filter{
		CategoryID: &cat.ID,
		Active:     boolPtr(true),
		Limit:      limit,
	})
}

func boolPtr(b bool) *bool { return &b }
