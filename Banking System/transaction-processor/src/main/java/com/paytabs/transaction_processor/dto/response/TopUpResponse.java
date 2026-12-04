package com.paytabs.transaction_processor.dto.response;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record TopUpResponse(
        boolean success,
        String message,
        String transactionReference,
        BigDecimal amount,
        BigDecimal updatedBalance
) {
}
