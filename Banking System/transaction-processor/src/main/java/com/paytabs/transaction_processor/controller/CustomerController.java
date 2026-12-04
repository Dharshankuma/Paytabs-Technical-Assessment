package com.paytabs.transaction_processor.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.paytabs.transaction_processor.dto.request.TopUpRequest;
import com.paytabs.transaction_processor.dto.response.CustomerBalanceResponse;
import com.paytabs.transaction_processor.dto.response.TopUpResponse;
import com.paytabs.transaction_processor.dto.response.TransactionResponse;
import com.paytabs.transaction_processor.security.AuthenticatedUser;
import com.paytabs.transaction_processor.services.DashboardService;
import com.paytabs.transaction_processor.services.TransactionProcessingService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/customer")
public class CustomerController {

    private final DashboardService dashboardService;
    private final TransactionProcessingService transactionProcessingService;

    public CustomerController(
            DashboardService dashboardService,
            TransactionProcessingService transactionProcessingService) {
        this.dashboardService = dashboardService;
        this.transactionProcessingService = transactionProcessingService;
    }

    @GetMapping("/balance")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<CustomerBalanceResponse> getBalance(
            @AuthenticationPrincipal AuthenticatedUser authenticatedUser) {

        String customerId = resolveCustomerId(authenticatedUser);
        return ResponseEntity.ok(dashboardService.getCustomerBalance(customerId));
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<TransactionResponse>> getTransactions(
            @AuthenticationPrincipal AuthenticatedUser authenticatedUser) {

        String customerId = resolveCustomerId(authenticatedUser);
        return ResponseEntity.ok(dashboardService.getCustomerTransactions(customerId));
    }

    @PostMapping("/topup")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<TopUpResponse> topUp(
            @AuthenticationPrincipal AuthenticatedUser authenticatedUser,
            @Valid @RequestBody TopUpRequest request) {

        String customerId = resolveCustomerId(authenticatedUser);
        TopUpResponse response = transactionProcessingService.processCustomerTopUp(
                customerId,
                request.amount()
        );

        if (!response.success()) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }

    private String resolveCustomerId(AuthenticatedUser authenticatedUser) {
        if (authenticatedUser == null
                || authenticatedUser.getCustomerId() == null
                || authenticatedUser.getCustomerId().isBlank()) {
            throw new AccessDeniedException("Customer identity is missing from token");
        }
        return authenticatedUser.getCustomerId();
    }
}
