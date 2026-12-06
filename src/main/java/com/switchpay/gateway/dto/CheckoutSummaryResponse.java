package com.switchpay.gateway.dto;

import com.switchpay.gateway.entity.CheckoutSessionState;
import java.math.BigDecimal;
import java.time.Instant;

// C5: what the buyer sees on the pay page before paying
public record CheckoutSummaryResponse(
        String merchantName,
        BigDecimal amount,
        String currency,
        CheckoutSessionState status,
        Instant expiresAt,
        // C6: filled once the session is PAID
        String transactionRef
) {
}
