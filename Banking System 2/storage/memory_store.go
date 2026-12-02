package storage

import (
	"fmt"
	"math"
	"sync"

	"paytabs-transaction-engine/models"
	"paytabs-transaction-engine/utils"
)

type MemoryStore struct {
	mu           sync.RWMutex
	Cards        map[string]models.Card
	Transactions map[string][]models.Transaction
}

func NewMemoryStore() *MemoryStore {

	store := &MemoryStore{
		Cards:        make(map[string]models.Card),
		Transactions: make(map[string][]models.Transaction),
	}

	store.Cards["4123456789012345"] = models.Card{
		CardNumber: "4123456789012345",
		CardHolder: "Dharshan",
		PINHash:    utils.HashPIN("1234"),
		Balance:    1000,
		Status:     "ACTIVE",
	}

	return store
}

// GetCard
func (s *MemoryStore) GetCard(cardNumber string) (models.Card, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	card, exists := s.Cards[cardNumber]

	return card, exists
}

// UpdateBalance
func (s *MemoryStore) UpdateBalance(cardNumber string, balance int64) bool {
	s.mu.Lock()
	defer s.mu.Unlock()

	card, exists := s.Cards[cardNumber]

	if !exists {
		return false
	}

	card.Balance = balance
	s.Cards[cardNumber] = card

	return true
}

// AddTransaction
func (s *MemoryStore) AddTransaction(transaction models.Transaction) {
	s.mu.Lock()
	defer s.mu.Unlock()

	s.Transactions[transaction.CardNumber] = append(
		s.Transactions[transaction.CardNumber],
		transaction,
	)
}

// GetTransactions
func (s *MemoryStore) GetTransactions(cardNumber string) []models.Transaction {
	s.mu.RLock()
	defer s.mu.RUnlock()

	transactions := s.Transactions[cardNumber]

	result := make([]models.Transaction, len(transactions))
	copy(result, transactions)

	return result
}

func (s *MemoryStore) ApplyTransaction(cardNumber string, transactionType string, amount int64,
	transaction models.Transaction) (int64, error) {

	s.mu.Lock()
	defer s.mu.Unlock()

	card, exists := s.Cards[cardNumber]

	if !exists {
		return 0, fmt.Errorf("Invalid card")
	}

	if card.Status != "ACTIVE" {
		return 0, fmt.Errorf("Card is blocked")
	}

	switch transactionType {

	case "withdraw":

		if card.Balance < amount {
			return 0, fmt.Errorf("Insufficient balance")
		}

		card.Balance -= amount

	case "topup":

		if card.Balance > math.MaxInt64-amount {
			return 0, fmt.Errorf("Balance overflow")
		}

		card.Balance += amount

	default:
		return 0, fmt.Errorf("Invalid transaction type")
	}

	s.Cards[cardNumber] = card

	s.Transactions[cardNumber] = append(
		s.Transactions[cardNumber],
		transaction,
	)

	return card.Balance, nil
}
