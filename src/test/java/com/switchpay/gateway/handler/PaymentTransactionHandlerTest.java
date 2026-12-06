package com.switchpay.gateway.handler;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.switchpay.common.dto.HandlerResult;
import com.switchpay.common.dto.TransactionRequest;
import com.switchpay.common.enums.TransactionType;
import com.switchpay.common.port.AccountPort;
import com.switchpay.gateway.entity.CheckoutSession;
import com.switchpay.gateway.entity.CheckoutSessionState;
import com.switchpay.gateway.entity.Merchant;
import com.switchpay.gateway.entity.MerchantStatus;
import com.switchpay.gateway.repository.CheckoutSessionRepository;
import com.switchpay.gateway.repository.MerchantRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** F4: a payment link past its expiry time is declined and no money moves. */
@ExtendWith(MockitoExtension.class)
class PaymentTransactionHandlerTest {

    private static final Instant NOW = Instant.parse("2026-12-06T10:00:00Z");

    @Mock
    private AccountPort accountPort;

    @Mock
    private CheckoutSessionRepository checkoutSessionRepository;

    @Mock
    private MerchantRepository merchantRepository;

    @Test
    void payment_expiredSession_rejected() {
        CheckoutSession session = new CheckoutSession();
        session.setId(11L);
        session.setToken("tok-expired");
        session.setMerchantId(7L);
        session.setAmount(new BigDecimal("500.00"));
        session.setStatus(CheckoutSessionState.CREATED);
        session.setExpiresAt(NOW.minusSeconds(60)); // closed a minute ago
        Merchant merchant = new Merchant();
        merchant.setId(7L);
        merchant.setStatus(MerchantStatus.ACTIVE);
        when(checkoutSessionRepository.findByToken("tok-expired")).thenReturn(Optional.of(session));
        when(merchantRepository.findById(7L)).thenReturn(Optional.of(merchant));

        TransactionRequest request = TransactionRequest.builder()
                .type(TransactionType.MERCHANT_PAYMENT)
                .sourceAccountNo("ACC-7001")
                .amount(new BigDecimal("500.00"))
                .build();
        request.setCheckoutSessionToken("tok-expired");
        PaymentTransactionHandler handler = new PaymentTransactionHandler(
                accountPort, checkoutSessionRepository, merchantRepository, Clock.fixed(NOW, ZoneOffset.UTC));

        HandlerResult result = handler.handle(request, "ref-expired");

        assertThat(result.isApproved()).isFalse();
        assertThat(result.getDeclineReason()).isEqualTo("Checkout session has expired");
        assertThat(session.getStatus()).isEqualTo(CheckoutSessionState.EXPIRED);
        verifyNoInteractions(accountPort); // nothing debited or credited
    }
}
