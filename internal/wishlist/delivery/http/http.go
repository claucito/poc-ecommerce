package http

import (
	"encoding/json"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/pkg/authcontext"
	"poc_ecommerce/internal/pkg/httputil"
	"poc_ecommerce/internal/wishlist/usecase"
)

// Handler expone el dominio Wishlist por HTTP. Solo accede al use case inyectado.
// El user ID se obtiene del contexto (inyectado por el middleware de auth).
type Handler struct {
	wishlist usecase.UseCase
}

// NewHandler construye el handler con el use case de wishlist (única dependencia).
func NewHandler(wishlist usecase.UseCase) *Handler {
	return &Handler{wishlist: wishlist}
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	list, err := h.wishlist.ListProducts(r.Context(), u.ID)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) Add(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	var req struct {
		ProductID int64 `json:"product_id"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if req.ProductID <= 0 {
		http.Error(w, "product_id inválido", http.StatusBadRequest)
		return
	}
	if err := h.wishlist.Add(r.Context(), u.ID, req.ProductID); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, map[string]string{"message": "Agregado a favoritos"})
}

func (h *Handler) Remove(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	productID, _ := strconv.ParseInt(chi.URLParam(r, "product_id"), 10, 64)
	if productID <= 0 {
		http.Error(w, "product_id inválido", http.StatusBadRequest)
		return
	}
	if err := h.wishlist.Remove(r.Context(), u.ID, productID); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) Has(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	productID, _ := strconv.ParseInt(chi.URLParam(r, "product_id"), 10, 64)
	if productID <= 0 {
		httputil.RespondJSON(w, map[string]bool{"in_wishlist": false})
		return
	}
	ok, err := h.wishlist.HasProduct(r.Context(), u.ID, productID)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, map[string]bool{"in_wishlist": ok})
}
