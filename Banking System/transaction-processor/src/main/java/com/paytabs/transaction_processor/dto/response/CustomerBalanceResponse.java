package com.paytabs.transaction_processor.dto.response;

import java.math.BigDecimal;

public record CustomerBalanceResponse(
        String customerId,
        BigDecimal balance,
        boolean active
) {
}
