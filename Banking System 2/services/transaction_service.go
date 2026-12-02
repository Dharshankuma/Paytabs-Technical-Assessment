package services

import (
	"crypto/rand"
	"encoding/hex"
	"strings"
	"time"

	"paytabs-transaction-engine/models"
	"paytabs-transaction-engine/storage"
	"paytabs-transaction-engine/utils"
)

type TransactionService struct {
	store *storage.MemoryStore
}

func NewTransactionService(store *storage.MemoryStore) *TransactionService {
	return &TransactionService{
		store: store,
	}
}

func (s *TransactionService) ProcessTransaction(
	req models.TransactionRequest,
) models.TransactionResponse {

	req.Type = strings.ToLower(strings.TrimSpace(req.Type))

	card, exists := s.store.GetCard(req.CardNumber)

	if !exists {
		s.logTransaction(req, "FAILED")

		return models.TransactionResponse{
			Status:   "FAILED",
			RespCode: "05",
			Message:  "Invalid card",
		}
	}

	if card.Status != "ACTIVE" {
		s.logTransaction(req, "FAILED")

		return models.TransactionResponse{
			Status:   "FAILED",
			RespCode: "05",
			Message:  "Card is blocked",
		}
	}

	if !utils.VerifyPIN(req.PIN, card.PINHash) {
		s.logTransaction(req, "FAILED")

		return models.TransactionResponse{
			Status:   "FAILED",
			RespCode: "06",
			Message:  "Invalid PIN",
		}
	}

	if req.Type != "withdraw" && req.Type != "topup" {
		s.logTransaction(req, "FAILED")

		return models.TransactionResponse{
			Status:   "FAILED",
			RespCode: "01",
			Message:  "Invalid transaction type",
		}
	}

	if req.Amount <= 0 {
		s.logTransaction(req, "FAILED")

		return models.TransactionResponse{
			Status:   "FAILED",
			RespCode: "01",
			Message:  "Amount must be greater than zero",
		}
	}

	transaction := s.createTransaction(req, "SUCCESS")

	balance, err := s.store.ApplyTransaction(
		req.CardNumber,
		req.Type,
		req.Amount,
		transaction,
	)

	if err != nil {
		s.logTransaction(req, "FAILED")

		return models.TransactionResponse{
			Status:   "FAILED",
			RespCode: "99",
			Message:  err.Error(),
		}
	}

	return models.TransactionResponse{
		Status:   "SUCCESS",
		RespCode: "00",
		Balance:  balance,
	}
}
func (s *TransactionService) logTransaction(
	req models.TransactionRequest,
	status string,
) {
	transaction := s.createTransaction(req, status)
	s.store.AddTransaction(transaction)
}

func (s *TransactionService) createTransaction(
	req models.TransactionRequest,
	status string,
) models.Transaction {

	return models.Transaction{
		TransactionID: generateTransactionID(),
		CardNumber:    req.CardNumber,
		Type:          req.Type,
		Amount:        req.Amount,
		Status:        status,
		Timestamp:     time.Now().UTC(),
	}
}

// unique identifier creation
func generateTransactionID() string {
	id := make([]byte, 16)

	if _, err := rand.Read(id); err != nil {
		panic("failed to generate transaction ID")
	}

	return hex.EncodeToString(id)
}
