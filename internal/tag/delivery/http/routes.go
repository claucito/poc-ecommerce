package http

import "github.com/go-chi/chi/v5"

// RegisterAdmin registra las rutas admin de tags.
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/tags", h.List)
	r.Get("/tags/{id}", h.Get)
	r.Post("/tags", h.Create)
	r.Put("/tags/{id}", h.Update)
	r.Delete("/tags/{id}", h.Delete)
}
