package com.switchpay.monitoring.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.switchpay.common.dto.TransactionFilter;
import com.switchpay.common.dto.TransactionResponse;
import com.switchpay.common.enums.TransactionStatus;
import com.switchpay.common.port.AuditPort;
import com.switchpay.common.port.TransactionQueryPort;
import com.switchpay.monitoring.dto.OpsSummaryResponse;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** F9: the ops summary counts transactions per status and flags PENDING ones older than 15 minutes. */
@ExtendWith(MockitoExtension.class)
class OpsServiceTest {

    @Mock
    private TransactionQueryPort transactionQueryPort;

    @Mock
    private AuditPort auditPort;

    private static List<TransactionResponse> rows(int n) {
        List<TransactionResponse> list = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            list.add(new TransactionResponse());
        }
        return list;
    }

    @Test
    void monitoring_summary_countsByStatus() {
        // 3 approved, 1 declined, 2 pending of which 1 is older than the stuck cutoff
        when(transactionQueryPort.search(any(TransactionFilter.class))).thenAnswer(inv -> {
            TransactionFilter filter = inv.getArgument(0);
            if (filter.getStatus() == TransactionStatus.APPROVED) {
                return rows(3);
            }
            if (filter.getStatus() == TransactionStatus.DECLINED) {
                return rows(1);
            }
            if (filter.getStatus() == TransactionStatus.PENDING) {
                return filter.getToDate() == null ? rows(2) : rows(1);
            }
            return rows(0);
        });
        OpsService service = new OpsService(transactionQueryPort, auditPort,
                Clock.fixed(Instant.parse("2026-12-06T10:00:00Z"), ZoneOffset.UTC));

        OpsSummaryResponse summary = service.summary();

        assertThat(summary.totalTransactions()).isEqualTo(6);
        assertThat(summary.countByStatus())
                .containsEntry("APPROVED", 3L)
                .containsEntry("DECLINED", 1L)
                .containsEntry("PENDING", 2L)
                .containsEntry("FAILED", 0L)
                .containsKeys("SETTLED", "REFUNDED", "REVERSED");
        assertThat(summary.stuckPending()).isEqualTo(1);
    }
}
