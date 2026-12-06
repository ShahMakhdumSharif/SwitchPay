package com.switchpay.monitoring.service;

import com.switchpay.common.dto.AuditLogResponse;
import com.switchpay.common.dto.TransactionFilter;
import com.switchpay.common.dto.TransactionResponse;
import com.switchpay.common.enums.TransactionStatus;
import com.switchpay.common.port.AuditPort;
import com.switchpay.common.port.TransactionQueryPort;
import com.switchpay.monitoring.dto.OpsSummaryResponse;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

/**
 * Operational monitoring (F9). Reads transactions only through TransactionQueryPort,
 * never through the switch's repository. Audit logs come through AuditPort.
 */
@Service
public class OpsService {

    public static final int DEFAULT_STUCK_MINUTES = 15;

    // big page so the summary can count everything in one query
    private static final int COUNT_PAGE_SIZE = 10_000;

    private final TransactionQueryPort transactionQueryPort;
    private final AuditPort auditPort;
    private final Clock clock;

    public OpsService(TransactionQueryPort transactionQueryPort, AuditPort auditPort, Clock clock) {
        this.transactionQueryPort = transactionQueryPort;
        this.auditPort = auditPort;
        this.clock = clock;
    }

    // filter by status / channel / date, newest first
    public List<TransactionResponse> transactions(TransactionStatus status, String channel,
                                                  Instant from, Instant to, int page, int size) {
        TransactionFilter filter = new TransactionFilter();
        filter.setStatus(status);
        filter.setChannelCode(channel);
        filter.setFromDate(from);
        filter.setToDate(to);
        filter.setPage(page);
        filter.setSize(size);
        return transactionQueryPort.search(filter);
    }

    public List<TransactionResponse> failed(int page, int size) {
        return transactions(TransactionStatus.FAILED, null, null, null, page, size);
    }

    // PENDING for longer than N minutes means the switch never finished it
    public List<TransactionResponse> stuck(int olderThanMinutes) {
        Instant cutoff = Instant.now(clock).minus(Duration.ofMinutes(olderThanMinutes));
        return transactions(TransactionStatus.PENDING, null, null, cutoff, 0, COUNT_PAGE_SIZE);
    }

    public OpsSummaryResponse summary() {
        Map<String, Long> countByStatus = new LinkedHashMap<>();
        long total = 0;

        for (TransactionStatus status : TransactionStatus.values()) {
            long count = transactions(status, null, null, null, 0, COUNT_PAGE_SIZE).size();
            countByStatus.put(status.name(), count);
            total += count;
        }

        long stuckPending = stuck(DEFAULT_STUCK_MINUTES).size();
        return new OpsSummaryResponse(total, countByStatus, stuckPending);
    }

    public List<AuditLogResponse> auditLogs(int page, int size) {
        return auditPort.recent(page, size);
    }
}
