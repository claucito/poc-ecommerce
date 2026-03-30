package sqlite

import (
	"context"
	"database/sql"
	"time"

	"poc_ecommerce/internal/user/entity"
)

type UserRepository struct {
	db *sql.DB
}

func NewUserRepository(db *sql.DB) *UserRepository {
	return &UserRepository{db: db}
}

func nullStr(s string) interface{} {
	if s == "" {
		return nil
	}
	return s
}

func (r *UserRepository) GetByEmail(ctx context.Context, email string) (*entity.UserWithPassword, error) {
	var u entity.UserWithPassword
	var resetToken, resetExpires sql.NullString
	err := r.db.QueryRowContext(ctx,
		`SELECT id, email, password_hash, COALESCE(name,''), COALESCE(last_name,''), role,
		 created_at, COALESCE(date_of_birth,''), COALESCE(address,''), COALESCE(phone,''),
		 password_reset_token, password_reset_expires FROM users WHERE email = ?`, email).
		Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Name, &u.LastName, &u.Role, &u.CreatedAt,
			&u.DateOfBirth, &u.Address, &u.Phone, &resetToken, &resetExpires)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if resetExpires.Valid && resetExpires.String != "" {
		if t, err := time.Parse(time.RFC3339, resetExpires.String); err == nil {
			u.ResetExpiresAt = &t
		}
	}
	if resetToken.Valid {
		u.ResetToken = resetToken.String
	}
	return &u, nil
}

func (r *UserRepository) GetByID(ctx context.Context, id int64) (*entity.User, error) {
	var u entity.User
	err := r.db.QueryRowContext(ctx,
		`SELECT id, email, COALESCE(name,''), COALESCE(last_name,''), role, created_at,
		 COALESCE(date_of_birth,''), COALESCE(address,''), COALESCE(phone,'') FROM users WHERE id = ?`, id).
		Scan(&u.ID, &u.Email, &u.Name, &u.LastName, &u.Role, &u.CreatedAt, &u.DateOfBirth, &u.Address, &u.Phone)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (r *UserRepository) GetByResetToken(ctx context.Context, token string) (*entity.UserWithPassword, error) {
	var u entity.UserWithPassword
	var resetExpires sql.NullString
	err := r.db.QueryRowContext(ctx,
		`SELECT id, email, password_hash, COALESCE(name,''), COALESCE(last_name,''), role,
		 created_at, COALESCE(date_of_birth,''), COALESCE(address,''), COALESCE(phone,''),
		 password_reset_token, password_reset_expires FROM users WHERE password_reset_token = ? AND password_reset_expires > datetime('now')`, token).
		Scan(&u.ID, &u.Email, &u.PasswordHash, &u.Name, &u.LastName, &u.Role, &u.CreatedAt,
			&u.DateOfBirth, &u.Address, &u.Phone, &u.ResetToken, &resetExpires)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	if resetExpires.Valid && resetExpires.String != "" {
		if t, err := time.Parse("2006-01-02 15:04:05", resetExpires.String); err == nil {
			u.ResetExpiresAt = &t
		}
	}
	return &u, nil
}

func (r *UserRepository) List(ctx context.Context) ([]entity.User, error) {
	rows, err := r.db.QueryContext(ctx,
		`SELECT id, email, COALESCE(name,''), COALESCE(last_name,''), role, created_at,
		 COALESCE(date_of_birth,''), COALESCE(address,''), COALESCE(phone,'') FROM users ORDER BY email`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []entity.User
	for rows.Next() {
		var u entity.User
		if err := rows.Scan(&u.ID, &u.Email, &u.Name, &u.LastName, &u.Role, &u.CreatedAt, &u.DateOfBirth, &u.Address, &u.Phone); err != nil {
			return nil, err
		}
		list = append(list, u)
	}
	return list, rows.Err()
}

func (r *UserRepository) Create(ctx context.Context, u *entity.UserWithPassword) error {
	res, err := r.db.ExecContext(ctx,
		`INSERT INTO users (email, password_hash, name, last_name, role, date_of_birth, address, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		u.Email, u.PasswordHash, u.Name, nullStr(u.LastName), u.Role, nullStr(u.DateOfBirth), nullStr(u.Address), nullStr(u.Phone))
	if err != nil {
		return err
	}
	id, _ := res.LastInsertId()
	u.ID = id
	return nil
}

func (r *UserRepository) Update(ctx context.Context, u *entity.UserWithPassword) error {
	if u.PasswordHash != "" {
		_, err := r.db.ExecContext(ctx,
			`UPDATE users SET name=?, last_name=?, role=?, date_of_birth=?, address=?, phone=?, password_hash=? WHERE id=?`,
			u.Name, nullStr(u.LastName), u.Role, nullStr(u.DateOfBirth), nullStr(u.Address), nullStr(u.Phone), u.PasswordHash, u.ID)
		return err
	}
	_, err := r.db.ExecContext(ctx,
		`UPDATE users SET name=?, last_name=?, role=?, date_of_birth=?, address=?, phone=? WHERE id=?`,
		u.Name, nullStr(u.LastName), u.Role, nullStr(u.DateOfBirth), nullStr(u.Address), nullStr(u.Phone), u.ID)
	return err
}

func (r *UserRepository) UpdatePasswordAndClearReset(ctx context.Context, userID int64, passwordHash string) error {
	_, err := r.db.ExecContext(ctx,
		`UPDATE users SET password_hash=?, password_reset_token=NULL, password_reset_expires=NULL WHERE id=?`,
		passwordHash, userID)
	return err
}

func (r *UserRepository) SetPasswordResetToken(ctx context.Context, email string, token string, expires time.Time) error {
	expiresStr := expires.Format("2006-01-02 15:04:05")
	_, err := r.db.ExecContext(ctx,
		`UPDATE users SET password_reset_token=?, password_reset_expires=? WHERE email=?`,
		token, expiresStr, email)
	return err
}

func (r *UserRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.ExecContext(ctx, `DELETE FROM users WHERE id = ?`, id)
	return err
}
