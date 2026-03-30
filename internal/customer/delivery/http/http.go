package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	orderusecase "poc_ecommerce/internal/order/usecase"
	"poc_ecommerce/internal/pkg/authcontext"
	"poc_ecommerce/internal/pkg/httputil"
	usererrors "poc_ecommerce/internal/user/errors"
	userusecase "poc_ecommerce/internal/user/usecase"
)

// Handler agrupa endpoints de cliente autenticado: perfil y órdenes propias.
// Auth y Orders son use cases inyectados; Wishlist tiene su propio delivery.
type Handler struct {
	auth   userusecase.AuthUseCase
	orders orderusecase.UseCase
}

// NewHandler construye el handler con los use cases de auth y órdenes.
func NewHandler(auth userusecase.AuthUseCase, orders orderusecase.UseCase) *Handler {
	return &Handler{auth: auth, orders: orders}
}

func (h *Handler) Profile(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	httputil.RespondJSON(w, u)
}

func (h *Handler) UpdateProfile(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	var req UpdateProfileRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	updated, err := h.auth.UpdateProfile(r.Context(), u.ID, req.Name, req.LastName, req.DateOfBirth, req.Address, req.Phone)
	if err != nil {
		if errors.Is(err, usererrors.ErrUserNotFound) {
			http.Error(w, "usuario no encontrado", http.StatusNotFound)
			return
		}
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, updated)
}

func (h *Handler) ChangePassword(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	var req ChangePasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if req.NewPassword == "" {
		http.Error(w, "new_password es obligatorio", http.StatusBadRequest)
		return
	}
	if err := h.auth.ChangePassword(r.Context(), u.ID, req.CurrentPassword, req.NewPassword); err != nil {
		if errors.Is(err, usererrors.ErrInvalidCredentials) {
			http.Error(w, "contraseña actual incorrecta", http.StatusBadRequest)
			return
		}
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, MessageResponse{Message: "Contraseña actualizada"})
}

func (h *Handler) ListMyOrders(w http.ResponseWriter, r *http.Request) {
	u := authcontext.GetUser(r.Context())
	if u == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	if h.orders == nil {
		http.Error(w, "servicio no disponible", http.StatusInternalServerError)
		return
	}
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	if limit <= 0 {
		limit = 50
	}
	offset, _ := strconv.Atoi(r.URL.Query().Get("offset"))
	list, err := h.orders.ListOrdersByCustomer(r.Context(), u.Email, limit, offset)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}
