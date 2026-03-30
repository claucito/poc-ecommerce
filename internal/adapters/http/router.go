package http

import (
	"net/http"
	"os"
	"path/filepath"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	bannerhttp "poc_ecommerce/internal/banner/delivery/http"
	cataloghttp "poc_ecommerce/internal/catalog/delivery/http"
	categoryhttp "poc_ecommerce/internal/category/delivery/http"
	couponhttp "poc_ecommerce/internal/coupon/delivery/http"
	customerhttp "poc_ecommerce/internal/customer/delivery/http"
	designhttp "poc_ecommerce/internal/design/delivery/http"
	orderhttp "poc_ecommerce/internal/order/delivery/http"
	producthttp "poc_ecommerce/internal/product/delivery/http"
	taghttp "poc_ecommerce/internal/tag/delivery/http"
	userhttp "poc_ecommerce/internal/user/delivery/http"
	wishlisthttp "poc_ecommerce/internal/wishlist/delivery/http"
)

type Server struct {
	Catalog        *cataloghttp.Handler
	Design         *designhttp.Handler
	Order          *orderhttp.Handler
	Auth           *userhttp.Handler
	Customer       *customerhttp.Handler
	Categories     *categoryhttp.Handler
	Tags           *taghttp.Handler
	Products       *producthttp.Handler
	Banners        *bannerhttp.Handler
	Coupons        *couponhttp.Handler
	Users          *userhttp.Handler
	Metrics        *orderhttp.Handler
	Upload         *AdminUploadHandler
	Wishlist       *wishlisthttp.Handler
	AuthMiddleware func(http.Handler) http.Handler
	RequireAdmin   func(http.Handler) http.Handler
	UploadDir      string
	StaticDir      string
}

func (s *Server) Routes() http.Handler {
	r := chi.NewRouter()
	r.Use(CORS)
	r.Use(middleware.RealIP)
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	r.Route("/api", func(r chi.Router) {
		cataloghttp.RegisterPublic(r, s.Catalog)
		designhttp.RegisterPublic(r, s.Design)
		orderhttp.RegisterPublic(r, s.Order)
		userhttp.RegisterAuth(r, s.Auth)
	})

	r.Route("/api/customer", func(r chi.Router) {
		r.Use(s.AuthMiddleware)
		customerhttp.RegisterRoutes(r, s.Customer)
		wishlisthttp.RegisterRoutes(r, s.Wishlist)
	})

	r.Route("/api/admin", func(r chi.Router) {
		r.Use(s.AuthMiddleware)
		r.Use(s.RequireAdmin)
		userhttp.RegisterAdmin(r, s.Auth)
		orderhttp.RegisterAdmin(r, s.Order)
		categoryhttp.RegisterAdmin(r, s.Categories)
		taghttp.RegisterAdmin(r, s.Tags)
		producthttp.RegisterAdmin(r, s.Products)
		if s.Upload != nil && s.UploadDir != "" {
			r.Post("/upload-image", s.Upload.UploadImage)
		}
		bannerhttp.RegisterAdmin(r, s.Banners)
		couponhttp.RegisterAdmin(r, s.Coupons)
		designhttp.RegisterAdmin(r, s.Design)
	})

	if s.UploadDir != "" {
		dir := filepath.Clean(s.UploadDir)
		if info, err := os.Stat(dir); err == nil && info.IsDir() {
			fs := http.StripPrefix("/uploads", http.FileServer(http.Dir(dir)))
			r.Handle("/uploads/*", fs)
		}
	}

	if s.StaticDir != "" {
		dir := filepath.Clean(s.StaticDir)
		if info, err := os.Stat(dir); err == nil && info.IsDir() {
			r.Get("/*", spaFileServer(dir))
		}
	}

	return r
}

func spaFileServer(root string) http.HandlerFunc {
	fs := http.FileServer(http.Dir(root))
	return func(w http.ResponseWriter, r *http.Request) {
		path := filepath.Join(root, r.URL.Path)
		if _, err := os.Stat(path); os.IsNotExist(err) {
			http.ServeFile(w, r, filepath.Join(root, "index.html"))
			return
		}
		fs.ServeHTTP(w, r)
	}
}
