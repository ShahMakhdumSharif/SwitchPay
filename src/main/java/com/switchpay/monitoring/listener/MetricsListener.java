package com.switchpay.monitoring.listener;

import com.switchpay.common.dto.TransactionFilter;
import com.switchpay.common.enums.TransactionStatus;
import com.switchpay.common.event.TransactionCompletedEvent;
import com.switchpay.common.port.TransactionQueryPort;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import java.time.Duration;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Observer pattern: the switch publishes TransactionCompletedEvent and this
 * listener turns it into Micrometer metrics.
 *
 *  switchpay.transactions          counter, tagged channel / type / status
 *  switchpay.switch.latency        timer, from transaction created to finished
 *  switchpay.transactions.pending  gauge, how many transactions are PENDING right now
 */
@Component
public class MetricsListener {

    private static final int PENDING_PAGE_SIZE = 10_000;

    private final MeterRegistry meterRegistry;
    private final TransactionQueryPort transactionQueryPort;

    public MetricsListener(MeterRegistry meterRegistry, TransactionQueryPort transactionQueryPort) {
        this.meterRegistry = meterRegistry;
        this.transactionQueryPort = transactionQueryPort;

        Gauge.builder("switchpay.transactions.pending", this, MetricsListener::pendingCount)
                .description("Transactions still in PENDING")
                .register(meterRegistry);
    }

    @EventListener
    public void onTransactionCompleted(TransactionCompletedEvent event) {
        Counter.builder("switchpay.transactions")
                .description("Transactions finished by the switch")
                .tag("channel", valueOrUnknown(event.getChannelCode()))
                .tag("type", event.getType() != null ? event.getType().name() : "UNKNOWN")
                .tag("status", event.getStatus() != null ? event.getStatus().name() : "UNKNOWN")
                .register(meterRegistry)
                .increment();

        // latency = time between the transaction row being created and the switch finishing it
        transactionQueryPort.findByRef(event.getTransactionRef()).ifPresent(txn -> {
            if (txn.getCreatedAt() != null && event.getOccurredAt() != null) {
                Timer.builder("switchpay.switch.latency")
                        .description("Time the switch took to finish a transaction")
                        .register(meterRegistry)
                        .record(Duration.between(txn.getCreatedAt(), event.getOccurredAt()));
            }
        });
    }

    double pendingCount() {
        TransactionFilter filter = new TransactionFilter();
        filter.setStatus(TransactionStatus.PENDING);
        filter.setSize(PENDING_PAGE_SIZE);
        return transactionQueryPort.search(filter).size();
    }

    private String valueOrUnknown(String value) {
        return value != null ? value : "UNKNOWN";
    }
}
