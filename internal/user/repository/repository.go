package repository

import (
	"context"
	"time"

	"poc_ecommerce/internal/user/entity"
)

// Repository define el puerto de persistencia del dominio User.
type Repository interface {
	GetByEmail(ctx context.Context, email string) (*entity.UserWithPassword, error)
	GetByID(ctx context.Context, id int64) (*entity.User, error)
	GetByResetToken(ctx context.Context, token string) (*entity.UserWithPassword, error)
	List(ctx context.Context) ([]entity.User, error)
	Create(ctx context.Context, u *entity.UserWithPassword) error
	Update(ctx context.Context, u *entity.UserWithPassword) error
	UpdatePasswordAndClearReset(ctx context.Context, userID int64, passwordHash string) error
	SetPasswordResetToken(ctx context.Context, email string, token string, expires time.Time) error
	Delete(ctx context.Context, id int64) error
}
