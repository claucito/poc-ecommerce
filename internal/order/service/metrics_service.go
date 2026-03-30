package service

import (
	"context"
	"database/sql"
	"time"

	orderentity "poc_ecommerce/internal/order/entity"
	"poc_ecommerce/internal/order/repository"
	"poc_ecommerce/internal/order/repository/sqlite"
)

func lastMonthRange() (from, to string) {
	now := time.Now()
	from = now.AddDate(0, -1, 0).Format("2006-01-02")
	to = now.Format("2006-01-02")
	return from, to
}

func last12MonthsRange() (from, to string) {
	now := time.Now()
	from = now.AddDate(-1, 0, 0).Format("2006-01-02")
	to = now.Format("2006-01-02")
	return from, to
}

// MetricsService implementa MetricsUseCase usando el repositorio de órdenes.
type MetricsService struct {
	repo repository.Repository
}

// NewMetricsService crea el service creando internamente el repository de órdenes a partir de la DB.
func NewMetricsService(db *sql.DB) *MetricsService {
	return &MetricsService{repo: sqlite.NewOrderRepository(db)}
}

func (s *MetricsService) Dashboard(ctx context.Context, period string) (*orderentity.MetricsResult, error) {
	fromDay, toDay := lastMonthRange()
	fromYear, toYear := last12MonthsRange()
	res := &orderentity.MetricsResult{}
	rev, _ := s.repo.TotalRevenue(ctx, fromYear, toYear)
	res.TotalRevenue = rev
	res.OrderCount, _ = s.repo.OrderCount(ctx, fromYear, toYear)
	res.DailySales, _ = s.repo.SalesByDay(ctx, fromDay, toDay)
	res.MonthlySales, _ = s.repo.SalesByMonth(ctx, fromYear, toYear)
	return res, nil
}
