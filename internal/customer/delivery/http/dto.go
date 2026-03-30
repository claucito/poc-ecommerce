package http

// UpdateProfileRequest cuerpo de PUT /api/customer/me.
type UpdateProfileRequest struct {
	Name        string `json:"name"`
	LastName    string `json:"last_name"`
	DateOfBirth string `json:"date_of_birth"`
	Address     string `json:"address"`
	Phone       string `json:"phone"`
}

// ChangePasswordRequest cuerpo de PUT /api/customer/password.
type ChangePasswordRequest struct {
	CurrentPassword string `json:"current_password"`
	NewPassword     string `json:"new_password"`
}

// MessageResponse respuesta con mensaje.
type MessageResponse struct {
	Message string `json:"message"`
}
