package service

import (
	"context"
	"database/sql"
	"strings"

	"poc_ecommerce/internal/tag/entity"
	"poc_ecommerce/internal/tag/repository"
	"poc_ecommerce/internal/tag/repository/sqlite"
)

type Service struct {
	repo repository.Repository
}

// NewService crea el service creando internamente el repository a partir de la DB.
func NewService(db *sql.DB) *Service {
	return &Service{repo: sqlite.NewTagRepository(db)}
}

func (s *Service) List(ctx context.Context) ([]entity.Tag, error) {
	return s.repo.List(ctx)
}

func (s *Service) GetByID(ctx context.Context, id int64) (*entity.Tag, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *Service) Create(ctx context.Context, t *entity.Tag) error {
	if t.Slug == "" {
		t.Slug = slug(t.Name)
	} else {
		t.Slug = slug(t.Slug)
	}
	return s.repo.Create(ctx, t)
}

func (s *Service) Update(ctx context.Context, t *entity.Tag) error {
	if t.Slug == "" {
		t.Slug = slug(t.Name)
	} else {
		t.Slug = slug(t.Slug)
	}
	return s.repo.Update(ctx, t)
}

func (s *Service) Delete(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}

func (s *Service) SetProductTags(ctx context.Context, productID int64, tagIDs []int64) error {
	return s.repo.SetProductTags(ctx, productID, tagIDs)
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
