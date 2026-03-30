package usecase

import (
	"context"

	"poc_ecommerce/internal/coupon/entity"
)

// UseCase define los casos de uso del dominio Coupon (admin CRUD).
type UseCase interface {
	List(ctx context.Context) ([]entity.Coupon, error)
	GetByID(ctx context.Context, id int64) (*entity.Coupon, error)
	Create(ctx context.Context, c *entity.Coupon) error
	Update(ctx context.Context, c *entity.Coupon) error
	Delete(ctx context.Context, id int64) error
}
