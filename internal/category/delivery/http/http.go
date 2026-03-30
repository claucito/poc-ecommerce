package http

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/category/entity"
	"poc_ecommerce/internal/category/usecase"
	"poc_ecommerce/internal/pkg/httputil"
)

// Handler expone el dominio Category por HTTP. Solo accede al use case inyectado.
type Handler struct {
	categories usecase.UseCase
}

// NewHandler construye el handler con el use case de categorías (única dependencia).
func NewHandler(categories usecase.UseCase) *Handler {
	return &Handler{categories: categories}
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	list, err := h.categories.List(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	cat, err := h.categories.GetByID(r.Context(), id)
	if err != nil || cat == nil {
		http.NotFound(w, r)
		return
	}
	httputil.RespondJSON(w, cat)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var req CreateCategoryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	c := &entity.Category{
		ParentID:            req.ParentID,
		Name:                req.Name,
		MenuName:            req.MenuName,
		Slug:                req.Slug,
		Description:         req.Description,
		Active:              req.Active,
		MetaTitle:           req.MetaTitle,
		MetaDescription:     req.MetaDescription,
		DescriptionExtended: req.DescriptionExtended,
	}
	if err := h.categories.Create(r.Context(), c); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, c)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	var req UpdateCategoryRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	c := &entity.Category{
		ID:                  id,
		ParentID:            req.ParentID,
		Name:                req.Name,
		MenuName:            req.MenuName,
		Slug:                req.Slug,
		Description:         req.Description,
		Active:              req.Active,
		MetaTitle:           req.MetaTitle,
		MetaDescription:     req.MetaDescription,
		DescriptionExtended: req.DescriptionExtended,
	}
	if err := h.categories.Update(r.Context(), c); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, c)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err := h.categories.Delete(r.Context(), id); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
