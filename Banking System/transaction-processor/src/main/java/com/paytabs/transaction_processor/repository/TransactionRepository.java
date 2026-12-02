
package com.paytabs.transaction_processor.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.paytabs.transaction_processor.entity.Transaction;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long> {

    List<Transaction> findByCustomerIdOrderByCreatedAtDesc(
            String customerId
    );

    List<Transaction> findAllByOrderByCreatedAtDesc();
}
