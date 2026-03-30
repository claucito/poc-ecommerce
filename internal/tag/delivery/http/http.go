package http

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/pkg/httputil"
	"poc_ecommerce/internal/tag/entity"
	"poc_ecommerce/internal/tag/usecase"
)

// Handler expone el dominio Tag por HTTP. Solo accede al use case inyectado.
type Handler struct {
	tags usecase.UseCase
}

// NewHandler construye el handler con el use case de tags (única dependencia).
func NewHandler(tags usecase.UseCase) *Handler {
	return &Handler{tags: tags}
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	list, err := h.tags.List(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	t, err := h.tags.GetByID(r.Context(), id)
	if err != nil || t == nil {
		http.NotFound(w, r)
		return
	}
	httputil.RespondJSON(w, t)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var t entity.Tag
	if err := json.NewDecoder(r.Body).Decode(&t); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if err := h.tags.Create(r.Context(), &t); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, t)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	var t entity.Tag
	if err := json.NewDecoder(r.Body).Decode(&t); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	t.ID = id
	if err := h.tags.Update(r.Context(), &t); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, t)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err := h.tags.Delete(r.Context(), id); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
