package com.switchpay.gateway.service;

import com.switchpay.common.dto.PostingRequest;
import com.switchpay.common.enums.TransactionStatus;
import com.switchpay.common.port.AccountPort;
import com.switchpay.common.port.LedgerPort;
import com.switchpay.common.port.SettlementPort;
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
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * How settlement works:
 *  1. every APPROVED merchant payment is added to the merchant's open (PENDING) settlement
 *  2. a refund lowers that payment's line in the open settlement
 *     (if the payment was already paid out, the line becomes negative = money taken back)
 *  3. the ADMIN run pays every open settlement out:
 *     SYS-MERCHANT-PAYABLE -> merchant account, ledger entries, payments become SETTLED
 */
@Service
public class SettlementService implements SettlementPort {

    private static final String MERCHANT_PAYABLE_ACCOUNT = "SYS-MERCHANT-PAYABLE";

    private final SettlementRepository settlementRepository;
    private final SettlementItemRepository settlementItemRepository;
    private final MerchantRepository merchantRepository;
    private final AccountPort accountPort;
    private final LedgerPort ledgerPort;
    private final TransactionQueryPort transactionQueryPort;
    private final Clock clock;

    public SettlementService(SettlementRepository settlementRepository,
                             SettlementItemRepository settlementItemRepository,
                             MerchantRepository merchantRepository,
                             AccountPort accountPort,
                             LedgerPort ledgerPort,
                             TransactionQueryPort transactionQueryPort,
                             Clock clock) {
        this.settlementRepository = settlementRepository;
        this.settlementItemRepository = settlementItemRepository;
        this.merchantRepository = merchantRepository;
        this.accountPort = accountPort;
        this.ledgerPort = ledgerPort;
        this.transactionQueryPort = transactionQueryPort;
        this.clock = clock;
    }

    // step 1: called by SettlementQueueListener for every approved merchant payment
    @Transactional
    public void queuePayment(Long merchantId, Long transactionId, String transactionRef, BigDecimal amount) {
        if (!merchantRepository.existsById(merchantId)) {
            return; // unknown merchant, nothing to settle
        }
        Settlement open = openSettlementFor(merchantId);
        settlementItemRepository.save(new SettlementItem(open.getId(), transactionId, transactionRef, amount));
    }

    // step 2: called by Sakal's RefundProcessor through SettlementPort
    @Override
    @Transactional
    public void adjustForRefund(Long merchantId, String txnRef, BigDecimal amount) {
        List<SettlementItem> lines = settlementItemRepository.findByTransactionRef(txnRef);
        if (lines.isEmpty()) {
            return; // this payment was never queued for settlement
        }

        Settlement open = openSettlementFor(merchantId);

        // the payment's line in the open settlement, or a new line if it was already paid out
        SettlementItem line = null;
        for (SettlementItem item : lines) {
            if (item.getSettlementId().equals(open.getId())) {
                line = item;
            }
        }
        if (line == null) {
            line = new SettlementItem(open.getId(), lines.get(0).getTransactionId(), txnRef, BigDecimal.ZERO);
        }

        line.setAmount(line.getAmount().subtract(amount));

        if (line.getAmount().signum() == 0) {
            if (line.getId() != null) {
                settlementItemRepository.delete(line); // fully refunded before payout
            }
        } else {
            settlementItemRepository.save(line);
        }
    }

    // step 3: ADMIN settlement run
    @Transactional
    public List<SettlementResponse> run() {
        List<SettlementResponse> completed = new ArrayList<>();

        for (Settlement settlement : settlementRepository.findByStatus(SettlementStatus.PENDING)) {
            List<SettlementItem> items = settlementItemRepository.findBySettlementId(settlement.getId());
            Merchant merchant = merchantRepository.findById(settlement.getMerchantId()).orElse(null);

            if (items.isEmpty() || merchant == null || !accountExists(merchant.getSettlementAccountNo())) {
                continue; // nothing to pay, or nowhere to pay it; stays PENDING
            }

            BigDecimal total = BigDecimal.ZERO;
            for (SettlementItem item : items) {
                payOut(item, merchant.getSettlementAccountNo());
                total = total.add(item.getAmount());
            }

            settlement.setTotalAmount(total);
            settlement.setPeriodDate(LocalDate.now(clock));
            settlement.setStatus(SettlementStatus.COMPLETED);
            completed.add(toResponse(settlement, items));
        }
        return completed;
    }

    // SELLER sees their own merchant's settlements, ADMIN sees all
    @Transactional(readOnly = true)
    public List<SettlementResponse> list(Long currentUserId, boolean isAdmin) {
        List<Settlement> settlements;
        if (isAdmin) {
            settlements = settlementRepository.findAllByOrderByIdDesc();
        } else {
            Optional<Merchant> merchant = merchantRepository.findByUserId(currentUserId);
            if (merchant.isEmpty()) {
                return List.of();
            }
            settlements = settlementRepository.findByMerchantIdOrderByIdDesc(merchant.get().getId());
        }

        List<SettlementResponse> result = new ArrayList<>();
        for (Settlement settlement : settlements) {
            result.add(toResponse(settlement, settlementItemRepository.findBySettlementId(settlement.getId())));
        }
        return result;
    }

    // positive line: payable -> merchant; negative line (refund taken back): merchant -> payable
    private void payOut(SettlementItem item, String merchantAccountNo) {
        boolean payment = item.getAmount().signum() > 0;
        String from = payment ? MERCHANT_PAYABLE_ACCOUNT : merchantAccountNo;
        String to = payment ? merchantAccountNo : MERCHANT_PAYABLE_ACCOUNT;
        BigDecimal value = item.getAmount().abs();

        accountPort.debit(from, value, item.getTransactionRef());
        accountPort.credit(to, value, item.getTransactionRef());

        ledgerPort.post(PostingRequest.builder()
                .transactionId(item.getTransactionId())
                .transactionRef(item.getTransactionRef())
                .debit(from, value)
                .credit(to, value)
                .build());

        if (payment) {
            markSettled(item.getTransactionRef());
        }
    }

    // only APPROVED payments become SETTLED (a partly refunded one is still APPROVED)
    private void markSettled(String transactionRef) {
        transactionQueryPort.findByRef(transactionRef)
                .filter(txn -> txn.getStatus() == TransactionStatus.APPROVED)
                .ifPresent(txn -> transactionQueryPort.markStatus(transactionRef, TransactionStatus.SETTLED));
    }

    private Settlement openSettlementFor(Long merchantId) {
        return settlementRepository.findFirstByMerchantIdAndStatus(merchantId, SettlementStatus.PENDING)
                .orElseGet(() -> {
                    Settlement settlement = new Settlement();
                    settlement.setMerchantId(merchantId);
                    settlement.setPeriodDate(LocalDate.now(clock));
                    settlement.setTotalAmount(BigDecimal.ZERO);
                    settlement.setStatus(SettlementStatus.PENDING);
                    settlement.setCreatedAt(Instant.now(clock));
                    return settlementRepository.save(settlement);
                });
    }

    private boolean accountExists(String accountNo) {
        try {
            return accountPort.validate(accountNo);
        } catch (RuntimeException ex) {
            return false; // frozen or closed account
        }
    }

    private SettlementResponse toResponse(Settlement settlement, List<SettlementItem> items) {
        BigDecimal total = BigDecimal.ZERO;
        List<SettlementResponse.Item> lines = new ArrayList<>();
        for (SettlementItem item : items) {
            total = total.add(item.getAmount());
            lines.add(new SettlementResponse.Item(item.getTransactionRef(), item.getAmount()));
        }
        return new SettlementResponse(
                settlement.getId(),
                settlement.getMerchantId(),
                settlement.getPeriodDate(),
                total,
                settlement.getStatus(),
                lines
        );
    }
}
