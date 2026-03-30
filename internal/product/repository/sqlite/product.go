package sqlite

import (
	"context"
	"database/sql"
	"encoding/json"
	"strings"

	"poc_ecommerce/internal/product/entity"
)

type ProductRepository struct {
	db *sql.DB
}

func NewProductRepository(db *sql.DB) *ProductRepository {
	return &ProductRepository{db: db}
}

func productListWhere(filter entity.Filter) (where string, args []interface{}) {
	if filter.CategoryID != nil {
		where += ` AND p.category_id = ?`
		args = append(args, *filter.CategoryID)
	}
	if filter.Active != nil {
		v := 0
		if *filter.Active {
			v = 1
		}
		where += ` AND p.active = ?`
		args = append(args, v)
	}
	if filter.Featured != nil {
		v := 0
		if *filter.Featured {
			v = 1
		}
		where += ` AND p.featured = ?`
		args = append(args, v)
	}
	if filter.IsNew != nil {
		v := 0
		if *filter.IsNew {
			v = 1
		}
		where += ` AND p.is_new = ?`
		args = append(args, v)
	}
	if filter.Search != "" {
		where += ` AND (p.name LIKE ? OR p.description LIKE ? OR p.slug LIKE ?)`
		term := "%" + filter.Search + "%"
		args = append(args, term, term, term)
	}
	return where, args
}

func (r *ProductRepository) Count(ctx context.Context, filter entity.Filter) (int, error) {
	where, args := productListWhere(filter)
	query := `SELECT COUNT(*) FROM products p WHERE 1=1` + where
	var n int
	err := r.db.QueryRowContext(ctx, query, args...).Scan(&n)
	return n, err
}

func (r *ProductRepository) List(ctx context.Context, filter entity.Filter) ([]entity.Product, error) {
	where, args := productListWhere(filter)
	query := `SELECT p.id, p.category_id, p.name, p.slug, p.description, p.price,
		COALESCE(p.discount_type,''), COALESCE(p.discount_value,0),
		p.stock, p.image_url, COALESCE(p.images,'[]'), p.active, p.featured, p.is_new, p.created_at, p.updated_at
		FROM products p WHERE 1=1` + where + ` ORDER BY p.created_at DESC`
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
	return scanProducts(rows)
}

func (r *ProductRepository) GetByID(ctx context.Context, id int64) (*entity.Product, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, category_id, name, slug, description, price, COALESCE(discount_type,''), COALESCE(discount_value,0), stock, image_url, COALESCE(images,'[]'), active, featured, is_new, created_at, updated_at
		FROM products WHERE id = ?`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list, err := scanProducts(rows)
	if err != nil {
		return nil, err
	}
	if len(list) == 0 {
		return nil, nil
	}
	return &list[0], nil
}

func (r *ProductRepository) GetBySlug(ctx context.Context, slug string) (*entity.Product, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, category_id, name, slug, description, price, COALESCE(discount_type,''), COALESCE(discount_value,0), stock, image_url, COALESCE(images,'[]'), active, featured, is_new, created_at, updated_at
		FROM products WHERE slug = ? AND active = 1`, slug)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list, err := scanProducts(rows)
	if err != nil {
		return nil, err
	}
	if len(list) == 0 {
		return nil, nil
	}
	return &list[0], nil
}

func (r *ProductRepository) Create(ctx context.Context, p *entity.Product) error {
	imgURL, imagesJSON := productImagesForSave(p)
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO products (category_id, name, slug, description, price, discount_type, discount_value, stock, image_url, images, active, featured, is_new)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		p.CategoryID, p.Name, p.Slug, p.Description, p.Price, p.DiscountType, p.DiscountValue, p.Stock, imgURL, imagesJSON,
		boolToInt(p.Active), boolToInt(p.Featured), boolToInt(p.IsNew))
	if err != nil {
		return err
	}
	id, _ := res.LastInsertId()
	p.ID = id
	return nil
}

func (r *ProductRepository) Update(ctx context.Context, p *entity.Product) error {
	imgURL, imagesJSON := productImagesForSave(p)
	_, err := r.db.ExecContext(ctx,
		`UPDATE products SET category_id=?, name=?, slug=?, description=?, price=?, discount_type=?, discount_value=?, stock=?, image_url=?, images=?, active=?, featured=?, is_new=?, updated_at=CURRENT_TIMESTAMP
		WHERE id=?`,
		p.CategoryID, p.Name, p.Slug, p.Description, p.Price, p.DiscountType, p.DiscountValue, p.Stock, imgURL, imagesJSON,
		boolToInt(p.Active), boolToInt(p.Featured), boolToInt(p.IsNew), p.ID)
	return err
}

func (r *ProductRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM products WHERE id = ?`, id)
	return err
}

func (r *ProductRepository) UpdateStock(ctx context.Context, productID int64, delta int) error {
	_, err := r.db.ExecContext(ctx, `UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, delta, productID)
	return err
}

func scanProducts(rows *sql.Rows) ([]entity.Product, error) {
	var list []entity.Product
	for rows.Next() {
		var p entity.Product
		var active, featured, isNew int
		var imagesRaw string
		err := rows.Scan(&p.ID, &p.CategoryID, &p.Name, &p.Slug, &p.Description, &p.Price,
			&p.DiscountType, &p.DiscountValue,
			&p.Stock, &p.ImageURL, &imagesRaw, &active, &featured, &isNew, &p.CreatedAt, &p.UpdatedAt)
		if err != nil {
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

func boolToInt(b bool) int {
	if b {
		return 1
	}
	return 0
}

func productImagesForSave(p *entity.Product) (imageURL string, imagesJSON string) {
	if len(p.Images) > 0 {
		imageURL = p.Images[0]
		raw, _ := json.Marshal(p.Images)
		return imageURL, string(raw)
	}
	if p.ImageURL != "" {
		raw, _ := json.Marshal([]string{p.ImageURL})
		return p.ImageURL, string(raw)
	}
	return "", "[]"
}

func slug(s string) string {
	s = strings.ToLower(s)
	s = strings.TrimSpace(s)
	var b strings.Builder
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		} else if r == ' ' || r == '_' {
			b.WriteRune('-')
		}
	}
	return b.String()
}
