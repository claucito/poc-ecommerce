package service

import (
	"context"
	"database/sql"
	"strings"

	"poc_ecommerce/internal/category/entity"
	"poc_ecommerce/internal/category/repository"
	"poc_ecommerce/internal/category/repository/sqlite"
)

type Service struct {
	repo repository.Repository
}

// NewService crea el service creando internamente el repository a partir de la DB.
// El repository queda aislado: solo lo conoce este service.
func NewService(db *sql.DB) *Service {
	return &Service{repo: sqlite.NewCategoryRepository(db)}
}

func (s *Service) List(ctx context.Context) ([]entity.Category, error) {
	return s.repo.List(ctx)
}

func (s *Service) GetByID(ctx context.Context, id int64) (*entity.Category, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *Service) GetBySlug(ctx context.Context, slug string) (*entity.Category, error) {
	return s.repo.GetBySlug(ctx, slug)
}

func (s *Service) Create(ctx context.Context, c *entity.Category) error {
	if c.Slug == "" {
		c.Slug = slug(c.Name)
	} else {
		c.Slug = slug(c.Slug)
	}
	if c.MenuName == "" {
		c.MenuName = c.Name
	}
	return s.repo.Create(ctx, c)
}

func (s *Service) Update(ctx context.Context, c *entity.Category) error {
	if c.Slug == "" {
		c.Slug = slug(c.Name)
	} else {
		c.Slug = slug(c.Slug)
	}
	if c.MenuName == "" {
		c.MenuName = c.Name
	}
	return s.repo.Update(ctx, c)
}

func (s *Service) Delete(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}

func slug(s string) string {
	s = strings.ToLower(strings.TrimSpace(s))
	var b strings.Builder
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		} else if r == ' ' || r == '_' {
			b.WriteRune('-')
		}
	}
	return strings.Trim(b.String(), "-")
}
