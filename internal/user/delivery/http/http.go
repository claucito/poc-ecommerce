package http

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/pkg/authcontext"
	"poc_ecommerce/internal/pkg/httputil"
	userentity "poc_ecommerce/internal/user/entity"
	usererrors "poc_ecommerce/internal/user/errors"
	"poc_ecommerce/internal/user/usecase"
)

type Handler struct {
	auth  usecase.AuthUseCase
	admin usecase.AdminUseCase
}

func NewHandler(auth usecase.AuthUseCase, admin usecase.AdminUseCase) *Handler {
	return &Handler{auth: auth, admin: admin}
}

func (h *Handler) Login(w http.ResponseWriter, r *http.Request) {
	var req LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	token, user, err := h.auth.Login(r.Context(), req.Email, req.Password)
	if err != nil {
		http.Error(w, "credenciales inválidas", http.StatusUnauthorized)
		return
	}
	httputil.RespondJSON(w, LoginResponse{Token: token, User: user})
}

func (h *Handler) Me(w http.ResponseWriter, r *http.Request) {
	user := authcontext.GetUser(r.Context())
	if user == nil {
		http.Error(w, "no autorizado", http.StatusUnauthorized)
		return
	}
	httputil.RespondJSON(w, user)
}

func (h *Handler) Register(w http.ResponseWriter, r *http.Request) {
	var req RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if req.Email == "" || req.Password == "" {
		http.Error(w, "email y contraseña son obligatorios", http.StatusBadRequest)
		return
	}
	user, err := h.auth.Register(r.Context(), req.Email, req.Password, req.Name, req.LastName, req.DateOfBirth, req.Address, req.Phone)
	if err != nil {
		if errors.Is(err, usererrors.ErrEmailExists) {
			http.Error(w, err.Error(), http.StatusConflict)
			return
		}
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	token, _, _ := h.auth.Login(r.Context(), req.Email, req.Password)
	httputil.RespondJSON(w, LoginResponse{Token: token, User: user})
}

func (h *Handler) ForgotPassword(w http.ResponseWriter, r *http.Request) {
	var req ForgotPasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	token, err := h.auth.ForgotPassword(r.Context(), req.Email)
	if err != nil {
		if errors.Is(err, usererrors.ErrUserNotFound) {
			http.Error(w, "no existe un usuario con ese email", http.StatusNotFound)
			return
		}
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, ForgotPasswordResponse{ResetToken: token, Message: "Usá el token en POST /api/auth/reset-password"})
}

func (h *Handler) ResetPassword(w http.ResponseWriter, r *http.Request) {
	var req ResetPasswordRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if req.Token == "" || req.NewPassword == "" {
		http.Error(w, "token y new_password son obligatorios", http.StatusBadRequest)
		return
	}
	err := h.auth.ResetPassword(r.Context(), req.Token, req.NewPassword)
	if err != nil {
		if errors.Is(err, usererrors.ErrInvalidResetToken) {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, MessageResponse{Message: "Contraseña actualizada"})
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	list, err := h.admin.List(r.Context())
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, list)
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	u, err := h.admin.GetByID(r.Context(), id)
	if err != nil || u == nil {
		http.NotFound(w, r)
		return
	}
	httputil.RespondJSON(w, u)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var req CreateUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	u, err := h.admin.Create(r.Context(), userentity.AdminCreateUserRequest{
		Email:       req.Email,
		Name:        req.Name,
		LastName:    req.LastName,
		Password:    req.Password,
		Role:        req.Role,
		DateOfBirth: req.DateOfBirth,
		Address:     req.Address,
		Phone:       req.Phone,
	})
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	httputil.RespondJSON(w, u)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	var req UpdateUserRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	if err := h.admin.Update(r.Context(), id, userentity.AdminUpdateUserRequest{
		Name:        req.Name,
		LastName:    req.LastName,
		Role:        req.Role,
		Password:    req.Password,
		DateOfBirth: req.DateOfBirth,
		Address:     req.Address,
		Phone:       req.Phone,
	}); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	u, _ := h.admin.GetByID(r.Context(), id)
	httputil.RespondJSON(w, u)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	currentUser := authcontext.GetUser(r.Context())
	if currentUser != nil && currentUser.ID == id {
		http.Error(w, "no podés eliminarte a vos mismo", http.StatusForbidden)
		return
	}
	if err := h.admin.Delete(r.Context(), id); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
