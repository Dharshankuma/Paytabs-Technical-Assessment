package com.paytabs.transaction_router.client;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.paytabs.transaction_router.dto.request.TransactionRequest;
import com.paytabs.transaction_router.dto.response.TransactionResponse;

@Component
public class TransactionProcessorClient {
    private final RestClient restClient;

    public TransactionProcessorClient(RestClient restClient)
    {
        this.restClient = restClient;
    }

    public TransactionResponse processTransaction(TransactionRequest request){
        return restClient.post().uri("/process")
                          .body(request)
                          .retrieve()
                          .body(TransactionResponse.class);
    }



}
