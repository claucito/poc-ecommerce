package http

import (
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/catalog/usecase"
	"poc_ecommerce/internal/pkg/httputil"
)

// Handler expone el catálogo público (tienda) por HTTP. Solo accede al use case inyectado.
type Handler struct {
	catalog usecase.UseCase
}

// NewHandler construye el handler con el use case de catálogo (única dependencia).
func NewHandler(catalog usecase.UseCase) *Handler {
	return &Handler{catalog: catalog}
}

func (h *Handler) ListCategories(w http.ResponseWriter, r *http.Request) {
	list, err := h.catalog.ListCategories(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) ListBanners(w http.ResponseWriter, r *http.Request) {
	list, err := h.catalog.ListBanners(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) ListFeatured(w http.ResponseWriter, r *http.Request) {
	list, err := h.catalog.ListFeatured(r.Context(), 12)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) ListNew(w http.ResponseWriter, r *http.Request) {
	list, err := h.catalog.ListNew(r.Context(), 12)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) ProductsByCategory(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")
	list, err := h.catalog.ProductsByCategory(r.Context(), slug, 20)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) GetProduct(w http.ResponseWriter, r *http.Request) {
	slug := chi.URLParam(r, "slug")
	prod, err := h.catalog.GetProductBySlug(r.Context(), slug)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	if prod == nil {
		http.NotFound(w, r)
		return
	}
	httputil.RespondJSON(w, prod)
}

func (h *Handler) Search(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query().Get("q")
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	if limit <= 0 {
		limit = 20
	}
	offset, _ := strconv.Atoi(r.URL.Query().Get("offset"))
	list, err := h.catalog.SearchProducts(r.Context(), q, limit, offset)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}
