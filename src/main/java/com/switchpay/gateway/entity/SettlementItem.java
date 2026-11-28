package com.switchpay.gateway.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

/**
 * One payment inside a settlement (settlements M:M transactions).
 * A negative amount means money taken back from the merchant for a refund.
 */
@Entity
@Table(name = "settlement_items")
public class SettlementItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "settlement_id", nullable = false)
    private Long settlementId;

    @Column(name = "transaction_id", nullable = false)
    private Long transactionId;

    @Column(name = "transaction_ref", nullable = false, length = 64)
    private String transactionRef;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    public SettlementItem() {
    }

    public SettlementItem(Long settlementId, Long transactionId, String transactionRef, BigDecimal amount) {
        this.settlementId = settlementId;
        this.transactionId = transactionId;
        this.transactionRef = transactionRef;
        this.amount = amount;
    }

    public Long getId() {
        return id;
    }

    public Long getSettlementId() {
        return settlementId;
    }

    public Long getTransactionId() {
        return transactionId;
    }

    public String getTransactionRef() {
        return transactionRef;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
