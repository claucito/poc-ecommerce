package usecase

import (
	"context"

	"poc_ecommerce/internal/category/entity"
)

// UseCase define los casos de uso del dominio Category (admin CRUD).
// El catálogo público (ListCategories, GetBySlug) se orquesta desde el use case de catalog.
type UseCase interface {
	List(ctx context.Context) ([]entity.Category, error)
	GetByID(ctx context.Context, id int64) (*entity.Category, error)
	Create(ctx context.Context, c *entity.Category) error
	Update(ctx context.Context, c *entity.Category) error
	Delete(ctx context.Context, id int64) error
}
