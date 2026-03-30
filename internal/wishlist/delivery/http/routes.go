package http

import "github.com/go-chi/chi/v5"

// RegisterRoutes registra las rutas de wishlist (debe usarse bajo /api/customer con AuthMiddleware).
func RegisterRoutes(r chi.Router, h *Handler) {
	r.Get("/wishlist", h.List)
	r.Post("/wishlist", h.Add)
	r.Get("/wishlist/{product_id}", h.Has)
	r.Delete("/wishlist/{product_id}", h.Remove)
}
