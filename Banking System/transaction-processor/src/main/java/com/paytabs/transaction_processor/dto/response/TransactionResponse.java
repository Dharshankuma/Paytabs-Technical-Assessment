package com.paytabs.transaction_processor.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record TransactionResponse(
        String transactionId,
        String customerId,
        String type,
        BigDecimal amount,
        String status,
        String message,
        LocalDateTime createdAt
) {
}
