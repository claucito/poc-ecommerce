package service

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/user/entity"
	"poc_ecommerce/internal/user/repository"
	"poc_ecommerce/internal/user/repository/sqlite"
)

// AdminService implementa AdminUseCase.
type AdminService struct {
	repo repository.Repository
}

// NewAdminService crea el service creando internamente el repository de usuarios a partir de la DB.
func NewAdminService(db *sql.DB) *AdminService {
	return &AdminService{repo: sqlite.NewUserRepository(db)}
}

func (s *AdminService) List(ctx context.Context) ([]entity.User, error) {
	return s.repo.List(ctx)
}

func (s *AdminService) GetByID(ctx context.Context, id int64) (*entity.User, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *AdminService) Create(ctx context.Context, req entity.AdminCreateUserRequest) (*entity.User, error) {
	role := req.Role
	if role == "" {
		role = "customer"
	}
	hash, err := HashPassword(req.Password)
	if err != nil {
		return nil, err
	}
	u := &entity.UserWithPassword{
		User: entity.User{
			Email:       req.Email,
			Name:        req.Name,
			LastName:    req.LastName,
			Role:        role,
			DateOfBirth: req.DateOfBirth,
			Address:     req.Address,
			Phone:       req.Phone,
		},
		PasswordHash: hash,
	}
	if err := s.repo.Create(ctx, u); err != nil {
		return nil, err
	}
	return &u.User, nil
}

func (s *AdminService) Update(ctx context.Context, id int64, req entity.AdminUpdateUserRequest) error {
	u, err := s.repo.GetByID(ctx, id)
	if err != nil || u == nil {
		return err
	}
	up := &entity.UserWithPassword{User: *u}
	up.Name = req.Name
	up.LastName = req.LastName
	up.DateOfBirth = req.DateOfBirth
	up.Address = req.Address
	up.Phone = req.Phone
	if req.Role != "" {
		up.Role = req.Role
	}
	if req.Password != nil && *req.Password != "" {
		up.PasswordHash, _ = HashPassword(*req.Password)
	}
	return s.repo.Update(ctx, up)
}

func (s *AdminService) Delete(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
