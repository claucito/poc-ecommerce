package sqlite

import (
	"context"
	"database/sql"
	"strings"

	"poc_ecommerce/internal/order/entity"
)

type OrderRepository struct {
	db *sql.DB
}

func NewOrderRepository(db *sql.DB) *OrderRepository {
	return &OrderRepository{db: db}
}

func (r *OrderRepository) Create(ctx context.Context, o *entity.Order) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	res, err := tx.ExecContext(ctx,
		`INSERT INTO orders (customer_email, customer_name, address, phone, status, total) VALUES (?, ?, ?, ?, ?, ?)`,
		o.CustomerEmail, o.CustomerName, o.Address, o.Phone, string(o.Status), o.Total)
	if err != nil {
		return err
	}
	id, _ := res.LastInsertId()
	o.ID = id
	for _, it := range o.Items {
		_, err = tx.ExecContext(ctx,
			`INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)`,
			o.ID, it.ProductID, it.Quantity, it.UnitPrice, it.Subtotal)
		if err != nil {
			return err
		}
	}
	if o.DiscountTotal > 0 || o.CouponCode != "" {
		couponCode := sql.NullString{}
		if o.CouponCode != "" {
			couponCode = sql.NullString{String: o.CouponCode, Valid: true}
		}
		_, err = tx.ExecContext(ctx,
			`INSERT INTO order_discounts (order_id, discount_total, coupon_code) VALUES (?, ?, ?)`,
			o.ID, o.DiscountTotal, couponCode)
		if err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (r *OrderRepository) GetByID(ctx context.Context, id int64) (*entity.Order, error) {
	var o entity.Order
	err := r.db.QueryRowContext(ctx,
		`SELECT id, customer_email, customer_name, address, phone, status, total, created_at, updated_at FROM orders WHERE id = ?`, id).
		Scan(&o.ID, &o.CustomerEmail, &o.CustomerName, &o.Address, &o.Phone, &o.Status, &o.Total, &o.CreatedAt, &o.UpdatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var couponCode sql.NullString
	_ = r.db.QueryRowContext(ctx,
		`SELECT discount_total, coupon_code FROM order_discounts WHERE order_id = ?`, id).
		Scan(&o.DiscountTotal, &couponCode)
	if couponCode.Valid {
		o.CouponCode = couponCode.String
	}
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, order_id, product_id, quantity, unit_price, subtotal FROM order_items WHERE order_id = ?`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var it entity.OrderItem
		if err := rows.Scan(&it.ID, &it.OrderID, &it.ProductID, &it.Quantity, &it.UnitPrice, &it.Subtotal); err != nil {
			return nil, err
		}
		o.Items = append(o.Items, it)
	}
	return &o, rows.Err()
}

func orderListWhere(filter entity.Filter) (where string, args []interface{}) {
	if filter.Status != "" {
		where += ` AND status = ?`
		args = append(args, filter.Status)
	}
	if filter.CustomerEmail != "" {
		where += ` AND customer_email = ?`
		args = append(args, filter.CustomerEmail)
	}
	if filter.CustomerSearch != "" {
		term := "%" + strings.TrimSpace(filter.CustomerSearch) + "%"
		where += ` AND (customer_email LIKE ? OR customer_name LIKE ?)`
		args = append(args, term, term)
	}
	if filter.DateFrom != "" {
		where += ` AND date(created_at) >= ?`
		args = append(args, filter.DateFrom)
	}
	if filter.DateTo != "" {
		where += ` AND date(created_at) <= ?`
		args = append(args, filter.DateTo)
	}
	return where, args
}

func (r *OrderRepository) Count(ctx context.Context, filter entity.Filter) (int, error) {
	where, args := orderListWhere(filter)
	query := `SELECT COUNT(*) FROM orders WHERE 1=1` + where
	var n int
	err := r.db.QueryRowContext(ctx, query, args...).Scan(&n)
	return n, err
}

func (r *OrderRepository) List(ctx context.Context, filter entity.Filter) ([]entity.Order, error) {
	where, args := orderListWhere(filter)
	query := `SELECT id, customer_email, customer_name, address, phone, status, total, created_at, updated_at FROM orders WHERE 1=1` + where + ` ORDER BY created_at DESC`
	if filter.Limit > 0 {
		query += ` LIMIT ?`
		args = append(args, filter.Limit)
	}
	if filter.Offset > 0 {
		query += ` OFFSET ?`
		args = append(args, filter.Offset)
	}
	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.Order
	for rows.Next() {
		var o entity.Order
		if err := rows.Scan(&o.ID, &o.CustomerEmail, &o.CustomerName, &o.Address, &o.Phone, &o.Status, &o.Total, &o.CreatedAt, &o.UpdatedAt); err != nil {
			return nil, err
		}
		list = append(list, o)
	}
	return list, rows.Err()
}

func (r *OrderRepository) UpdateStatus(ctx context.Context, id int64, status entity.OrderStatus) error {
	_, err := r.db.ExecContext(ctx, `UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, string(status), id)
	return err
}

func (r *OrderRepository) SalesByDay(ctx context.Context, from, to string) ([]entity.DailySale, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT date(created_at) as d, COALESCE(SUM(total),0), COUNT(*) FROM orders WHERE status != 'cancelada' AND date(created_at) >= ? AND date(created_at) <= ? GROUP BY date(created_at) ORDER BY d`,
		from, to)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.DailySale
	for rows.Next() {
		var s entity.DailySale
		var total float64
		if err := rows.Scan(&s.Date, &total, &s.Count); err != nil {
			return nil, err
		}
		s.Total = total
		list = append(list, s)
	}
	return list, rows.Err()
}

func (r *OrderRepository) SalesByMonth(ctx context.Context, from, to string) ([]entity.MonthlySale, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT strftime('%Y-%m', created_at) as ym, COALESCE(SUM(total),0), COUNT(*) FROM orders WHERE status != 'cancelada' AND created_at >= ? AND created_at <= ? GROUP BY strftime('%Y-%m', created_at) ORDER BY ym`,
		from, to)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.MonthlySale
	for rows.Next() {
		var s entity.MonthlySale
		if err := rows.Scan(&s.YearMonth, &s.Total, &s.Count); err != nil {
			return nil, err
		}
		list = append(list, s)
	}
	return list, rows.Err()
}

func (r *OrderRepository) TotalRevenue(ctx context.Context, from, to string) (float64, error) {
	var v sql.NullFloat64
	err := r.db.QueryRowContext(ctx,
		`SELECT COALESCE(SUM(total),0) FROM orders WHERE status != 'cancelada' AND date(created_at) >= ? AND date(created_at) <= ?`, from, to).Scan(&v)
	if err != nil {
		return 0, err
	}
	if v.Valid {
		return v.Float64, nil
	}
	return 0, nil
}

func (r *OrderRepository) OrderCount(ctx context.Context, from, to string) (int, error) {
	var n int
	err := r.db.QueryRowContext(ctx,
		`SELECT COUNT(*) FROM orders WHERE status != 'cancelada' AND date(created_at) >= ? AND date(created_at) <= ?`, from, to).Scan(&n)
	return n, err
}
