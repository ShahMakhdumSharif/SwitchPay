package com.switchpay.gateway.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.switchpay.gateway.dto.CheckoutSessionRequest;
import com.switchpay.gateway.dto.CheckoutSessionResponse;
import com.switchpay.gateway.entity.CheckoutSession;
import com.switchpay.gateway.entity.CheckoutSessionState;
import com.switchpay.gateway.entity.Merchant;
import com.switchpay.gateway.entity.MerchantStatus;
import com.switchpay.gateway.repository.CheckoutSessionRepository;
import com.switchpay.gateway.repository.MerchantRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** F4: a new payment link starts CREATED and expires after the chosen minutes (30 by default). */
@ExtendWith(MockitoExtension.class)
class CheckoutSessionServiceTest {

    private static final Instant NOW = Instant.parse("2026-12-06T10:00:00Z");

    @Mock
    private CheckoutSessionRepository checkoutSessionRepository;

    @Mock
    private MerchantRepository merchantRepository;

    @Test
    void checkout_create_setsExpiry() {
        Merchant merchant = new Merchant();
        merchant.setId(7L);
        merchant.setUserId(8L);
        merchant.setStatus(MerchantStatus.ACTIVE);
        when(merchantRepository.findByUserId(8L)).thenReturn(Optional.of(merchant));
        when(checkoutSessionRepository.save(any(CheckoutSession.class))).thenAnswer(inv -> inv.getArgument(0));
        CheckoutSessionService service = new CheckoutSessionService(
                checkoutSessionRepository, merchantRepository, Clock.fixed(NOW, ZoneOffset.UTC));

        CheckoutSessionResponse chosen = service.create(8L, new CheckoutSessionRequest(new BigDecimal("2500.00"), 45));
        CheckoutSessionResponse byDefault = service.create(8L, new CheckoutSessionRequest(new BigDecimal("100.00"), null));

        assertThat(chosen.expiresAt()).isEqualTo(NOW.plus(Duration.ofMinutes(45)));
        assertThat(chosen.createdAt()).isEqualTo(NOW);
        assertThat(chosen.status()).isEqualTo(CheckoutSessionState.CREATED);
        assertThat(chosen.merchantId()).isEqualTo(7L);
        assertThat(chosen.token()).isNotBlank();
        assertThat(byDefault.expiresAt()).isEqualTo(NOW.plus(Duration.ofMinutes(30)));
    }
}
