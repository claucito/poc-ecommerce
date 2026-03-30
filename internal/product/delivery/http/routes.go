package http

import "github.com/go-chi/chi/v5"

// RegisterAdmin registra las rutas admin de productos.
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/products", h.List)
	r.Get("/products/{id}", h.Get)
	r.Post("/products", h.Create)
	r.Put("/products/{id}", h.Update)
	r.Delete("/products/{id}", h.Delete)
	r.Post("/products/import", h.ImportCSV)
}
