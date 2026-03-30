package http

import (
	"database/sql"

	bannerhttp "poc_ecommerce/internal/banner/delivery/http"
	bannersvc "poc_ecommerce/internal/banner/service"
	cataloghttp "poc_ecommerce/internal/catalog/delivery/http"
	catalogsvc "poc_ecommerce/internal/catalog/service"
	categoryhttp "poc_ecommerce/internal/category/delivery/http"
	categorysvc "poc_ecommerce/internal/category/service"
	couponhttp "poc_ecommerce/internal/coupon/delivery/http"
	couponsvc "poc_ecommerce/internal/coupon/service"
	customerhttp "poc_ecommerce/internal/customer/delivery/http"
	designhttp "poc_ecommerce/internal/design/delivery/http"
	designsvc "poc_ecommerce/internal/design/service"
	orderhttp "poc_ecommerce/internal/order/delivery/http"
	ordersvc "poc_ecommerce/internal/order/service"
	producthttp "poc_ecommerce/internal/product/delivery/http"
	productsvc "poc_ecommerce/internal/product/service"
	taghttp "poc_ecommerce/internal/tag/delivery/http"
	tagsvc "poc_ecommerce/internal/tag/service"
	userhttp "poc_ecommerce/internal/user/delivery/http"
	usersvc "poc_ecommerce/internal/user/service"
	wishlisthttp "poc_ecommerce/internal/wishlist/delivery/http"
	wishlistsvc "poc_ecommerce/internal/wishlist/service"
)

// Config configuración para construir el Server.
type Config struct {
	DB        *sql.DB
	JWTSecret string
	UploadDir string
	StaticDir string
}

// NewServer construye el Server con todos los servicios y handlers (composición/wiring).
func NewServer(cfg Config) *Server {
	authSvc := usersvc.NewAuthService(cfg.DB, cfg.JWTSecret)
	adminUserSvc := usersvc.NewAdminService(cfg.DB)
	adminCatSvc := categorysvc.NewService(cfg.DB)
	adminTagSvc := tagsvc.NewService(cfg.DB)
	adminProdSvc := productsvc.NewService(cfg.DB)
	adminBannerSvc := bannersvc.NewService(cfg.DB)
	adminCouponSvc := couponsvc.NewService(cfg.DB)
	catalogSvc := catalogsvc.NewService(adminCatSvc, adminProdSvc, adminBannerSvc)
	designSvc := designsvc.NewService(cfg.DB)
	orderSvc := ordersvc.NewService(cfg.DB, adminProdSvc, adminCouponSvc)
	metricsSvc := ordersvc.NewMetricsService(cfg.DB)
	wishlistSvc := wishlistsvc.NewService(cfg.DB)

	userHandler := userhttp.NewHandler(authSvc, adminUserSvc)
	orderHandler := orderhttp.NewHandler(orderSvc, metricsSvc)
	var upload *AdminUploadHandler
	if cfg.UploadDir != "" {
		upload = &AdminUploadHandler{UploadDir: cfg.UploadDir}
	}

	return &Server{
		Catalog:        cataloghttp.NewHandler(catalogSvc),
		Design:         designhttp.NewHandler(designSvc),
		Order:          orderHandler,
		Auth:           userHandler,
		Customer:       customerhttp.NewHandler(authSvc, orderSvc),
		Categories:     categoryhttp.NewHandler(adminCatSvc),
		Tags:           taghttp.NewHandler(adminTagSvc),
		Products:       producthttp.NewHandler(adminProdSvc),
		Banners:        bannerhttp.NewHandler(adminBannerSvc),
		Coupons:        couponhttp.NewHandler(adminCouponSvc),
		Users:          userHandler,
		Metrics:        orderHandler,
		Upload:         upload,
		Wishlist:       wishlisthttp.NewHandler(wishlistSvc),
		AuthMiddleware: AuthMiddleware(authSvc),
		RequireAdmin:   RequireAdmin,
		UploadDir:      cfg.UploadDir,
		StaticDir:      cfg.StaticDir,
	}
}
