package repository

import (
	"context"

	"poc_ecommerce/internal/coupon/entity"
)

// Repository define el puerto de persistencia del dominio Coupon.
type Repository interface {
	GetByCode(ctx context.Context, code string) (*entity.Coupon, error)
	List(ctx context.Context) ([]entity.Coupon, error)
	GetByID(ctx context.Context, id int64) (*entity.Coupon, error)
	Create(ctx context.Context, c *entity.Coupon) error
	Update(ctx context.Context, c *entity.Coupon) error
	Delete(ctx context.Context, id int64) error
	IncrementUsage(ctx context.Context, id int64) error
}
