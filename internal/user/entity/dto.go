package entity

// AdminCreateUserRequest DTO para crear usuario desde admin.
type AdminCreateUserRequest struct {
	Email       string
	Name        string
	LastName    string
	Password    string
	Role        string
	DateOfBirth string
	Address     string
	Phone       string
}

// AdminUpdateUserRequest DTO para actualizar usuario desde admin.
type AdminUpdateUserRequest struct {
	Name        string
	LastName    string
	Role        string
	Password    *string
	DateOfBirth string
	Address     string
	Phone       string
}
