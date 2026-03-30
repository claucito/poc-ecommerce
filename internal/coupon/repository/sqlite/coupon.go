package sqlite

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/coupon/entity"
)

type CouponRepository struct {
	db *sql.DB
}

func NewCouponRepository(db *sql.DB) *CouponRepository {
	return &CouponRepository{db: db}
}

func nullInt64(p *int64) interface{} {
	if p == nil {
		return nil
	}
	return *p
}

func boolInt(b bool) int {
	if b {
		return 1
	}
	return 0
}

func (r *CouponRepository) loadCouponJunctionData(ctx context.Context, c *entity.Coupon) error {
	rows, err := r.db.QueryContext(ctx, `SELECT product_id FROM coupon_products WHERE coupon_id = ?`, c.ID)
	if err != nil {
		return err
	}
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			rows.Close()
			return err
		}
		c.ProductIDs = append(c.ProductIDs, id)
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return err
	}
	rows2, err := r.db.QueryContext(ctx, `SELECT category_id FROM coupon_categories WHERE coupon_id = ?`, c.ID)
	if err != nil {
		return err
	}
	for rows2.Next() {
		var id int64
		if err := rows2.Scan(&id); err != nil {
			rows2.Close()
			return err
		}
		c.CategoryIDs = append(c.CategoryIDs, id)
	}
	rows2.Close()
	return rows2.Err()
}

func (r *CouponRepository) GetByCode(ctx context.Context, code string) (*entity.Coupon, error) {
	c, err := r.getByCodeInternal(ctx, code, false)
	if err != nil || c == nil {
		return c, err
	}
	if c.MaxUses > 0 && c.UsageCount >= c.MaxUses {
		return nil, nil
	}
	_ = r.loadCouponJunctionData(ctx, c)
	return c, nil
}

func (r *CouponRepository) getByCodeInternal(ctx context.Context, code string, forAdmin bool) (*entity.Coupon, error) {
	query := `SELECT id, code, type, value, scope, product_id, active, COALESCE(stackable, 0),
		COALESCE(min_order_amount, 0), COALESCE(max_discount_amount, 0),
		COALESCE(max_uses, 0), COALESCE(usage_count, 0),
		valid_from, valid_until, created_at, updated_at
		FROM coupons WHERE code = ?`
	if !forAdmin {
		query += ` AND active = 1`
	}
	var c entity.Coupon
	var productID sql.NullInt64
	var active, stackable int
	err := r.db.QueryRowContext(ctx, query, code).Scan(
		&c.ID, &c.Code, &c.Type, &c.Value, &c.Scope, &productID, &active, &stackable,
		&c.MinOrderAmount, &c.MaxDiscountAmount,
		&c.MaxUses, &c.UsageCount,
		&c.ValidFrom, &c.ValidUntil, &c.CreatedAt, &c.UpdatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	c.Active = active == 1
	c.Stackable = stackable == 1
	if productID.Valid {
		c.ProductID = &productID.Int64
	}
	return &c, nil
}

func (r *CouponRepository) List(ctx context.Context) ([]entity.Coupon, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, code, type, value, scope, product_id, active, COALESCE(stackable, 0),
		 COALESCE(min_order_amount, 0), COALESCE(max_discount_amount, 0),
		 COALESCE(max_uses, 0), COALESCE(usage_count, 0),
		 valid_from, valid_until, created_at, updated_at
		 FROM coupons ORDER BY created_at DESC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.Coupon
	for rows.Next() {
		var c entity.Coupon
		var productID sql.NullInt64
		var active, stackable int
		if err := rows.Scan(&c.ID, &c.Code, &c.Type, &c.Value, &c.Scope, &productID, &active, &stackable,
			&c.MinOrderAmount, &c.MaxDiscountAmount,
			&c.MaxUses, &c.UsageCount,
			&c.ValidFrom, &c.ValidUntil, &c.CreatedAt, &c.UpdatedAt); err != nil {
			return nil, err
		}
		c.Active = active == 1
		c.Stackable = stackable == 1
		if productID.Valid {
			c.ProductID = &productID.Int64
		}
		list = append(list, c)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	for i := range list {
		_ = r.loadCouponJunctionData(ctx, &list[i])
	}
	return list, nil
}

func (r *CouponRepository) GetByID(ctx context.Context, id int64) (*entity.Coupon, error) {
	var c entity.Coupon
	var productID sql.NullInt64
	var active int
	var stackable int
	err := r.db.QueryRowContext(ctx,
		`SELECT id, code, type, value, scope, product_id, active, COALESCE(stackable, 0),
		 COALESCE(min_order_amount, 0), COALESCE(max_discount_amount, 0),
		 COALESCE(max_uses, 0), COALESCE(usage_count, 0),
		 valid_from, valid_until, created_at, updated_at
		 FROM coupons WHERE id = ?`, id).Scan(
		&c.ID, &c.Code, &c.Type, &c.Value, &c.Scope, &productID, &active, &stackable,
		&c.MinOrderAmount, &c.MaxDiscountAmount,
		&c.MaxUses, &c.UsageCount,
		&c.ValidFrom, &c.ValidUntil, &c.CreatedAt, &c.UpdatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	c.Active = active == 1
	c.Stackable = stackable == 1
	if productID.Valid {
		c.ProductID = &productID.Int64
	}
	_ = r.loadCouponJunctionData(ctx, &c)
	return &c, nil
}

func (r *CouponRepository) Create(ctx context.Context, c *entity.Coupon) error {
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO coupons (code, type, value, scope, product_id, active, stackable, min_order_amount, max_discount_amount, max_uses, usage_count, valid_from, valid_until)
		 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
		c.Code, c.Type, c.Value, c.Scope, nullInt64(c.ProductID), boolInt(c.Active), boolInt(c.Stackable), c.MinOrderAmount, c.MaxDiscountAmount, c.MaxUses,
		c.ValidFrom, c.ValidUntil)
	if err != nil {
		return err
	}
	id, _ := res.LastInsertId()
	c.ID = id
	return r.saveCouponJunctionData(ctx, c)
}

func (r *CouponRepository) saveCouponJunctionData(ctx context.Context, c *entity.Coupon) error {
	if _, err := r.db.ExecContext(ctx, `DELETE FROM coupon_products WHERE coupon_id = ?`, c.ID); err != nil {
		return err
	}
	if _, err := r.db.ExecContext(ctx, `DELETE FROM coupon_categories WHERE coupon_id = ?`, c.ID); err != nil {
		return err
	}
	for _, pid := range c.ProductIDs {
		if _, err := r.db.ExecContext(ctx, `INSERT INTO coupon_products (coupon_id, product_id) VALUES (?, ?)`, c.ID, pid); err != nil {
			return err
		}
	}
	for _, cid := range c.CategoryIDs {
		if _, err := r.db.ExecContext(ctx, `INSERT INTO coupon_categories (coupon_id, category_id) VALUES (?, ?)`, c.ID, cid); err != nil {
			return err
		}
	}
	return nil
}

func (r *CouponRepository) Update(ctx context.Context, c *entity.Coupon) error {
	_, err := r.db.ExecContext(ctx,
		`UPDATE coupons SET code=?, type=?, value=?, scope=?, product_id=?, active=?, stackable=?, min_order_amount=?, max_discount_amount=?, max_uses=?, valid_from=?, valid_until=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
		c.Code, c.Type, c.Value, c.Scope, nullInt64(c.ProductID), boolInt(c.Active), boolInt(c.Stackable), c.MinOrderAmount, c.MaxDiscountAmount, c.MaxUses, c.ValidFrom, c.ValidUntil, c.ID)
	if err != nil {
		return err
	}
	return r.saveCouponJunctionData(ctx, c)
}

func (r *CouponRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM coupons WHERE id = ?`, id)
	return err
}

func (r *CouponRepository) IncrementUsage(ctx context.Context, id int64) error {
	_, err := r.db.ExecContext(ctx, `UPDATE coupons SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, id)
	return err
}
