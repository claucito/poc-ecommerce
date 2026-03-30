package http

import (
	"encoding/json"
	"net/http"

	"poc_ecommerce/internal/design/entity"
	"poc_ecommerce/internal/design/usecase"
	"poc_ecommerce/internal/pkg/httputil"
)

// Handler expone el dominio Design por HTTP. Solo accede al use case inyectado.
type Handler struct {
	design usecase.UseCase
}

// NewHandler construye el handler con el use case de diseño (única dependencia).
func NewHandler(design usecase.UseCase) *Handler {
	return &Handler{design: design}
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	blocks, err := h.design.GetHomeDesign(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, blocks)
}

func (h *Handler) Put(w http.ResponseWriter, r *http.Request) {
	var blocks []entity.HomeBlock
	if err := json.NewDecoder(r.Body).Decode(&blocks); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if err := h.design.SetHomeDesign(r.Context(), blocks); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, blocks)
}
