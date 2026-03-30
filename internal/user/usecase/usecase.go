package usecase

import (
	"context"

	"poc_ecommerce/internal/user/entity"
)

// AuthUseCase login, registro, recuperación de contraseña y perfil del usuario logueado.
type AuthUseCase interface {
	Login(ctx context.Context, email, password string) (token string, user *entity.User, err error)
	ValidateToken(ctx context.Context, token string) (*entity.User, error)
	Register(ctx context.Context, email, password, name, lastName, dateOfBirth, address, phone string) (*entity.User, error)
	ForgotPassword(ctx context.Context, email string) (resetToken string, err error)
	ResetPassword(ctx context.Context, token, newPassword string) error
	UpdateProfile(ctx context.Context, userID int64, name, lastName, dateOfBirth, address, phone string) (*entity.User, error)
	ChangePassword(ctx context.Context, userID int64, currentPassword, newPassword string) error
}

// AdminUseCase CRUD de usuarios desde el panel admin.
type AdminUseCase interface {
	List(ctx context.Context) ([]entity.User, error)
	GetByID(ctx context.Context, id int64) (*entity.User, error)
	Create(ctx context.Context, req entity.AdminCreateUserRequest) (*entity.User, error)
	Update(ctx context.Context, id int64, req entity.AdminUpdateUserRequest) error
	Delete(ctx context.Context, id int64) error
}
