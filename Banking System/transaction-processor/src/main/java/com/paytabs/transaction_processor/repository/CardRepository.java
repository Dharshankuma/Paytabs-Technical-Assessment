package com.paytabs.transaction_processor.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.paytabs.transaction_processor.entity.Card;

public interface CardRepository extends JpaRepository<Card, Long> {
    Optional<Card> findByCardNumberHash(String cardNumberHash);

    List<Card> findByCustomerId(String customerId);
}
