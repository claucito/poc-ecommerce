package http

import "github.com/go-chi/chi/v5"

// RegisterPublic registra las rutas públicas del catálogo en r (ej. bajo /api).
func RegisterPublic(r chi.Router, h *Handler) {
	r.Get("/categories", h.ListCategories)
	r.Get("/banners", h.ListBanners)
	r.Get("/products/featured", h.ListFeatured)
	r.Get("/products/new", h.ListNew)
	r.Get("/products/search", h.Search)
	r.Get("/products/category/{slug}", h.ProductsByCategory)
	r.Get("/products/{slug}", h.GetProduct)
}
