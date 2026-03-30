package http

import "github.com/go-chi/chi/v5"

// RegisterAdmin registra las rutas admin de categorías.
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/categories", h.List)
	r.Get("/categories/{id}", h.Get)
	r.Post("/categories", h.Create)
	r.Put("/categories/{id}", h.Update)
	r.Delete("/categories/{id}", h.Delete)
}
