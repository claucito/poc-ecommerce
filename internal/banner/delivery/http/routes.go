package http

import "github.com/go-chi/chi/v5"

// RegisterAdmin registra las rutas admin de banners.
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/banners", h.List)
	r.Post("/banners", h.Create)
	r.Put("/banners/{id}", h.Update)
	r.Delete("/banners/{id}", h.Delete)
}
