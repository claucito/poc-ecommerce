package repository

import (
	"context"

	"poc_ecommerce/internal/category/entity"
)

// Repository define el puerto de persistencia del dominio Category (arquitectura hexagonal).
type Repository interface {
	List(ctx context.Context) ([]entity.Category, error)
	GetByID(ctx context.Context, id int64) (*entity.Category, error)
	GetBySlug(ctx context.Context, slug string) (*entity.Category, error)
	Create(ctx context.Context, c *entity.Category) error
	Update(ctx context.Context, c *entity.Category) error
	Delete(ctx context.Context, id int64) error
}
