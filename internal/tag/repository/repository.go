package repository

import (
	"context"

	"poc_ecommerce/internal/tag/entity"
)

// Repository define el puerto de persistencia del dominio Tag.
type Repository interface {
	List(ctx context.Context) ([]entity.Tag, error)
	GetByID(ctx context.Context, id int64) (*entity.Tag, error)
	GetBySlug(ctx context.Context, slug string) (*entity.Tag, error)
	Create(ctx context.Context, t *entity.Tag) error
	Update(ctx context.Context, t *entity.Tag) error
	Delete(ctx context.Context, id int64) error
	GetByProductID(ctx context.Context, productID int64) ([]entity.Tag, error)
	SetProductTags(ctx context.Context, productID int64, tagIDs []int64) error
}
