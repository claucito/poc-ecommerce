package usecase

import (
	"context"

	"poc_ecommerce/internal/banner/entity"
)

// UseCase define los casos de uso del dominio Banner (admin CRUD).
type UseCase interface {
	List(ctx context.Context) ([]entity.Banner, error)
	Create(ctx context.Context, b *entity.Banner) error
	Update(ctx context.Context, b *entity.Banner) error
	Delete(ctx context.Context, id int64) error
}
