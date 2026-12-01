package com.paytabs.transaction_router.dto.response;

import java.math.BigDecimal;
public record TransactionResponse(
    String status,
    String message,
    String transactionId,
    BigDecimal balance
) {
}
