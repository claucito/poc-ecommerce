package http

import "github.com/go-chi/chi/v5"

// RegisterPublic registra las rutas públicas de órdenes (validar, crear, obtener).
func RegisterPublic(r chi.Router, h *Handler) {
	r.Post("/orders/validate", h.ValidateOrder)
	r.Post("/coupons/validate", h.ValidateCoupon)
	r.Post("/orders", h.CreateOrder)
	r.Get("/orders/{id}", h.GetOrder)
}

// RegisterAdmin registra las rutas admin de órdenes y métricas.
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/orders", h.List)
	r.Patch("/orders/{id}/status", h.UpdateStatus)
	r.Get("/metrics", h.Dashboard)
}
