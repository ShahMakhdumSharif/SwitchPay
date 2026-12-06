package com.switchpay.channel.adapter;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import com.switchpay.channel.dto.ChannelTransactionRequest;
import com.switchpay.channel.entity.Channel;
import com.switchpay.channel.entity.ChannelStatus;
import com.switchpay.channel.repository.ChannelRepository;
import com.switchpay.common.dto.TransactionRequest;
import com.switchpay.common.enums.ChannelType;
import com.switchpay.common.enums.TransactionType;
import com.switchpay.common.exception.UnprocessableException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * F1 Multi-Channel Access: each adapter turns its channel's own request into
 * the switch's canonical TransactionRequest, and the factory only hands out
 * adapters for channels it knows.
 */
@ExtendWith(MockitoExtension.class)
class ChannelAdapterTest {

    @Mock
    private ChannelRepository channelRepository;

    private static Channel channel(Long id, String code, ChannelType type) {
        Channel channel = new Channel();
        channel.setId(id);
        channel.setCode(code);
        channel.setType(type);
        channel.setStatus(ChannelStatus.ACTIVE);
        return channel;
    }

    @Test
    void atmAdapter_mapsWithdrawalToCanonicalRequest() {
        Channel atm = channel(1L, "ATM-DHK-01", ChannelType.ATM);
        ChannelTransactionRequest body = new ChannelTransactionRequest(
                "ATM-DHK-01", TransactionType.CASH_WITHDRAWAL, "ACC-1001", null,
                new BigDecimal("1500.00"), "idem-atm-1");

        TransactionRequest request = new AtmChannelAdapter().toCanonical(body, atm, 42L);

        assertThat(request.getType()).isEqualTo(TransactionType.CASH_WITHDRAWAL);
        assertThat(request.getChannelCode()).isEqualTo("ATM-DHK-01");
        assertThat(request.getChannelId()).isEqualTo(1L);
        assertThat(request.getSourceAccountNo()).isEqualTo("ACC-1001");
        assertThat(request.getDestinationAccountNo()).isNull(); // the cash leaves the machine
        assertThat(request.getAmount()).isEqualByComparingTo("1500.00");
        assertThat(request.getIdempotencyKey()).isEqualTo("idem-atm-1");
        assertThat(request.getActorUserId()).isEqualTo(42L);
    }

    @Test
    void mobileAdapter_mapsTransferToCanonicalRequest() {
        Channel mobile = channel(2L, "MOBILE", ChannelType.MOBILE);
        ChannelTransactionRequest body = new ChannelTransactionRequest(
                "MOBILE", TransactionType.TRANSFER, "ACC-2001", "ACC-2002",
                new BigDecimal("500.00"), "idem-mob-1");

        TransactionRequest request = new MobileChannelAdapter().toCanonical(body, mobile, 7L);

        assertThat(request.getType()).isEqualTo(TransactionType.TRANSFER);
        assertThat(request.getChannelCode()).isEqualTo("MOBILE");
        assertThat(request.getChannelId()).isEqualTo(2L);
        assertThat(request.getSourceAccountNo()).isEqualTo("ACC-2001");
        assertThat(request.getDestinationAccountNo()).isEqualTo("ACC-2002");
        assertThat(request.getAmount()).isEqualByComparingTo("500.00");
        assertThat(request.getIdempotencyKey()).isEqualTo("idem-mob-1");
        assertThat(request.getActorUserId()).isEqualTo(7L);
    }

    @Test
    void adapterFactory_unknownChannel_throws() {
        when(channelRepository.findByCode("NOPE")).thenReturn(Optional.empty());
        ChannelAdapterFactory factory = new ChannelAdapterFactory(channelRepository,
                List.of(new AtmChannelAdapter(), new MobileChannelAdapter(), new WebChannelAdapter()));

        assertThatThrownBy(() -> factory.getAdapter("NOPE"))
                .isInstanceOf(UnprocessableException.class)
                .hasMessageContaining("Unknown channel: NOPE");
    }
}
