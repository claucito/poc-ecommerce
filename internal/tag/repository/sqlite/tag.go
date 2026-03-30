package sqlite

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/tag/entity"
)

type TagRepository struct {
	db *sql.DB
}

func NewTagRepository(db *sql.DB) *TagRepository {
	return &TagRepository{db: db}
}

func (r *TagRepository) List(ctx context.Context) ([]entity.Tag, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, name, slug, created_at FROM tags ORDER BY name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.Tag
	for rows.Next() {
		var t entity.Tag
		if err := rows.Scan(&t.ID, &t.Name, &t.Slug, &t.CreatedAt); err != nil {
			return nil, err
		}
		list = append(list, t)
	}
	return list, rows.Err()
}

func (r *TagRepository) GetByID(ctx context.Context, id int64) (*entity.Tag, error) {
	var t entity.Tag
	err := r.db.QueryRowContext(ctx,
		`SELECT id, name, slug, created_at FROM tags WHERE id = ?`, id).
		Scan(&t.ID, &t.Name, &t.Slug, &t.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (r *TagRepository) GetBySlug(ctx context.Context, slug string) (*entity.Tag, error) {
	var t entity.Tag
	err := r.db.QueryRowContext(ctx,
		`SELECT id, name, slug, created_at FROM tags WHERE slug = ?`, slug).
		Scan(&t.ID, &t.Name, &t.Slug, &t.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &t, nil
}

func (r *TagRepository) Create(ctx context.Context, t *entity.Tag) error {
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO tags (name, slug) VALUES (?, ?)`,
		t.Name, t.Slug)
	if err != nil {
		return err
	}
	id, _ := res.LastInsertId()
	t.ID = id
	return nil
}

func (r *TagRepository) Update(ctx context.Context, t *entity.Tag) error {
	_, err := r.db.ExecContext(ctx,
		`UPDATE tags SET name = ?, slug = ? WHERE id = ?`,
		t.Name, t.Slug, t.ID)
	return err
}

func (r *TagRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM tags WHERE id = ?`, id)
	return err
}

func (r *TagRepository) GetByProductID(ctx context.Context, productID int64) ([]entity.Tag, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT t.id, t.name, t.slug, t.created_at FROM tags t
		INNER JOIN product_tags pt ON pt.tag_id = t.id WHERE pt.product_id = ? ORDER BY t.name`, productID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.Tag
	for rows.Next() {
		var t entity.Tag
		if err := rows.Scan(&t.ID, &t.Name, &t.Slug, &t.CreatedAt); err != nil {
			return nil, err
		}
		list = append(list, t)
	}
	return list, rows.Err()
}

func (r *TagRepository) SetProductTags(ctx context.Context, productID int64, tagIDs []int64) error {
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.ExecContext(ctx, `DELETE FROM product_tags WHERE product_id = ?`, productID); err != nil {
		return err
	}
	for _, tagID := range tagIDs {
		if _, err := tx.ExecContext(ctx, `INSERT INTO product_tags (product_id, tag_id) VALUES (?, ?)`, productID, tagID); err != nil {
			return err
		}
	}
	return tx.Commit()
}
