package sqlite

import (
	"context"
	"database/sql"

	"poc_ecommerce/internal/category/entity"
)

type CategoryRepository struct {
	db *sql.DB
}

func NewCategoryRepository(db *sql.DB) *CategoryRepository {
	return &CategoryRepository{db: db}
}

func nullInt64(p *int64) interface{} {
	if p == nil {
		return nil
	}
	return *p
}

func (r *CategoryRepository) List(ctx context.Context) ([]entity.Category, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, parent_id, name, COALESCE(menu_name,''), slug, COALESCE(description,''),
		COALESCE(active,1), COALESCE(meta_title,''), COALESCE(meta_description,''), COALESCE(description_extended,''), created_at
		FROM categories ORDER BY parent_id, name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.Category
	for rows.Next() {
		var c entity.Category
		var parentID sql.NullInt64
		var active int
		if err := rows.Scan(&c.ID, &parentID, &c.Name, &c.MenuName, &c.Slug, &c.Description,
			&active, &c.MetaTitle, &c.MetaDescription, &c.DescriptionExtended, &c.CreatedAt); err != nil {
			return nil, err
		}
		if parentID.Valid {
			c.ParentID = &parentID.Int64
		}
		c.Active = active == 1
		list = append(list, c)
	}
	return list, rows.Err()
}

func (r *CategoryRepository) GetByID(ctx context.Context, id int64) (*entity.Category, error) {
	var c entity.Category
	var parentID sql.NullInt64
	var active int
	err := r.db.QueryRowContext(ctx,
		`SELECT id, parent_id, name, COALESCE(menu_name,''), slug, COALESCE(description,''),
		COALESCE(active,1), COALESCE(meta_title,''), COALESCE(meta_description,''), COALESCE(description_extended,''), created_at
		FROM categories WHERE id = ?`, id).
		Scan(&c.ID, &parentID, &c.Name, &c.MenuName, &c.Slug, &c.Description,
			&active, &c.MetaTitle, &c.MetaDescription, &c.DescriptionExtended, &c.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if parentID.Valid {
		c.ParentID = &parentID.Int64
	}
	c.Active = active == 1
	return &c, nil
}

func (r *CategoryRepository) GetBySlug(ctx context.Context, slug string) (*entity.Category, error) {
	var c entity.Category
	var parentID sql.NullInt64
	var active int
	err := r.db.QueryRowContext(ctx,
		`SELECT id, parent_id, name, COALESCE(menu_name,''), slug, COALESCE(description,''),
		COALESCE(active,1), COALESCE(meta_title,''), COALESCE(meta_description,''), COALESCE(description_extended,''), created_at
		FROM categories WHERE slug = ?`, slug).
		Scan(&c.ID, &parentID, &c.Name, &c.MenuName, &c.Slug, &c.Description,
			&active, &c.MetaTitle, &c.MetaDescription, &c.DescriptionExtended, &c.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if parentID.Valid {
		c.ParentID = &parentID.Int64
	}
	c.Active = active == 1
	return &c, nil
}

func (r *CategoryRepository) Create(ctx context.Context, c *entity.Category) error {
	active := 0
	if c.Active {
		active = 1
	}
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO categories (parent_id, name, menu_name, slug, description, active, meta_title, meta_description, description_extended)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		nullInt64(c.ParentID), c.Name, c.MenuName, c.Slug, c.Description, active, c.MetaTitle, c.MetaDescription, c.DescriptionExtended)
	if err != nil {
		return err
	}
	id, _ := res.LastInsertId()
	c.ID = id
	return nil
}

func (r *CategoryRepository) Update(ctx context.Context, c *entity.Category) error {
	active := 0
	if c.Active {
		active = 1
	}
	_, err := r.db.ExecContext(ctx,
		`UPDATE categories SET parent_id=?, name=?, menu_name=?, slug=?, description=?, active=?, meta_title=?, meta_description=?, description_extended=? WHERE id=?`,
		nullInt64(c.ParentID), c.Name, c.MenuName, c.Slug, c.Description, active, c.MetaTitle, c.MetaDescription, c.DescriptionExtended, c.ID)
	return err
}

func (r *CategoryRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM categories WHERE id = ?`, id)
	return err
}
