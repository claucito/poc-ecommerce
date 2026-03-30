package entity

import "time"

type Category struct {
	ID                  int64      `json:"id"`
	ParentID            *int64     `json:"parent_id,omitempty"`
	Parent              *Category  `json:"parent,omitempty"`
	Children            []Category `json:"children,omitempty"`
	Name                string     `json:"name"`
	MenuName            string     `json:"menu_name,omitempty"`
	Slug                string     `json:"slug"`
	Description         string     `json:"description,omitempty"`
	Active              bool       `json:"active"`
	MetaTitle           string     `json:"meta_title,omitempty"`
	MetaDescription     string     `json:"meta_description,omitempty"`
	DescriptionExtended string     `json:"description_extended,omitempty"`
	CreatedAt           time.Time  `json:"created_at"`
}
