package repository

import (
	"context"

	"poc_ecommerce/internal/banner/entity"
)

// Repository define el puerto de persistencia del dominio Banner.
type Repository interface {
	List(ctx context.Context) ([]entity.Banner, error)
	Create(ctx context.Context, b *entity.Banner) error
	Update(ctx context.Context, b *entity.Banner) error
	Delete(ctx context.Context, id int64) error
}
