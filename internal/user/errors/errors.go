package errors

import "errors"

var (
	ErrInvalidCredentials = errors.New("credenciales inválidas")
	ErrEmailExists        = errors.New("el email ya está registrado")
	ErrUserNotFound       = errors.New("usuario no encontrado")
	ErrInvalidResetToken  = errors.New("token de recuperación inválido o expirado")
)
