package entity

// Filter criterios de búsqueda/listado de productos.
type Filter struct {
	CategoryID *int64
	Active     *bool
	Featured   *bool
	IsNew      *bool
	Search     string
	Limit      int
	Offset     int
}
