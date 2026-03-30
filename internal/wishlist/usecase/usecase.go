package usecase

import (
	"context"

	"poc_ecommerce/internal/product/entity"
)

// UseCase define los casos de uso de la wishlist.
type UseCase interface {
	Add(ctx context.Context, userID, productID int64) error
	Remove(ctx context.Context, userID, productID int64) error
	ListProducts(ctx context.Context, userID int64) ([]entity.Product, error)
	HasProduct(ctx context.Context, userID, productID int64) (bool, error)
}
