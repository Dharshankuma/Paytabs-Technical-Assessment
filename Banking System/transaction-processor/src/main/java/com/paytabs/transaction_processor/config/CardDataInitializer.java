package com.paytabs.transaction_processor.config;

import java.math.BigDecimal;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.paytabs.transaction_processor.entity.Card;
import com.paytabs.transaction_processor.repository.CardRepository;
import com.paytabs.transaction_processor.security.CardEncryptionService;
import com.paytabs.transaction_processor.security.CardNumberHashService;
import com.paytabs.transaction_processor.security.PinHashService;

@Component
public class CardDataInitializer implements CommandLineRunner{
    private final CardRepository cardRepository;
    private final CardEncryptionService encryptionService;
    private final CardNumberHashService cardHashService;
    private final PinHashService pinHashService;

    public CardDataInitializer(CardRepository cardRepository,CardEncryptionService encryptionService,CardNumberHashService cardHashService,PinHashService pinHashService)
    {
        this.cardRepository = cardRepository;
        this.encryptionService = encryptionService;
        this.cardHashService = cardHashService;
        this.pinHashService = pinHashService;
    }


    @Override
    public void run(String... args) {

        String cardNumber = "4111111111111111";
        String pin = "1234";

        Card card = new Card();

        card.setCardNumberHash(
                cardHashService.hashCardNumber(cardNumber));

        card.setEncryptedCardNumber(
                encryptionService.encrypt(cardNumber));

        card.setPinHash(
                pinHashService.hashPin(pin));

        card.setBalance(new BigDecimal("10000.00"));
        card.setCustomerId("customer-001");
        card.setActive(true);

        cardRepository.save(card);

        System.out.println("Demo card initialized successfully.");
    }
}
