package models

// TransactionRequest for incoming api requests
type TransactionRequest struct {
	CardNumber string `json:"cardNumber"`
	PIN        string `json:"pin"`
	Type       string `json:"type"`
	Amount     int64  `json:"amount"`
}

// TransactionResponse for api response
type TransactionResponse struct {
	Status   string `json:"status"`
	RespCode string `json:"respCode"`
	Balance  int64  `json:"balance,omitempty"`
	Message  string `json:"message,omitempty"`
}
