package service

import (
	"context"
	"database/sql"
	"encoding/json"

	"poc_ecommerce/internal/design/entity"
	"poc_ecommerce/internal/design/repository"
	"poc_ecommerce/internal/design/repository/sqlite"
)

const designKey = "home_design"

type Service struct {
	settings repository.SettingsRepository
}

// NewService crea el service creando internamente el repository de settings a partir de la DB.
func NewService(db *sql.DB) *Service {
	return &Service{settings: sqlite.NewSettingsRepository(db)}
}

func (s *Service) GetHomeDesign(ctx context.Context) ([]entity.HomeBlock, error) {
	raw, err := s.settings.Get(ctx, designKey)
	if err != nil || raw == "" {
		return entity.DefaultHomeDesign(), nil
	}
	var blocks []entity.HomeBlock
	if err := json.Unmarshal([]byte(raw), &blocks); err != nil {
		return entity.DefaultHomeDesign(), nil
	}
	if len(blocks) == 0 {
		return entity.DefaultHomeDesign(), nil
	}
	return blocks, nil
}

func (s *Service) SetHomeDesign(ctx context.Context, blocks []entity.HomeBlock) error {
	data, err := json.Marshal(blocks)
	if err != nil {
		return err
	}
	return s.settings.Set(ctx, designKey, string(data))
}
