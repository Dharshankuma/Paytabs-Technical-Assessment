
package com.paytabs.transaction_router.client;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import com.paytabs.transaction_router.dto.request.TransactionRequest;
import com.paytabs.transaction_router.dto.response.TransactionResponse;

@Component
public class TransactionProcessorClient {

    private final RestClient restClient;
    private final String serviceSecret;

    public TransactionProcessorClient(
            RestClient restClient,
            @Value("${app.service-auth.secret}") String serviceSecret) {
        this.restClient = restClient;
        this.serviceSecret = serviceSecret;
    }

    public TransactionResponse processTransaction(TransactionRequest request) {
        return restClient.post()
                .uri("/process")
                .header("X-Service-Secret", serviceSecret)
                .body(request)
                .retrieve()
                .body(TransactionResponse.class);
    }
}
