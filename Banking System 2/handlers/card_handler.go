package handlers

import (
	"encoding/json"
	"net/http"

	"paytabs-transaction-engine/models"
	"paytabs-transaction-engine/storage"
)

type CardHandler struct {
	store *storage.MemoryStore
}

func NewCardHandler(store *storage.MemoryStore) *CardHandler {
	return &CardHandler{
		store: store,
	}
}

func (h *CardHandler) GetBalance(
	w http.ResponseWriter,
	r *http.Request,
) {

	cardNumber := r.PathValue("cardNumber")

	card, exists := h.store.GetCard(cardNumber)

	if !exists {
		http.Error(w, "Invalid card", http.StatusNotFound)
		return
	}

	response := struct {
		CardNumber string `json:"cardNumber"`
		Balance    int64  `json:"balance"`
	}{
		CardNumber: card.CardNumber,
		Balance:    card.Balance,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	json.NewEncoder(w).Encode(response)
}

func (h *CardHandler) GetTransactions(
	w http.ResponseWriter,
	r *http.Request,
) {

	cardNumber := r.PathValue("cardNumber")

	_, exists := h.store.GetCard(cardNumber)

	if !exists {
		http.Error(w, "Invalid card", http.StatusNotFound)
		return
	}

	transactions := h.store.GetTransactions(cardNumber)

	if transactions == nil {
		transactions = []models.Transaction{}
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)

	json.NewEncoder(w).Encode(transactions)
}
