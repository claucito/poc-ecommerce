package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"

	"poc_ecommerce/internal/product/entity"
)

type WishlistRepository struct {
	db *sql.DB
}

func NewWishlistRepository(db *sql.DB) *WishlistRepository {
	return &WishlistRepository{db: db}
}

func (r *WishlistRepository) Add(ctx context.Context, userID, productID int64) error {
	_, err := r.db.ExecContext(ctx,
		`INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)`, userID, productID)
	return err
}

func (r *WishlistRepository) Remove(ctx context.Context, userID, productID int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM wishlist WHERE user_id = ? AND product_id = ?`, userID, productID)
	return err
}

func (r *WishlistRepository) ListProductIDs(ctx context.Context, userID int64) ([]int64, error) {
	rows, err := r.db.QueryContext(ctx, `SELECT product_id FROM wishlist WHERE user_id = ? ORDER BY created_at DESC`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var ids []int64
	for rows.Next() {
		var id int64
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}

func (r *WishlistRepository) HasProduct(ctx context.Context, userID, productID int64) (bool, error) {
	var n int
	err := r.db.QueryRowContext(ctx, `SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?`, userID, productID).Scan(&n)
	if err == sql.ErrNoRows {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return true, nil
}

func (r *WishlistRepository) ListProducts(ctx context.Context, userID int64) ([]entity.Product, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT p.id, p.category_id, p.name, p.slug, p.description, p.price,
		 COALESCE(p.discount_type,''), COALESCE(p.discount_value,0),
		 p.stock, p.image_url, COALESCE(p.images,'[]'), p.active, p.featured, p.is_new, p.created_at, p.updated_at
		 FROM wishlist w JOIN products p ON w.product_id = p.id WHERE w.user_id = ? AND p.active = 1 ORDER BY w.created_at DESC`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.Product
	for rows.Next() {
		var p entity.Product
		var active, featured, isNew int
		var imagesRaw string
		if err := rows.Scan(&p.ID, &p.CategoryID, &p.Name, &p.Slug, &p.Description, &p.Price,
			&p.DiscountType, &p.DiscountValue, &p.Stock, &p.ImageURL, &imagesRaw, &active, &featured, &isNew, &p.CreatedAt, &p.UpdatedAt); err != nil {
			return nil, err
		}
		_ = json.Unmarshal([]byte(imagesRaw), &p.Images)
		if len(p.Images) == 0 && p.ImageURL != "" {
			p.Images = []string{p.ImageURL}
		}
		if len(p.Images) > 0 && p.ImageURL == "" {
			p.ImageURL = p.Images[0]
		}
		p.Active = active == 1
		p.Featured = featured == 1
		p.IsNew = isNew == 1
		list = append(list, p)
	}
	return list, rows.Err()
}
