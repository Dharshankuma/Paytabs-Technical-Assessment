package handlers

import (
	"encoding/json"
	"net/http"

	"paytabs-transaction-engine/models"
	"paytabs-transaction-engine/services"
)

type TransactionHandler struct {
	service *services.TransactionService
}

func NewTransactionHandler(
	service *services.TransactionService,
) *TransactionHandler {

	return &TransactionHandler{
		service: service,
	}
}

func (h *TransactionHandler) ProcessTransaction(
	w http.ResponseWriter,
	r *http.Request,
) {

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var request models.TransactionRequest

	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(&request); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	response := h.service.ProcessTransaction(request)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	json.NewEncoder(w).Encode(response)
}
