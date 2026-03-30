package http

import (
	"encoding/csv"
	"encoding/json"
	"fmt"
	"net/http"
	"strconv"
	"strings"

	"github.com/go-chi/chi/v5"
	"poc_ecommerce/internal/pkg/httputil"
	"poc_ecommerce/internal/product/entity"
	"poc_ecommerce/internal/product/usecase"
)

// Handler expone el dominio Product por HTTP. Solo accede al use case inyectado.
type Handler struct {
	products usecase.UseCase
}

// NewHandler construye el handler con el use case de productos (única dependencia).
func NewHandler(products usecase.UseCase) *Handler {
	return &Handler{products: products}
}

func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	var filter entity.Filter
	if limit, _ := strconv.Atoi(r.URL.Query().Get("limit")); limit > 0 {
		filter.Limit = limit
	}
	if filter.Limit <= 0 {
		filter.Limit = 50
	}
	if offset, _ := strconv.Atoi(r.URL.Query().Get("offset")); offset > 0 {
		filter.Offset = offset
	}
	if cat := r.URL.Query().Get("category_id"); cat != "" {
		id, _ := strconv.ParseInt(cat, 10, 64)
		filter.CategoryID = &id
	}
	if q := strings.TrimSpace(r.URL.Query().Get("search")); q != "" {
		filter.Search = q
	}
	list, err := h.products.List(r.Context(), filter)
	if err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	total, _ := h.products.Count(r.Context(), filter)
	httputil.RespondJSON(w, map[string]interface{}{"items": list, "total": total})
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	p, err := h.products.GetByID(r.Context(), id)
	if err != nil || p == nil {
		http.NotFound(w, r)
		return
	}
	httputil.RespondJSON(w, p)
}

func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	var body struct {
		entity.Product
		TagIDs []int64 `json:"tag_ids"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	p := &body.Product
	if err := h.products.Create(r.Context(), p); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	if len(body.TagIDs) > 0 {
		_ = h.products.SetProductTags(r.Context(), p.ID, body.TagIDs)
	}
	httputil.RespondJSON(w, p)
}

func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	var body struct {
		entity.Product
		TagIDs []int64 `json:"tag_ids"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		httputil.RespondErr(w, err, http.StatusBadRequest)
		return
	}
	p := &body.Product
	p.ID = id
	if err := h.products.Update(r.Context(), p); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	if body.TagIDs != nil {
		_ = h.products.SetProductTags(r.Context(), id, body.TagIDs)
	}
	httputil.RespondJSON(w, p)
}

func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.ParseInt(chi.URLParam(r, "id"), 10, 64)
	if err := h.products.Delete(r.Context(), id); err != nil {
		httputil.RespondErr(w, err, http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) ImportCSV(w http.ResponseWriter, r *http.Request) {
	const maxSize = 5 << 20 // 5 MB
	if err := r.ParseMultipartForm(maxSize); err != nil {
		http.Error(w, "formato multipart inválido o archivo demasiado grande", http.StatusBadRequest)
		return
	}
	file, _, err := r.FormFile("file")
	if err != nil {
		http.Error(w, "falta el campo 'file' con el CSV", http.StatusBadRequest)
		return
	}
	defer file.Close()
	reader := csv.NewReader(file)
	reader.Comma = ';'
	reader.FieldsPerRecord = -1
	rows, err := reader.ReadAll()
	if err != nil {
		http.Error(w, "CSV inválido: "+err.Error(), http.StatusBadRequest)
		return
	}
	if len(rows) < 2 {
		httputil.RespondJSON(w, map[string]interface{}{"created": 0, "errors": []string{"el CSV debe tener al menos cabecera y una fila"}})
		return
	}
	header := rows[0]
	nameIdx := findCol(header, "name", "nombre")
	categoryIdx := findCol(header, "category_id", "categoria")
	priceIdx := findCol(header, "price", "precio")
	stockIdx := findCol(header, "stock")
	descIdx := findCol(header, "description", "descripcion")
	slugIdx := findCol(header, "slug")
	imageIdx := findCol(header, "image_url", "imagen")
	discountTypeIdx := findCol(header, "discount_type")
	discountValueIdx := findCol(header, "discount_value")
	if nameIdx < 0 || categoryIdx < 0 || priceIdx < 0 || stockIdx < 0 {
		httputil.RespondJSON(w, map[string]interface{}{
			"created": 0,
			"errors":  []string{"columnas requeridas: name, category_id, price, stock (o nombres en español)"},
		})
		return
	}
	var created int
	var errs []string
	for i := 1; i < len(rows); i++ {
		row := rows[i]
		if len(row) <= nameIdx {
			errs = append(errs, fmt.Sprintf("fila %d: sin nombre", i+1))
			continue
		}
		name := strings.TrimSpace(row[nameIdx])
		if name == "" {
			continue
		}
		catID, _ := strconv.ParseInt(strings.TrimSpace(at(row, categoryIdx)), 10, 64)
		price, _ := strconv.ParseFloat(strings.TrimSpace(at(row, priceIdx)), 64)
		stock, _ := strconv.Atoi(strings.TrimSpace(at(row, stockIdx)))
		slug := strings.TrimSpace(at(row, slugIdx))
		if slug == "" {
			slug = slugFromName(name)
		}
		discountType := strings.TrimSpace(at(row, discountTypeIdx))
		if discountType != "fixed" && discountType != "percentage" {
			discountType = ""
		}
		discountValue, _ := strconv.ParseFloat(strings.TrimSpace(at(row, discountValueIdx)), 64)
		p := &entity.Product{
			CategoryID:    catID,
			Name:          name,
			Slug:          slug,
			Description:   strings.TrimSpace(at(row, descIdx)),
			Price:         price,
			DiscountType:  discountType,
			DiscountValue: discountValue,
			Stock:         stock,
			ImageURL:      strings.TrimSpace(at(row, imageIdx)),
			Active:        true,
			Featured:      false,
			IsNew:         false,
		}
		if err := h.products.Create(r.Context(), p); err != nil {
			errs = append(errs, fmt.Sprintf("fila %d (%s): %v", i+1, name, err))
			continue
		}
		created++
	}
	httputil.RespondJSON(w, map[string]interface{}{"created": created, "errors": errs})
}

func findCol(header []string, names ...string) int {
	for i, h := range header {
		lower := strings.ToLower(strings.TrimSpace(h))
		for _, n := range names {
			if lower == strings.ToLower(n) {
				return i
			}
		}
	}
	return -1
}

func at(row []string, i int) string {
	if i < 0 || i >= len(row) {
		return ""
	}
	return row[i]
}

func slugFromName(s string) string {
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
