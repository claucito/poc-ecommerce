package config

import (
	"os"
	"path/filepath"
)

// Config agrupa la configuración de la aplicación (lectura desde env).
type Config struct {
	DBPath    string
	JWTSecret string
	UploadDir string
	StaticDir string
	Port      string
}

// Load lee la configuración desde variables de entorno y aplica valores por defecto.
func Load() Config {
	cfg := Config{
		DBPath:    os.Getenv("DB_PATH"),
		JWTSecret: os.Getenv("JWT_SECRET"),
		UploadDir: os.Getenv("UPLOAD_DIR"),
		StaticDir: os.Getenv("STATIC_DIR"),
		Port:      os.Getenv("PORT"),
	}
	if cfg.DBPath == "" {
		cfg.DBPath = "data.db"
	}
	if cfg.JWTSecret == "" {
		cfg.JWTSecret = "poc-ecommerce-secret-change-in-production"
	}
	if cfg.UploadDir == "" {
		cfg.UploadDir = "uploads"
	}
	if cfg.Port == "" {
		cfg.Port = "8080"
	}
	return cfg
}

// PrepareUploadDir crea el directorio de uploads si no existe; devuelve el directorio efectivo
// (vacío si no pudo crearse, para desactivar upload en el server).
func PrepareUploadDir(dir string) string {
	if dir == "" {
		return ""
	}
	if err := os.MkdirAll(filepath.Clean(dir), 0755); err != nil {
		return ""
	}
	return dir
}
