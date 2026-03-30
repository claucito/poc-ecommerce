package entity

import "time"

type User struct {
	ID          int64     `json:"id"`
	Email       string    `json:"email"`
	Name        string    `json:"name"`
	LastName    string    `json:"last_name"`
	Role        string    `json:"role"`
	DateOfBirth string    `json:"date_of_birth,omitempty"`
	Address     string    `json:"address,omitempty"`
	Phone       string    `json:"phone,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
}

// UserWithPassword no se expone en JSON; solo para login/creación interna.
type UserWithPassword struct {
	User
	PasswordHash   string
	ResetToken     string
	ResetExpiresAt *time.Time
}
