package domain

// HomeBlock define un bloque de la home (banner, carrusel, etc.).
type HomeBlock struct {
	ID      string                 `json:"id"`
	Type    string                 `json:"type"`    // banner, product_carousel, product_grid, category_blocks
	Visible bool                   `json:"visible"`
	Config  map[string]interface{} `json:"config"`
}

// DefaultHomeDesign devuelve el diseño por defecto de la home.
func DefaultHomeDesign() []HomeBlock {
	return []HomeBlock{
		{ID: "banner", Type: "banner", Visible: true, Config: map[string]interface{}{"size": "large"}},
		{ID: "new", Type: "product_carousel", Visible: true, Config: map[string]interface{}{"title": "Novedades", "source": "new", "limit": float64(8)}},
		{ID: "featured", Type: "product_carousel", Visible: true, Config: map[string]interface{}{"title": "Destacados", "source": "featured", "limit": float64(12)}},
		{ID: "categories", Type: "category_blocks", Visible: true, Config: map[string]interface{}{"limit_categories": float64(6), "products_per_category": float64(8)}},
	}
}
