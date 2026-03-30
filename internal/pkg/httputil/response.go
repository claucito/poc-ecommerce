package httputil

import (
	"encoding/json"
	"net/http"
)

func RespondJSON(w http.ResponseWriter, v interface{}) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(v)
}

func RespondErr(w http.ResponseWriter, err error, code int) {
	http.Error(w, err.Error(), code)
}
