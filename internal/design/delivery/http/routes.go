package http

import "github.com/go-chi/chi/v5"

// RegisterPublic registra la ruta pública de diseño (GET /design).
func RegisterPublic(r chi.Router, h *Handler) {
	r.Get("/design", h.Get)
}

// RegisterAdmin registra las rutas admin de diseño (GET/PUT /design).
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/design", h.Get)
	r.Put("/design", h.Put)
}
