package http

import "github.com/go-chi/chi/v5"

// RegisterAuth registra las rutas de autenticación (login, register, forgot, reset).
func RegisterAuth(r chi.Router, h *Handler) {
	r.Post("/auth/login", h.Login)
	r.Post("/auth/register", h.Register)
	r.Post("/auth/forgot-password", h.ForgotPassword)
	r.Post("/auth/reset-password", h.ResetPassword)
}

// RegisterAdmin registra las rutas admin de usuarios (me, CRUD users).
func RegisterAdmin(r chi.Router, h *Handler) {
	r.Get("/me", h.Me)
	r.Get("/users", h.List)
	r.Get("/users/{id}", h.Get)
	r.Post("/users", h.Create)
	r.Put("/users/{id}", h.Update)
	r.Delete("/users/{id}", h.Delete)
}
