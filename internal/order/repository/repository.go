package repository

import (
	"context"

	"poc_ecommerce/internal/order/entity"
)

// Repository define el puerto de persistencia del dominio Order.
type Repository interface {
	Create(ctx context.Context, o *entity.Order) error
	GetByID(ctx context.Context, id int64) (*entity.Order, error)
	List(ctx context.Context, filter entity.Filter) ([]entity.Order, error)
	Count(ctx context.Context, filter entity.Filter) (int, error)
	UpdateStatus(ctx context.Context, id int64, status entity.OrderStatus) error
	SalesByDay(ctx context.Context, from, to string) ([]entity.DailySale, error)
	SalesByMonth(ctx context.Context, from, to string) ([]entity.MonthlySale, error)
	TotalRevenue(ctx context.Context, from, to string) (float64, error)
	OrderCount(ctx context.Context, from, to string) (int, error)
}
