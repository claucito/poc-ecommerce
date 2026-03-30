package http

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/banner/entity"
	"poc_ecommerce/internal/banner/usecase"
	"poc_ecommerce/internal/pkg/httputil"
)

// Handler expone el dominio Banner por HTTP. Solo accede al use case inyectado.
type Handler struct {
	banners usecase.UseCase
}

// NewHandler construye el handler con el use case de banners (única dependencia).
func NewHandler(banners usecase.UseCase) *Handler {
	return &Handler{banners: banners}
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	list, err := h.banners.List(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var b entity.Banner
	if err := json.NewDecoder(r.Body).Decode(&b); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if err := h.banners.Create(r.Context(), &b); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, b)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	var b entity.Banner
	if err := json.NewDecoder(r.Body).Decode(&b); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	b.ID = id
	if err := h.banners.Update(r.Context(), &b); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, b)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err := h.banners.Delete(r.Context(), id); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
