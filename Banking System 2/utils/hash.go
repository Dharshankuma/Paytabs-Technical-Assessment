package utils

import (
	"crypto/sha256"
	"encoding/hex"
)

func HashPIN(pin string) string {
	hash := sha256.Sum256([]byte(pin))

	return hex.EncodeToString(hash[:])
}

func VerifyPIN(inputPIN string, storedHash string) bool {
	inputHash := HashPIN(inputPIN)

	return inputHash == storedHash
}
