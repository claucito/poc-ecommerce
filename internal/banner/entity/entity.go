package entity

import "time"

type Banner struct {
	ID        int64     `json:"id"`
	ImageURL  string    `json:"image_url"`
	Link      string    `json:"link"`
	SortOrder int       `json:"sort_order"`
	CreatedAt time.Time `json:"created_at"`
}
