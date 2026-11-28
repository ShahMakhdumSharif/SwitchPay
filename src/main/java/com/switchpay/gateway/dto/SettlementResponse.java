package com.switchpay.gateway.dto;

import com.switchpay.gateway.entity.SettlementStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record SettlementResponse(
        Long id,
        Long merchantId,
        LocalDate periodDate,
        BigDecimal totalAmount,
        SettlementStatus status,
        List<Item> items
) {

    public record Item(String transactionRef, BigDecimal amount) {
    }
}
