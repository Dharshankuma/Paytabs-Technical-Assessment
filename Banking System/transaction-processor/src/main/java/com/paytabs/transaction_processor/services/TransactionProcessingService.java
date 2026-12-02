
package com.paytabs.transaction_processor.services;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.paytabs.transaction_processor.dto.request.ProcessTransactionRequest;
import com.paytabs.transaction_processor.dto.response.ProcessTransactionResponse;
import com.paytabs.transaction_processor.entity.Card;
import com.paytabs.transaction_processor.entity.Transaction;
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

        // 2. Check whether the card is active
        if (!card.isActive()) {
            return saveDeclinedTransaction(
                    card.getCustomerId(),
                    request,
                    "Card is inactive"
            );
        }

        // 3. Verify PIN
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

        // 4. Process withdrawal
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

        // 5. Process top-up
        else if (type.equals("topup")) {

            card.setBalance(card.getBalance().add(amount));
        }

        else {
            return saveDeclinedTransaction(
                    card.getCustomerId(),
                    request,
                    "Invalid transaction type"
            );
        }

        //balance updating 
        cardRepository.save(card);

        // successfull transaction
        Transaction transaction = createTransaction(
                card.getCustomerId(),
                request,
                "SUCCESS",
                "Transaction completed successfully"
        );

        transactionRepository.save(transaction);

        // 8. Return response
        return new ProcessTransactionResponse(
                "SUCCESS",
                "Transaction completed successfully",
                transaction.getTransactionReference(),
                card.getBalance()
        );
    }

    private ProcessTransactionResponse saveDeclinedTransaction(
            String customerId,
            ProcessTransactionRequest request,
            String reason) {

        Transaction transaction = createTransaction(
                customerId,
                request,
                "DECLINED",
                reason
        );

        transactionRepository.save(transaction);

        return new ProcessTransactionResponse(
                "DECLINED",
                reason,
                transaction.getTransactionReference(),
                null
        );
    }

    private Transaction createTransaction(
            String customerId,
            ProcessTransactionRequest request,
            String status,
            String message) {

        Transaction transaction = new Transaction();

        transaction.setCustomerId(customerId);
        transaction.setTransactionType(
                request.type().toLowerCase()
        );
        transaction.setAmount(request.amount());
        transaction.setStatus(status);
        transaction.setMessage(message);

        return transaction;
    }
}
