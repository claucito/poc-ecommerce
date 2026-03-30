package service

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/product/entity"
	"poc_ecommerce/internal/wishlist/repository"
	"poc_ecommerce/internal/wishlist/repository/sqlite"
)

type Service struct {
	repo repository.Repository
}

// NewService crea el service creando internamente el repository a partir de la DB.
func NewService(db *sql.DB) *Service {
	return &Service{repo: sqlite.NewWishlistRepository(db)}
}

func (s *Service) Add(ctx context.Context, userID, productID int64) error {
	return s.repo.Add(ctx, userID, productID)
}

func (s *Service) Remove(ctx context.Context, userID, productID int64) error {
	return s.repo.Remove(ctx, userID, productID)
}

func (s *Service) ListProducts(ctx context.Context, userID int64) ([]entity.Product, error) {
	return s.repo.ListProducts(ctx, userID)
}

func (s *Service) HasProduct(ctx context.Context, userID, productID int64) (bool, error) {
	return s.repo.HasProduct(ctx, userID, productID)
}
