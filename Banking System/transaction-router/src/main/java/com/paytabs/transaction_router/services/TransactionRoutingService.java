package com.paytabs.transaction_router.services;

import org.springframework.stereotype.Service;

import com.paytabs.transaction_router.client.TransactionProcessorClient;
import com.paytabs.transaction_router.dto.request.TransactionRequest;
import com.paytabs.transaction_router.dto.response.TransactionResponse;

@Service
public class TransactionRoutingService {

    private final TransactionProcessorClient _client;

    public TransactionRoutingService(TransactionProcessorClient _client){
        this._client = _client;
    }

    public TransactionResponse routeTransaction(TransactionRequest request) {

        if (!request.cardNumber().startsWith("4")) {

            return new TransactionResponse(
                    "DECLINED",
                    "Card range not supported",
                    null,
                    null
            );
        }

        return _client.processTransaction(request);
       
    }
}
