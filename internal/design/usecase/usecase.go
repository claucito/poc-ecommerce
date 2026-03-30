package usecase

import (
	"context"

	"poc_ecommerce/internal/design/entity"
)

// UseCase define los casos de uso del diseño (home, etc.).
type UseCase interface {
	GetHomeDesign(ctx context.Context) ([]entity.HomeBlock, error)
	SetHomeDesign(ctx context.Context, blocks []entity.HomeBlock) error
}
