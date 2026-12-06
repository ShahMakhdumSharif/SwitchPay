package com.switchpay.gateway.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.switchpay.common.exception.ConflictException;
import com.switchpay.common.port.AccountPort;
import com.switchpay.gateway.dto.MerchantRequest;
import com.switchpay.gateway.entity.Merchant;
import com.switchpay.gateway.repository.MerchantRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** F4: one business profile per seller. */
@ExtendWith(MockitoExtension.class)
class MerchantServiceTest {

    @Mock
    private MerchantRepository merchantRepository;

    @Mock
    private AccountPort accountPort;

    private final Clock clock = Clock.fixed(Instant.parse("2026-12-06T10:00:00Z"), ZoneOffset.UTC);

    @Test
    void merchantRegister_duplicate_throwsConflict() {
        MerchantService service = new MerchantService(merchantRepository, accountPort, clock);
        when(merchantRepository.existsByUserId(8L)).thenReturn(true);

        assertThatThrownBy(() -> service.register(8L, new MerchantRequest("Second Shop", "ACC-8001")))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("already registered");

        verify(merchantRepository, never()).save(any(Merchant.class));
        verifyNoInteractions(accountPort);
    }
}
