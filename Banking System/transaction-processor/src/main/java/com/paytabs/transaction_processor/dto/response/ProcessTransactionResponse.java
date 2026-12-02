
package com.paytabs.transaction_processor.dto.response;

import java.math.BigDecimal;

public record ProcessTransactionResponse(
        String status,
        String message,
        String transactionId,
        BigDecimal balance
) {
}
