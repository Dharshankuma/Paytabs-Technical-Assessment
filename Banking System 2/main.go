package main

import (
	"log"
	"net/http"

	"paytabs-transaction-engine/handlers"
	"paytabs-transaction-engine/services"
	"paytabs-transaction-engine/storage"
)

func main() {

	// memory storage
	store := storage.NewMemoryStore()

	// Initialize services
	transactionService := services.NewTransactionService(store)

	// Initialize handlers
	transactionHandler := handlers.NewTransactionHandler(transactionService)
	cardHandler := handlers.NewCardHandler(store)

	// Register API routes
	mux := http.NewServeMux()

	mux.HandleFunc("POST /api/transaction", transactionHandler.ProcessTransaction)

	mux.HandleFunc("GET /api/card/balance/{cardNumber}", cardHandler.GetBalance)

	mux.HandleFunc("GET /api/card/transactions/{cardNumber}", cardHandler.GetTransactions)

	// Start HTTP server
	port := ":3000"

	log.Println("PayTabs Transaction Processing Engine")
	log.Println("Server running on http://localhost" + port)

	if err := http.ListenAndServe(port, mux); err != nil {
		log.Fatal("Server failed to start: ", err)
	}
}
