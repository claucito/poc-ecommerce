package http

// CreateCategoryRequest cuerpo de POST /api/admin/categories.
type CreateCategoryRequest struct {
	ParentID            *int64 `json:"parent_id,omitempty"`
	Name                string `json:"name"`
	MenuName            string `json:"menu_name,omitempty"`
	Slug                string `json:"slug"`
	Description         string `json:"description,omitempty"`
	Active              bool   `json:"active"`
	MetaTitle           string `json:"meta_title,omitempty"`
	MetaDescription     string `json:"meta_description,omitempty"`
	DescriptionExtended string `json:"description_extended,omitempty"`
}

// UpdateCategoryRequest cuerpo de PUT /api/admin/categories/:id.
type UpdateCategoryRequest struct {
	ParentID            *int64 `json:"parent_id,omitempty"`
	Name                string `json:"name"`
	MenuName            string `json:"menu_name,omitempty"`
	Slug                string `json:"slug"`
	Description         string `json:"description,omitempty"`
	Active              bool   `json:"active"`
	MetaTitle           string `json:"meta_title,omitempty"`
	MetaDescription     string `json:"meta_description,omitempty"`
	DescriptionExtended string `json:"description_extended,omitempty"`
}
