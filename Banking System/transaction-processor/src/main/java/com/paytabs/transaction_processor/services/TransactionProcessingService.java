
package com.paytabs.transaction_processor.services;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.paytabs.transaction_processor.dto.request.ProcessTransactionRequest;
import com.paytabs.transaction_processor.dto.response.ProcessTransactionResponse;
import com.paytabs.transaction_processor.dto.response.TopUpResponse;
import com.paytabs.transaction_processor.entity.Card;
import com.paytabs.transaction_processor.entity.Transaction;
import com.paytabs.transaction_processor.exception.ResourceNotFoundException;
import com.paytabs.transaction_processor.repository.CardRepository;
import com.paytabs.transaction_processor.repository.TransactionRepository;
import com.paytabs.transaction_processor.security.CardNumberHashService;
import com.paytabs.transaction_processor.security.PinHashService;

@Service
public class TransactionProcessingService {

    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final CardNumberHashService cardNumberHashService;
    private final PinHashService pinHashService;

    public TransactionProcessingService(
            CardRepository cardRepository,
            TransactionRepository transactionRepository,
            CardNumberHashService cardNumberHashService,
            PinHashService pinHashService) {

        this.cardRepository = cardRepository;
        this.transactionRepository = transactionRepository;
        this.cardNumberHashService = cardNumberHashService;
        this.pinHashService = pinHashService;
    }

    @Transactional
    public ProcessTransactionResponse processTransaction(
            ProcessTransactionRequest request) {

        // verifying the card 
        String cardHash = cardNumberHashService.hashCardNumber(
                request.cardNumber()
        );

        Card card = cardRepository.findByCardNumberHash(cardHash)
                .orElse(null);

        if (card == null) {
            return saveDeclinedTransaction(
                    "UNKNOWN",
                    request,
                    "Invalid card"
            );
        }

        // checking card is active or not 
        if (!card.isActive()) {
            return saveDeclinedTransaction(
                    card.getCustomerId(),
                    request,
                    "Card is inactive"
            );
        }

        // pin verification using sha-256 
        if (!pinHashService.verifyPin(
                request.pin(),
                card.getPinHash())) {

            return saveDeclinedTransaction(
                    card.getCustomerId(),
                    request,
                    "Invalid PIN"
            );
        }

        BigDecimal amount = request.amount();
        String type = request.type().toLowerCase();

        // withdrawl concept
        if (type.equals("withdraw")) {

            if (card.getBalance().compareTo(amount) < 0) {
                return saveDeclinedTransaction(
                        card.getCustomerId(),
                        request,
                        "Insufficient balance"
                );
            }

            card.setBalance(card.getBalance().subtract(amount));
        }

        // top up concept 
        else if (type.equals("topup")) {

            applyTopUp(card, amount);
        }

        else {
            return saveDeclinedTransaction(
                    card.getCustomerId(),
                    request,
                    "Invalid transaction type"
            );
        }

        Transaction transaction = completeSuccessfulTransaction(
                card,
                type,
                amount,
                "Transaction completed successfully"
        );

        return new ProcessTransactionResponse(
                "SUCCESS",
                "Transaction completed successfully",
                transaction.getTransactionReference(),
                card.getBalance()
        );
    }

    /**
     * Processes a customer-authenticated top-up without requiring raw card number or PIN
     * from the frontend, while enforcing card ownership and reusing the shared balance
     * update and transaction history persistence logic.
     */
    @Transactional
    public TopUpResponse processCustomerTopUp(String customerId, BigDecimal amount) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be greater than zero");
        }

        List<Card> cards = cardRepository.findByCustomerId(customerId);
        if (cards.isEmpty()) {
            throw new ResourceNotFoundException("No card account found for customer");
        }

        Card activeCard = cards.stream()
                .filter(Card::isActive)
                .findFirst()
                .orElse(null);

        if (activeCard == null) {
            Transaction declined = saveDeclinedTransactionRecord(
                    customerId,
                    "topup",
                    amount,
                    "Card is inactive"
            );

            return new TopUpResponse(
                    false,
                    "Card is inactive",
                    declined.getTransactionReference(),
                    amount,
                    null
            );
        }

        applyTopUp(activeCard, amount);

        Transaction transaction = completeSuccessfulTransaction(
                activeCard,
                "topup",
                amount,
                "Top-up successful"
        );

        return new TopUpResponse(
                true,
                "Top-up successful",
                transaction.getTransactionReference(),
                amount,
                activeCard.getBalance()
        );
    }

    private void applyTopUp(Card card, BigDecimal amount) {
        card.setBalance(card.getBalance().add(amount));
    }

    private Transaction completeSuccessfulTransaction(
            Card card,
            String transactionType,
            BigDecimal amount,
            String message) {

        //balance updating 
        cardRepository.save(card);

        // successfull transaction
        Transaction transaction = createTransaction(
                card.getCustomerId(),
                transactionType,
                amount,
                "SUCCESS",
                message
        );

        return transactionRepository.save(transaction);
    }

    private ProcessTransactionResponse saveDeclinedTransaction(
            String customerId,
            ProcessTransactionRequest request,
            String reason) {

        Transaction transaction = saveDeclinedTransactionRecord(
                customerId,
                request.type().toLowerCase(),
                request.amount(),
                reason
        );

        return new ProcessTransactionResponse(
                "DECLINED",
                reason,
                transaction.getTransactionReference(),
                null
        );
    }

    private Transaction saveDeclinedTransactionRecord(
            String customerId,
            String transactionType,
            BigDecimal amount,
            String reason) {

        Transaction transaction = createTransaction(
                customerId,
                transactionType,
                amount,
                "DECLINED",
                reason
        );

        return transactionRepository.save(transaction);
    }

    private Transaction createTransaction(
            String customerId,
            String transactionType,
            BigDecimal amount,
            String status,
            String message) {

        Transaction transaction = new Transaction();

        transaction.setCustomerId(customerId);
        transaction.setTransactionType(transactionType);
        transaction.setAmount(amount);
        transaction.setStatus(status);
        transaction.setMessage(message);

        return transaction;
    }
}
