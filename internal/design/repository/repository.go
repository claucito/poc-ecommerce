package repository

import "context"

// SettingsRepository puerto para leer/escribir configuración (ej. diseño de la home).
type SettingsRepository interface {
	Get(ctx context.Context, key string) (string, error)
	Set(ctx context.Context, key, value string) error
}
