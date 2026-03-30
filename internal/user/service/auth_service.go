package service

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"

	"poc_ecommerce/internal/user/entity"
	usererrors "poc_ecommerce/internal/user/errors"
	"poc_ecommerce/internal/user/repository"
	"poc_ecommerce/internal/user/repository/sqlite"
)

func HashPassword(password string) (string, error) {
	b, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(b), err
}

type claims struct {
	UserID int64  `json:"user_id"`
	Email  string `json:"email"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

// AuthService implementa AuthUseCase.
type AuthService struct {
	repo   repository.Repository
	secret []byte
}

// NewAuthService crea el service creando internamente el repository de usuarios a partir de la DB.
func NewAuthService(db *sql.DB, jwtSecret string) *AuthService {
	return &AuthService{repo: sqlite.NewUserRepository(db), secret: []byte(jwtSecret)}
}

func (s *AuthService) Login(ctx context.Context, email, password string) (token string, u *entity.User, err error) {
	withPass, err := s.repo.GetByEmail(ctx, email)
	if err != nil || withPass == nil {
		return "", nil, usererrors.ErrInvalidCredentials
	}
	if bcrypt.CompareHashAndPassword([]byte(withPass.PasswordHash), []byte(password)) != nil {
		return "", nil, usererrors.ErrInvalidCredentials
	}
	t := jwt.NewWithClaims(jwt.SigningMethodHS256, claims{
		UserID: withPass.ID,
		Email:  withPass.Email,
		Role:   withPass.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	})
	token, err = t.SignedString(s.secret)
	if err != nil {
		return "", nil, err
	}
	u = &withPass.User
	return token, u, nil
}

func (s *AuthService) ValidateToken(ctx context.Context, tokenString string) (*entity.User, error) {
	tok, err := jwt.ParseWithClaims(tokenString, &claims{}, func(t *jwt.Token) (interface{}, error) {
		return s.secret, nil
	})
	if err != nil || !tok.Valid {
		return nil, err
	}
	c, ok := tok.Claims.(*claims)
	if !ok {
		return nil, errors.New("invalid claims")
	}
	return s.repo.GetByID(ctx, c.UserID)
}

func (s *AuthService) Register(ctx context.Context, email, password, name, lastName, dateOfBirth, address, phone string) (*entity.User, error) {
	existing, _ := s.repo.GetByEmail(ctx, email)
	if existing != nil {
		return nil, usererrors.ErrEmailExists
	}
	hash, err := HashPassword(password)
	if err != nil {
		return nil, err
	}
	u := &entity.UserWithPassword{
		User: entity.User{
			Email:       email,
			Name:        name,
			LastName:    lastName,
			Role:        "customer",
			DateOfBirth: dateOfBirth,
			Address:     address,
			Phone:       phone,
		},
		PasswordHash: hash,
	}
	if err := s.repo.Create(ctx, u); err != nil {
		return nil, err
	}
	return &u.User, nil
}

func (s *AuthService) ForgotPassword(ctx context.Context, email string) (resetToken string, err error) {
	u, err := s.repo.GetByEmail(ctx, email)
	if err != nil || u == nil {
		return "", usererrors.ErrUserNotFound
	}
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	token := hex.EncodeToString(b)
	expires := time.Now().Add(1 * time.Hour)
	if err := s.repo.SetPasswordResetToken(ctx, email, token, expires); err != nil {
		return "", err
	}
	return token, nil
}

func (s *AuthService) ResetPassword(ctx context.Context, token, newPassword string) error {
	u, err := s.repo.GetByResetToken(ctx, token)
	if err != nil || u == nil {
		return usererrors.ErrInvalidResetToken
	}
	hash, err := HashPassword(newPassword)
	if err != nil {
		return err
	}
	return s.repo.UpdatePasswordAndClearReset(ctx, u.ID, hash)
}

func (s *AuthService) UpdateProfile(ctx context.Context, userID int64, name, lastName, dateOfBirth, address, phone string) (*entity.User, error) {
	u, err := s.repo.GetByID(ctx, userID)
	if err != nil || u == nil {
		return nil, usererrors.ErrUserNotFound
	}
	up := &entity.UserWithPassword{User: *u}
	up.Name = name
	up.LastName = lastName
	up.DateOfBirth = dateOfBirth
	up.Address = address
	up.Phone = phone
	if err := s.repo.Update(ctx, up); err != nil {
		return nil, err
	}
	return s.repo.GetByID(ctx, userID)
}

func (s *AuthService) ChangePassword(ctx context.Context, userID int64, currentPassword, newPassword string) error {
	u, err := s.repo.GetByID(ctx, userID)
	if err != nil || u == nil {
		return usererrors.ErrUserNotFound
	}
	full, _ := s.repo.GetByEmail(ctx, u.Email)
	if full == nil || bcrypt.CompareHashAndPassword([]byte(full.PasswordHash), []byte(currentPassword)) != nil {
		return usererrors.ErrInvalidCredentials
	}
	hash, err := HashPassword(newPassword)
	if err != nil {
		return err
	}
	return s.repo.UpdatePasswordAndClearReset(ctx, userID, hash)
}
