package http

import "github.com/go-chi/chi/v5"

// RegisterRoutes registra las rutas de cliente (debe usarse bajo /api/customer con AuthMiddleware).
func RegisterRoutes(r chi.Router, h *Handler) {
	r.Get("/me", h.Profile)
	r.Put("/me", h.UpdateProfile)
	r.Put("/password", h.ChangePassword)
	r.Get("/orders", h.ListMyOrders)
}
