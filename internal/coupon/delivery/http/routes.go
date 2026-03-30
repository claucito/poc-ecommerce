package http

import "github.com/go-chi/chi/v5"

// RegisterAdmin registra las rutas admin de cupones.
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/coupons", h.List)
	r.Get("/coupons/{id}", h.Get)
	r.Post("/coupons", h.Create)
	r.Put("/coupons/{id}", h.Update)
	r.Delete("/coupons/{id}", h.Delete)
}
