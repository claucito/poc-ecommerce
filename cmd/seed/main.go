package main

import (
	"context"
	"fmt"
	"log"
	"math"
	"math/rand"
	"os"
	"strings"
	"time"

	couponentity "poc_ecommerce/internal/coupon/entity"
	couponsvc "poc_ecommerce/internal/coupon/service"
	orderentity "poc_ecommerce/internal/order/entity"
	ordersvc "poc_ecommerce/internal/order/service"
	productentity "poc_ecommerce/internal/product/entity"
	productsvc "poc_ecommerce/internal/product/service"
	sqlitedb "poc_ecommerce/internal/adapters/persistence/sqlite"
	bannerentity "poc_ecommerce/internal/banner/entity"
	bannersvc "poc_ecommerce/internal/banner/service"
	categoryentity "poc_ecommerce/internal/category/entity"
	categorysvc "poc_ecommerce/internal/category/service"
	tagentity "poc_ecommerce/internal/tag/entity"
	tagsvc "poc_ecommerce/internal/tag/service"
	userentity "poc_ecommerce/internal/user/entity"
	usersvc "poc_ecommerce/internal/user/service"
)

func main() {
	dbPath := os.Getenv("DB_PATH")
	if dbPath == "" {
		dbPath = "data.db"
	}
	db, err := sqlitedb.Open(dbPath)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	ctx := context.Background()

	// Servicios (cada uno crea su repo internamente)
	catSvc := categorysvc.NewService(db)
	prodSvc := productsvc.NewService(db)
	tagSvc := tagsvc.NewService(db)
	bannerSvc := bannersvc.NewService(db)
	adminUserSvc := usersvc.NewAdminService(db)
	couponSvc := couponsvc.NewService(db)
	orderSvc := ordersvc.NewService(db, prodSvc, couponSvc)

	// Idempotente: si ya hay datos, no hacer nada
	existing, _ := catSvc.List(ctx)
	if len(existing) > 0 {
		log.Printf("DB already seeded (%d categories), skipping", len(existing))
		return
	}

	// 1) Categorías
	electronica := &categoryentity.Category{
		Name:                "Electrónica",
		MenuName:            "Electrónica",
		Slug:                "electronica",
		Description:         "Dispositivos y accesorios electrónicos.",
		Active:              true,
		MetaTitle:           "Electrónica al mejor precio | Tienda POC",
		MetaDescription:     "Encontrá notebooks, smartphones, tablets y smartwatches. Las mejores marcas y ofertas.",
		DescriptionExtended: "Bienvenido a nuestra categoría de electrónica. Encontrá notebooks, smartphones, tablets y smartwatches de las mejores marcas.",
	}
	if err := catSvc.Create(ctx, electronica); err != nil {
		log.Fatalf("category Electrónica: %v", err)
	}
	subcats := []struct {
		name, slug, desc string
		metaTitle        string
		metaDesc         string
	}{
		{"Notebooks", "notebooks", "Notebooks y laptops para trabajo y estudio.", "Notebooks y Laptops | Tienda POC", "Notebooks de todas las marcas. Ofertas y envío a todo el país."},
		{"Smartwatches", "smartwatches", "Relojes inteligentes y bandas deportivas.", "Smartwatches y Bandas | Tienda POC", "Smartwatches y bandas para monitorear tu actividad."},
		{"Smartphones", "smartphones", "Celulares y smartphones de última generación.", "Smartphones y Celulares | Tienda POC", "Los mejores smartphones. Ofertas y cuotas sin interés."},
		{"Tablets", "tablets", "Tablets para dibujar, leer y entretenimiento.", "Tablets al mejor precio | Tienda POC", "Tablets de todas las marcas. Ideal para trabajo y ocio."},
	}
	var catIDs []int64
	catIDs = append(catIDs, electronica.ID)
	for _, s := range subcats {
		c := &categoryentity.Category{
			ParentID:            &electronica.ID,
			Name:                s.name,
			MenuName:            s.name,
			Slug:                s.slug,
			Description:         s.desc,
			Active:              true,
			MetaTitle:           s.metaTitle,
			MetaDescription:     s.metaDesc,
			DescriptionExtended: s.desc + " Encontrá las mejores ofertas.",
		}
		if err := catSvc.Create(ctx, c); err != nil {
			log.Printf("subcategory %s: %v", s.name, err)
			continue
		}
		catIDs = append(catIDs, c.ID)
	}
	restCategories := []struct{ name, slug, desc string }{
		{"Hogar", "hogar", "Artículos para el hogar"},
		{"Deportes", "deportes", "Equipamiento y ropa deportiva"},
		{"Moda", "moda", "Ropa y accesorios"},
		{"Juguetes", "juguetes", "Juguetes y juegos"},
		{"Libros", "libros", "Libros y material de lectura"},
		{"Belleza", "belleza", "Productos de cuidado personal"},
		{"Alimentación", "alimentacion", "Alimentos y bebidas"},
		{"Herramientas", "herramientas", "Herramientas y bricolaje"},
		{"Mascotas", "mascotas", "Productos para mascotas"},
	}
	for _, c := range restCategories {
		cat := &categoryentity.Category{Name: c.name, Slug: c.slug, Description: c.desc, Active: true}
		if err := catSvc.Create(ctx, cat); err != nil {
			log.Printf("category %s: %v", c.name, err)
			continue
		}
		catIDs = append(catIDs, cat.ID)
	}
	log.Printf("Created %d categories (Electrónica + 4 subcategorías + 9 raíz)", len(catIDs))

	// 1.1) Tags
	tagNames := []struct{ name, slug string }{
		{"Oferta", "oferta"},
		{"Nuevo", "nuevo"},
		{"Destacado", "destacado"},
		{"Bestseller", "bestseller"},
		{"Smartphone", "smartphone"},
		{"Notebook", "notebook"},
	}
	var tagIDs []int64
	for _, t := range tagNames {
		tg := &tagentity.Tag{Name: t.name, Slug: t.slug}
		if err := tagSvc.Create(ctx, tg); err != nil {
			log.Printf("tag %s: %v", t.name, err)
			continue
		}
		tagIDs = append(tagIDs, tg.ID)
	}
	log.Printf("Created %d tags", len(tagIDs))

	// 2) Productos
	categoryNames := []string{"Electrónica", "Notebooks", "Smartwatches", "Smartphones", "Tablets", "Hogar", "Deportes", "Moda", "Juguetes", "Libros", "Belleza", "Alimentación", "Herramientas", "Mascotas"}
	productNames := []string{
		"Pro", "Premium", "Basic", "Deluxe", "Standard", "Classic", "Modern", "Essential",
		"Plus", "Max", "Mini", "Ultra", "Eco", "Smart", "Portable", "Wireless",
	}
	rng := rand.New(rand.NewSource(42))
	var productIDs []int64
	for i, catID := range catIDs {
		n := 10 + rng.Intn(11)
		for j := 0; j < n; j++ {
			name := productNames[rng.Intn(len(productNames))] + " " + categoryNames[i] + " " + fmt.Sprint(j+1)
			slug := slug(name) + "-" + fmt.Sprint(j+1)
			price := math.Round((5.0+rng.Float64()*495)*100) / 100
			stock := 5 + rng.Intn(95)
			active := true
			featured := rng.Float32() < 0.2
			isNew := rng.Float32() < 0.15
			p := &productentity.Product{
				CategoryID: catID,
				Name:       name,
				Slug:       slug,
				Description: "Descripción de " + name + ". Producto de calidad.",
				Price:      price,
				Stock:      stock,
				ImageURL:   fmt.Sprintf("https://picsum.photos/400/400?random=%d", len(productIDs)+1),
				Active:    active,
				Featured:  featured,
				IsNew:     isNew,
			}
			if err := prodSvc.Create(ctx, p); err != nil {
				continue
			}
			productIDs = append(productIDs, p.ID)
		}
	}

	// 2.1) Productos con descuento
	validFrom, _ := time.Parse("2006-01-02", time.Now().AddDate(-1, 0, 0).Format("2006-01-02"))
	validUntil, _ := time.Parse("2006-01-02", time.Now().AddDate(1, 0, 0).Format("2006-01-02"))
	discountProducts := []struct {
		name, slug, desc string
		catID            int64
		price            float64
		discountType     string
		discountValue    float64
		featured         bool
	}{
		{"Oferta Destacada Smart TV", "oferta-destacada-smart-tv", "Smart TV 55\" con 15% off.", catIDs[0], 299.99, "percentage", 15, true},
		{"Auriculares Pro con descuento", "auriculares-pro-descuento", "Auriculares inalámbricos. $50 off.", catIDs[0], 149.50, "fixed", 50, false},
		{"Silla de oficina ergonómica", "silla-oficina-ergonomica", "Silla ergonómica. 20% de descuento.", catIDs[1], 189.00, "percentage", 20, false},
	}
	for _, d := range discountProducts {
		img := fmt.Sprintf("https://picsum.photos/400/400?random=disc-%s", d.slug)
		p := &productentity.Product{
			CategoryID:   d.catID,
			Name:         d.name,
			Slug:         d.slug,
			Description:  d.desc,
			Price:        d.price,
			DiscountType: d.discountType,
			DiscountValue: d.discountValue,
			Stock:        20,
			ImageURL:    img,
			Images:      []string{img},
			Active:      true,
			Featured:    d.featured,
			IsNew:       false,
		}
		if err := prodSvc.Create(ctx, p); err != nil {
			log.Printf("discount product %s: %v", d.name, err)
			continue
		}
		productIDs = append(productIDs, p.ID)
	}

	// 2.2) Productos con múltiples imágenes
	multiImageProducts := []struct {
		name, slug, desc string
		catID            int64
		price            float64
		images           []string
	}{
		{"Smartphone con galería", "smartphone-con-galeria", "Smartphone con varias fotos.", catIDs[0], 399.99,
			[]string{"https://picsum.photos/600/600?random=gal1", "https://picsum.photos/600/600?random=gal2", "https://picsum.photos/600/600?random=gal3", "https://picsum.photos/600/600?random=gal4", "https://picsum.photos/600/600?random=gal5"}},
		{"Notebook con vistas", "notebook-con-vistas", "Notebook en distintas vistas.", catIDs[0], 899.00,
			[]string{"https://picsum.photos/600/600?random=nb1", "https://picsum.photos/600/600?random=nb2", "https://picsum.photos/600/600?random=nb3"}},
		{"Silla ergonómica fotos", "silla-ergonomica-fotos", "Silla con múltiples ángulos.", catIDs[1], 249.50,
			[]string{"https://picsum.photos/600/600?random=silla1", "https://picsum.photos/600/600?random=silla2", "https://picsum.photos/600/600?random=silla3", "https://picsum.photos/600/600?random=silla4"}},
	}
	for _, m := range multiImageProducts {
		p := &productentity.Product{
			CategoryID: m.catID,
			Name:       m.name,
			Slug:       m.slug,
			Description: m.desc,
			Price:      m.price,
			Stock:      25,
			ImageURL:  m.images[0],
			Images:    m.images,
			Active:    true,
			Featured:  true,
			IsNew:     true,
		}
		if err := prodSvc.Create(ctx, p); err != nil {
			log.Printf("multi-image product %s: %v", m.name, err)
			continue
		}
		productIDs = append(productIDs, p.ID)
	}
	log.Printf("Created %d products", len(productIDs))

	// 2.3) Tags a productos
	if len(tagIDs) >= 3 && len(productIDs) >= 15 {
		_ = tagSvc.SetProductTags(ctx, productIDs[0], []int64{tagIDs[2]})
		_ = tagSvc.SetProductTags(ctx, productIDs[1], []int64{tagIDs[0], tagIDs[2]})
		_ = tagSvc.SetProductTags(ctx, productIDs[2], []int64{tagIDs[1]})
		for _, pid := range productIDs[3:15] {
			_ = tagSvc.SetProductTags(ctx, pid, []int64{tagIDs[3]})
		}
		log.Println("Assigned example tags to products")
	}

	// 3) Banners
	for i := 0; i < 3; i++ {
		b := &bannerentity.Banner{
			ImageURL: fmt.Sprintf("https://picsum.photos/1200/400?random=b%d", i+1),
			Link:     "/products?featured=1",
			SortOrder: i,
		}
		_ = bannerSvc.Create(ctx, b)
	}
	log.Println("Created 3 banners")

	// 4) Usuario admin
	_, err = adminUserSvc.Create(ctx, userentity.AdminCreateUserRequest{
		Email:    "admin@tienda.com",
		Name:     "Admin",
		LastName: "",
		Password: "admin123",
		Role:     "admin",
	})
	if err != nil {
		log.Printf("admin user: %v", err)
	} else {
		log.Println("Created admin: admin@tienda.com / admin123")
	}

	// 4.5) Cupones
	verano := &couponentity.Coupon{
		Code: "VERANO20", Type: couponentity.CouponTypePercentage, Value: 20,
		Scope: couponentity.ScopeCart, Active: true, ValidFrom: validFrom, ValidUntil: validUntil,
	}
	_ = couponSvc.Create(ctx, verano)
	fiveHundred := &couponentity.Coupon{
		Code: "500OFF", Type: couponentity.CouponTypeFixed, Value: 500,
		Scope: couponentity.ScopeCart, Active: true, ValidFrom: validFrom, ValidUntil: validUntil,
	}
	_ = couponSvc.Create(ctx, fiveHundred)
	if len(productIDs) > 0 {
		prod10 := &couponentity.Coupon{
			Code: "PRODUCTO10", Type: couponentity.CouponTypePercentage, Value: 10,
			Scope: couponentity.ScopeProduct, ProductID: &productIDs[0],
			Active: true, ValidFrom: validFrom, ValidUntil: validUntil,
		}
		_ = couponSvc.Create(ctx, prod10)
	}
	log.Println("Created coupons (VERANO20, 500OFF, PRODUCTO10)")

	// 5) 200 órdenes
	now := time.Now()
	for i := 0; i < 200; i++ {
		daysAgo := rng.Intn(365)
		created := now.AddDate(0, 0, -daysAgo)
		nItems := 1 + rng.Intn(4)
		var total float64
		var items []orderentity.OrderItem
		used := make(map[int64]bool)
		for j := 0; j < nItems; j++ {
			idx := rng.Intn(len(productIDs))
			pid := productIDs[idx]
			if used[pid] {
				continue
			}
			used[pid] = true
			prod, _ := prodSvc.GetByID(ctx, pid)
			if prod == nil {
				continue
			}
			qty := 1 + rng.Intn(3)
			if qty > prod.Stock {
				qty = prod.Stock
			}
			if qty <= 0 {
				qty = 1
			}
			sub := prod.Price * float64(qty)
			total += sub
			items = append(items, orderentity.OrderItem{
				ProductID: pid,
				Quantity:  qty,
				UnitPrice: prod.Price,
				Subtotal:  sub,
			})
		}
		if total == 0 || len(items) == 0 {
			continue
		}
		status := orderentity.OrderStatusPagada
		if rng.Float32() < 0.1 {
			status = orderentity.OrderStatusEnviada
		} else if rng.Float32() < 0.15 {
			status = orderentity.OrderStatusEnPreparacion
		}
		o := &orderentity.Order{
			CustomerEmail: fmt.Sprintf("cliente%d@test.com", i%50),
			CustomerName:  "Cliente " + fmt.Sprint(i%50),
			Address:       "Calle Falsa 123, CP 1000",
			Phone:         "+54 11 1234-5678",
			Status:        status,
			Total:         total,
			Items:         items,
		}
		if err := orderSvc.CreateOrderDirect(ctx, o); err != nil {
			continue
		}
		_, _ = db.ExecContext(ctx, "UPDATE orders SET created_at = ? WHERE id = ?",
			created.Format("2006-01-02 15:04:05"), o.ID)
	}
	log.Println("Created 200 orders with dates in last 12 months")
}

func slug(s string) string {
	s = strings.ToLower(s)
	s = strings.TrimSpace(s)
	var b strings.Builder
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		} else if r == ' ' || r == '_' {
			b.WriteRune('-')
		}
	}
	return b.String()
}
