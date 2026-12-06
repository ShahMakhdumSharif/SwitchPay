package com.switchpay.gateway.listener;

import com.switchpay.common.enums.TransactionStatus;
import com.switchpay.common.enums.TransactionType;
import com.switchpay.common.event.TransactionCompletedEvent;
import com.switchpay.gateway.service.SettlementService;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * Observer: the switch publishes TransactionCompletedEvent inside its DB transaction.
 * Every approved merchant payment goes into the merchant's open settlement.
 */
@Component
public class SettlementQueueListener {

    private final SettlementService settlementService;

    public SettlementQueueListener(SettlementService settlementService) {
        this.settlementService = settlementService;
    }

    @EventListener
    public void onTransactionCompleted(TransactionCompletedEvent event) {
        boolean approvedPayment = event.getType() == TransactionType.MERCHANT_PAYMENT
                && event.getStatus() == TransactionStatus.APPROVED
                && event.getMerchantId() != null;

        if (approvedPayment) {
            settlementService.queuePayment(
                    event.getMerchantId(),
                    event.getTransactionId(),
                    event.getTransactionRef(),
                    event.getAmount()
            );
        }
    }
}
