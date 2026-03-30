package http

// LoginRequest cuerpo de POST /api/auth/login.
type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// LoginResponse respuesta de login (token + user).
type LoginResponse struct {
	Token string      `json:"token"`
	User  interface{} `json:"user"`
}

// RegisterRequest cuerpo de POST /api/auth/register.
type RegisterRequest struct {
	Email       string `json:"email"`
	Password    string `json:"password"`
	Name        string `json:"name"`
	LastName    string `json:"last_name"`
	DateOfBirth string `json:"date_of_birth"`
	Address     string `json:"address"`
	Phone       string `json:"phone"`
}

// ForgotPasswordRequest cuerpo de POST /api/auth/forgot-password.
type ForgotPasswordRequest struct {
	Email string `json:"email"`
}

// ForgotPasswordResponse respuesta de forgot-password.
type ForgotPasswordResponse struct {
	ResetToken string `json:"reset_token"`
	Message    string `json:"message"`
}

// ResetPasswordRequest cuerpo de POST /api/auth/reset-password.
type ResetPasswordRequest struct {
	Token       string `json:"token"`
	NewPassword string `json:"new_password"`
}

// MessageResponse respuesta genérica con mensaje.
type MessageResponse struct {
	Message string `json:"message"`
}

// CreateUserRequest cuerpo de POST /api/admin/users (admin crea usuario).
type CreateUserRequest struct {
	Email       string `json:"email"`
	Name        string `json:"name"`
	LastName    string `json:"last_name"`
	Password    string `json:"password"`
	Role        string `json:"role"`
	DateOfBirth string `json:"date_of_birth"`
	Address     string `json:"address"`
	Phone       string `json:"phone"`
}

// UpdateUserRequest cuerpo de PUT /api/admin/users/:id.
type UpdateUserRequest struct {
	Name        string  `json:"name"`
	LastName    string  `json:"last_name"`
	Role        string  `json:"role"`
	Password    *string `json:"password"`
	DateOfBirth string  `json:"date_of_birth"`
	Address     string  `json:"address"`
	Phone       string  `json:"phone"`
}
