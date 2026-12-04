package com.paytabs.transaction_processor.services;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.paytabs.transaction_processor.dto.response.CustomerBalanceResponse;
import com.paytabs.transaction_processor.dto.response.TransactionResponse;
import com.paytabs.transaction_processor.entity.Card;
import com.paytabs.transaction_processor.entity.Transaction;
import com.paytabs.transaction_processor.exception.ResourceNotFoundException;
import com.paytabs.transaction_processor.repository.CardRepository;
import com.paytabs.transaction_processor.repository.TransactionRepository;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;

    public DashboardService(
            CardRepository cardRepository,
            TransactionRepository transactionRepository) {
        this.cardRepository = cardRepository;
        this.transactionRepository = transactionRepository;
    }

    public List<TransactionResponse> getAllTransactions() {
        return transactionRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toTransactionResponse)
                .toList();
    }

    public List<TransactionResponse> getCustomerTransactions(String customerId) {
        return transactionRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::toTransactionResponse)
                .toList();
    }

    public CustomerBalanceResponse getCustomerBalance(String customerId) {
        List<Card> cards = cardRepository.findByCustomerId(customerId);
        if (cards.isEmpty()) {
            throw new ResourceNotFoundException("No card account found for customer");
        }

        BigDecimal totalBalance = cards.stream()
                .map(Card::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        boolean anyActive = cards.stream().anyMatch(Card::isActive);

        return new CustomerBalanceResponse(customerId, totalBalance, anyActive);
    }

    private TransactionResponse toTransactionResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getTransactionReference(),
                transaction.getCustomerId(),
                transaction.getTransactionType(),
                transaction.getAmount(),
                transaction.getStatus(),
                transaction.getMessage(),
                transaction.getCreatedAt()
        );
    }
}
