package service

import (
	"context"
	"database/sql"
	"strings"

	"poc_ecommerce/internal/product/entity"
	"poc_ecommerce/internal/product/repository"
	productsqlite "poc_ecommerce/internal/product/repository/sqlite"
	tagrepository "poc_ecommerce/internal/tag/repository"
	tagsqlite "poc_ecommerce/internal/tag/repository/sqlite"
)

type Service struct {
	repo    repository.Repository
	tagRepo tagrepository.Repository
}

// NewService crea el service creando internamente los repositories (producto y tag) a partir de la DB.
func NewService(db *sql.DB) *Service {
	return &Service{
		repo:    productsqlite.NewProductRepository(db),
		tagRepo: tagsqlite.NewTagRepository(db),
	}
}

func (s *Service) List(ctx context.Context, filter entity.Filter) ([]entity.Product, error) {
	return s.repo.List(ctx, filter)
}

func (s *Service) Count(ctx context.Context, filter entity.Filter) (int, error) {
	return s.repo.Count(ctx, filter)
}

func (s *Service) GetByID(ctx context.Context, id int64) (*entity.Product, error) {
	p, err := s.repo.GetByID(ctx, id)
	if err != nil || p == nil {
		return p, err
	}
	tags, _ := s.tagRepo.GetByProductID(ctx, id)
	p.Tags = tags
	return p, nil
}

func (s *Service) GetBySlug(ctx context.Context, slug string) (*entity.Product, error) {
	p, err := s.repo.GetBySlug(ctx, slug)
	if err != nil || p == nil {
		return p, err
	}
	tags, _ := s.tagRepo.GetByProductID(ctx, p.ID)
	p.Tags = tags
	return p, nil
}

func (s *Service) UpdateStock(ctx context.Context, productID int64, delta int) error {
	return s.repo.UpdateStock(ctx, productID, delta)
}

func (s *Service) Create(ctx context.Context, p *entity.Product) error {
	p.Slug = slug(p.Name)
	return s.repo.Create(ctx, p)
}

func (s *Service) Update(ctx context.Context, p *entity.Product) error {
	p.Slug = slug(p.Name)
	return s.repo.Update(ctx, p)
}

func (s *Service) Delete(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}

func (s *Service) SetProductTags(ctx context.Context, productID int64, tagIDs []int64) error {
	return s.tagRepo.SetProductTags(ctx, productID, tagIDs)
}

func slug(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	var b strings.Builder
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		} else if r == ' ' || r == '_' {
			b.WriteRune('-')
		}
	}
	return strings.Trim(b.String(), "-")
}
