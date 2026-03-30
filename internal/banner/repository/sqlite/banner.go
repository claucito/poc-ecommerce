package sqlite

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/banner/entity"
)

type BannerRepository struct {
	db *sql.DB
}

func NewBannerRepository(db *sql.DB) *BannerRepository {
	return &BannerRepository{db: db}
}

func (r *BannerRepository) List(ctx context.Context) ([]entity.Banner, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, image_url, COALESCE(link,''), sort_order, created_at FROM banners ORDER BY sort_order, id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.Banner
	for rows.Next() {
		var b entity.Banner
		if err := rows.Scan(&b.ID, &b.ImageURL, &b.Link, &b.SortOrder, &b.CreatedAt); err != nil {
			return nil, err
		}
		list = append(list, b)
	}
	return list, rows.Err()
}

func (r *BannerRepository) Create(ctx context.Context, b *entity.Banner) error {
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO banners (image_url, link, sort_order) VALUES (?, ?, ?)`,
		b.ImageURL, b.Link, b.SortOrder)
	if err != nil {
		return err
	}
	id, _ := res.LastInsertId()
	b.ID = id
	return nil
}

func (r *BannerRepository) Update(ctx context.Context, b *entity.Banner) error {
	_, err := r.db.ExecContext(ctx,
		`UPDATE banners SET image_url=?, link=?, sort_order=? WHERE id=?`,
		b.ImageURL, b.Link, b.SortOrder, b.ID)
	return err
}

func (r *BannerRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM banners WHERE id = ?`, id)
	return err
}
