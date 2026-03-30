package entity

// Filter criterios de listado de órdenes.
type Filter struct {
	Status         string
	CustomerEmail  string
	CustomerSearch string
	DateFrom       string
	DateTo         string
	Limit          int
	Offset         int
}
