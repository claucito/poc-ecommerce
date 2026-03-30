package service

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/banner/entity"
	"poc_ecommerce/internal/banner/repository"
	"poc_ecommerce/internal/banner/repository/sqlite"
)

type Service struct {
	repo repository.Repository
}

// NewService crea el service creando internamente el repository a partir de la DB.
func NewService(db *sql.DB) *Service {
	return &Service{repo: sqlite.NewBannerRepository(db)}
}

func (s *Service) List(ctx context.Context) ([]entity.Banner, error) {
	return s.repo.List(ctx)
}

func (s *Service) Create(ctx context.Context, b *entity.Banner) error {
	return s.repo.Create(ctx, b)
}

func (s *Service) Update(ctx context.Context, b *entity.Banner) error {
	return s.repo.Update(ctx, b)
}

func (s *Service) Delete(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
