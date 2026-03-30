package http

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/coupon/entity"
	"poc_ecommerce/internal/coupon/usecase"
	"poc_ecommerce/internal/pkg/httputil"
)

// Handler expone el dominio Coupon por HTTP. Solo accede al use case inyectado.
type Handler struct {
	coupons usecase.UseCase
}

// NewHandler construye el handler con el use case de cupones (única dependencia).
func NewHandler(coupons usecase.UseCase) *Handler {
	return &Handler{coupons: coupons}
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	list, err := h.coupons.List(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	c, err := h.coupons.GetByID(r.Context(), id)
	if err != nil || c == nil {
		http.NotFound(w, r)
		return
	}
	httputil.RespondJSON(w, c)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var c entity.Coupon
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if err := h.coupons.Create(r.Context(), &c); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, c)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	var c entity.Coupon
	if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	c.ID = id
	if err := h.coupons.Update(r.Context(), &c); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, c)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err := h.coupons.Delete(r.Context(), id); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
