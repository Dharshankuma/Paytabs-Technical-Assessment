
package com.paytabs.transaction_processor.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.paytabs.transaction_processor.dto.request.ProcessTransactionRequest;
import com.paytabs.transaction_processor.dto.response.ProcessTransactionResponse;
import com.paytabs.transaction_processor.services.TransactionProcessingService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/process")
public class TransactionProcessorController {

    private final TransactionProcessingService transactionProcessingService;

    public TransactionProcessorController(
            TransactionProcessingService transactionProcessingService) {

        this.transactionProcessingService = transactionProcessingService;
    }

    @PostMapping
    public ResponseEntity<ProcessTransactionResponse> processTransaction(
            @Valid @RequestBody ProcessTransactionRequest request) {

        ProcessTransactionResponse response =
                transactionProcessingService.processTransaction(request);

        return ResponseEntity.ok(response);
    }
}
