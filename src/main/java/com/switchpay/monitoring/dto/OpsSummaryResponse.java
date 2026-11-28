package com.switchpay.monitoring.dto;

import java.util.Map;

// summary cards on the ops dashboard: how many transactions are in each status
public record OpsSummaryResponse(
        long totalTransactions,
        Map<String, Long> countByStatus,
        long stuckPending
) {
}
