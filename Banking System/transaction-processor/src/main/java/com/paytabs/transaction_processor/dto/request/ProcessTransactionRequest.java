
package com.paytabs.transaction_processor.dto.request;

import java.math.BigDecimal;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;

public record ProcessTransactionRequest(

        @JsonProperty("cardNumber")
        @NotBlank(message = "Card number is required")
        String cardNumber,

        @NotBlank(message = "PIN is required")
        String pin,

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be greater than zero")
        BigDecimal amount,

        @NotBlank(message = "Transaction type is required")
        @Pattern(
                regexp = "(?i)^(withdraw|topup)$",
                message = "Transaction type must be withdraw or topup"
        )
        String type
) {
}
