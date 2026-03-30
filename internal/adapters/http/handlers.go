package http

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
	"poc_ecommerce/internal/pkg/httputil"
)

// AdminUploadHandler maneja la subida de imágenes (ej. para productos).
// Es infraestructura de adaptador; no pertenece a un dominio de negocio concreto.
type AdminUploadHandler struct {
	UploadDir string
}

func (h *AdminUploadHandler) UploadImage(w http.ResponseWriter, r *http.Request) {
	if h.UploadDir == "" {
		http.Error(w, "upload no configurado", http.StatusInternalServerError)
		return
	}
	const maxSize = 10 << 20 // 10 MB
	if err := r.ParseMultipartForm(maxSize); err != nil {
		http.Error(w, "formato multipart inválido o archivo demasiado grande", http.StatusBadRequest)
		return
	}
	file, header, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "falta el campo 'file' con la imagen", http.StatusBadRequest)
		return
	}
	defer file.Close()
	ext := strings.ToLower(filepath.Ext(header.Filename))
	if ext == "" {
		ext = ".jpg"
	}
	allowed := map[string]bool{".jpg": true, ".jpeg": true, ".png": true, ".gif": true, ".webp": true}
	if !allowed[ext] {
		http.Error(w, "tipo de archivo no permitido; use jpg, png, gif o webp", http.StatusBadRequest)
		return
	}
	name := uuid.New().String() + ext
	path := filepath.Join(h.UploadDir, name)
	out, err := os.Create(path)
	if err != nil {
		httputil.RespondErr(w, fmt.Errorf("crear archivo: %w", err), http.StatusInternalServerError)
		return
	}
	defer out.Close()
	if _, err := io.Copy(out, file); err != nil {
		httputil.RespondErr(w, fmt.Errorf("guardar archivo: %w", err), http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, map[string]string{"url": "/uploads/" + name})
}
