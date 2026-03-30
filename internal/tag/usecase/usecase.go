package usecase

import (
	"context"

	"poc_ecommerce/internal/tag/entity"
)

// UseCase define los casos de uso del dominio Tag (admin CRUD).
type UseCase interface {
	List(ctx context.Context) ([]entity.Tag, error)
	GetByID(ctx context.Context, id int64) (*entity.Tag, error)
	Create(ctx context.Context, t *entity.Tag) error
	Update(ctx context.Context, t *entity.Tag) error
	Delete(ctx context.Context, id int64) error
}
