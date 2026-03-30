package service

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/coupon/entity"
	"poc_ecommerce/internal/coupon/repository"
	"poc_ecommerce/internal/coupon/repository/sqlite"
)

type Service struct {
	repo repository.Repository
}

// NewService crea el service creando internamente el repository a partir de la DB.
func NewService(db *sql.DB) *Service {
	return &Service{repo: sqlite.NewCouponRepository(db)}
}

func (s *Service) List(ctx context.Context) ([]entity.Coupon, error) {
	return s.repo.List(ctx)
}

func (s *Service) GetByID(ctx context.Context, id int64) (*entity.Coupon, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *Service) GetByCode(ctx context.Context, code string) (*entity.Coupon, error) {
	return s.repo.GetByCode(ctx, code)
}

func (s *Service) IncrementUsage(ctx context.Context, id int64) error {
	return s.repo.IncrementUsage(ctx, id)
}

func (s *Service) Create(ctx context.Context, c *entity.Coupon) error {
	return s.repo.Create(ctx, c)
}

func (s *Service) Update(ctx context.Context, c *entity.Coupon) error {
	return s.repo.Update(ctx, c)
}

func (s *Service) Delete(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
