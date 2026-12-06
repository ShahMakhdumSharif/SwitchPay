package com.switchpay.gateway.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.switchpay.common.dto.PostingRequest;
import com.switchpay.common.port.AccountPort;
import com.switchpay.common.port.LedgerPort;
import com.switchpay.common.port.TransactionQueryPort;
import com.switchpay.gateway.dto.SettlementResponse;
import com.switchpay.gateway.entity.Merchant;
import com.switchpay.gateway.entity.Settlement;
import com.switchpay.gateway.entity.SettlementItem;
import com.switchpay.gateway.entity.SettlementStatus;
import com.switchpay.gateway.repository.MerchantRepository;
import com.switchpay.gateway.repository.SettlementItemRepository;
import com.switchpay.gateway.repository.SettlementRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * F4: approved payments for one merchant collect in a single open settlement,
 * and the run pays out their total to the merchant's payout account.
 */
@ExtendWith(MockitoExtension.class)
class SettlementServiceTest {

    @Mock
    private SettlementRepository settlementRepository;

    @Mock
    private SettlementItemRepository settlementItemRepository;

    @Mock
    private MerchantRepository merchantRepository;

    @Mock
    private AccountPort accountPort;

    @Mock
    private LedgerPort ledgerPort;

    @Mock
    private TransactionQueryPort transactionQueryPort;

    @Test
    void settlement_groupsPaymentsAndTotals() {
        Clock clock = Clock.fixed(Instant.parse("2026-12-06T18:00:00Z"), ZoneOffset.UTC);
        SettlementService service = new SettlementService(settlementRepository, settlementItemRepository,
                merchantRepository, accountPort, ledgerPort, transactionQueryPort, clock);

        Merchant merchant = new Merchant();
        merchant.setId(7L);
        merchant.setSettlementAccountNo("ACC-8001");
        when(merchantRepository.existsById(7L)).thenReturn(true);

        // first payment opens the merchant's settlement, the second finds the same one
        Settlement[] open = new Settlement[1];
        when(settlementRepository.findFirstByMerchantIdAndStatus(7L, SettlementStatus.PENDING))
                .thenAnswer(inv -> Optional.ofNullable(open[0]));
        when(settlementRepository.save(any(Settlement.class))).thenAnswer(inv -> {
            Settlement saved = inv.getArgument(0);
            saved.setId(1L);
            open[0] = saved;
            return saved;
        });

        service.queuePayment(7L, 101L, "ref-101", new BigDecimal("500.00"));
        service.queuePayment(7L, 102L, "ref-102", new BigDecimal("250.00"));

        ArgumentCaptor<SettlementItem> lines = ArgumentCaptor.forClass(SettlementItem.class);
        verify(settlementItemRepository, times(2)).save(lines.capture());
        verify(settlementRepository, times(1)).save(any(Settlement.class)); // one settlement, two lines
        assertThat(lines.getAllValues()).extracting(SettlementItem::getSettlementId).containsOnly(1L);

        // the admin run pays the total out
        when(settlementRepository.findByStatus(SettlementStatus.PENDING)).thenReturn(List.of(open[0]));
        when(settlementItemRepository.findBySettlementId(1L)).thenReturn(lines.getAllValues());
        when(merchantRepository.findById(7L)).thenReturn(Optional.of(merchant));
        when(accountPort.validate("ACC-8001")).thenReturn(true);
        when(transactionQueryPort.findByRef(anyString())).thenReturn(Optional.empty());

        List<SettlementResponse> paid = service.run();

        assertThat(paid).hasSize(1);
        assertThat(paid.get(0).totalAmount()).isEqualByComparingTo("750.00");
        assertThat(paid.get(0).status()).isEqualTo(SettlementStatus.COMPLETED);
        assertThat(paid.get(0).items()).extracting(SettlementResponse.Item::transactionRef)
                .containsExactly("ref-101", "ref-102");
        verify(accountPort).credit("ACC-8001", new BigDecimal("500.00"), "ref-101");
        verify(accountPort).credit("ACC-8001", new BigDecimal("250.00"), "ref-102");
        verify(ledgerPort, times(2)).post(any(PostingRequest.class));
    }
}
