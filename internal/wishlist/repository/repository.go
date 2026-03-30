package repository

import (
	"context"

	"poc_ecommerce/internal/product/entity"
)

// Repository define el puerto de persistencia de la wishlist (relación usuario-producto).
type Repository interface {
	Add(ctx context.Context, userID, productID int64) error
	Remove(ctx context.Context, userID, productID int64) error
	ListProductIDs(ctx context.Context, userID int64) ([]int64, error)
	ListProducts(ctx context.Context, userID int64) ([]entity.Product, error)
	HasProduct(ctx context.Context, userID, productID int64) (bool, error)
}
