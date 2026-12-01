package com.paytabs.transaction_router.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.paytabs.transaction_router.dto.request.TransactionRequest;
import com.paytabs.transaction_router.dto.response.TransactionResponse;
import com.paytabs.transaction_router.services.TransactionRoutingService;

import jakarta.validation.Valid;


@RestController 
@RequestMapping("/transaction")
public class TransactionController {
    private final TransactionRoutingService routingService;

    public TransactionController(TransactionRoutingService routingService){
        this.routingService = routingService;
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> processTransaction(@Valid @RequestBody TransactionRequest objRequest){
        TransactionResponse response = routingService.routeTransaction(objRequest);

        return ResponseEntity.ok(response);


    }
    
}
