package com.switchpay.gateway.handler;

import com.switchpay.common.dto.HandlerResult;
import com.switchpay.common.dto.TransactionRequest;
import com.switchpay.common.enums.TransactionType;
import com.switchpay.common.port.AccountPort;
import com.switchpay.common.port.TransactionHandler;
import com.switchpay.gateway.entity.CheckoutSession;
import com.switchpay.gateway.entity.CheckoutSessionState;
import com.switchpay.gateway.entity.Merchant;
import com.switchpay.gateway.entity.MerchantStatus;
import com.switchpay.gateway.repository.CheckoutSessionRepository;
import com.switchpay.gateway.repository.MerchantRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import org.springframework.stereotype.Component;

/**
 * Strategy for MERCHANT_PAYMENT, picked by the switch's TransactionRouter.
 *
 * A payment from the web checkout (it carries the session token) is checked first:
 * merchant ACTIVE, session CREATED and not expired, amount equals the session amount.
 * Then the customer is debited, SYS-MERCHANT-PAYABLE is credited
 * and the session moves to PAID through its State object.
 */
@Component
public class PaymentTransactionHandler implements TransactionHandler {

    private static final String MERCHANT_PAYABLE_ACCOUNT = "SYS-MERCHANT-PAYABLE";

    private final AccountPort accountPort;
    private final CheckoutSessionRepository checkoutSessionRepository;
    private final MerchantRepository merchantRepository;
    private final Clock clock;

    public PaymentTransactionHandler(AccountPort accountPort,
                                     CheckoutSessionRepository checkoutSessionRepository,
                                     MerchantRepository merchantRepository,
                                     Clock clock) {
        this.accountPort = accountPort;
        this.checkoutSessionRepository = checkoutSessionRepository;
        this.merchantRepository = merchantRepository;
        this.clock = clock;
    }

    @Override
    public boolean supports(TransactionType type) {
        return type == TransactionType.MERCHANT_PAYMENT;
    }

    @Override
    public HandlerResult handle(TransactionRequest request) {
        return handle(request, null);
    }

    @Override
    public HandlerResult handle(TransactionRequest request, String transactionRef) {
        BigDecimal amount = request.getAmount();
        if (amount == null || amount.signum() <= 0) {
            return HandlerResult.declined("Payment amount must be greater than zero");
        }

        // payments from the web checkout page carry the session token
        CheckoutSession session = null;
        if (request.getCheckoutSessionToken() != null) {
            session = checkoutSessionRepository.findByToken(request.getCheckoutSessionToken()).orElse(null);
            if (session == null) {
                return HandlerResult.declined("Checkout session not found");
            }
            String problem = checkSession(session, amount);
            if (problem != null) {
                return HandlerResult.declined(problem);
            }
        }

        String destination = request.getDestinationAccountNo() != null
                ? request.getDestinationAccountNo()
                : MERCHANT_PAYABLE_ACCOUNT;

        accountPort.debit(request.getSourceAccountNo(), amount, transactionRef);
        accountPort.credit(destination, amount, transactionRef);

        if (session != null) {
            session.pay(transactionRef);
        }
        return HandlerResult.approved();
    }

    // returns the decline reason, or null when the session can be paid
    private String checkSession(CheckoutSession session, BigDecimal amount) {
        Merchant merchant = merchantRepository.findById(session.getMerchantId()).orElse(null);
        if (merchant == null || merchant.getStatus() != MerchantStatus.ACTIVE) {
            return "Merchant is not active";
        }

        if (session.isExpiredAt(Instant.now(clock))) {
            session.expire();
            return "Checkout session has expired";
        }

        if (session.getStatus() != CheckoutSessionState.CREATED) {
            return "Checkout session is already " + session.getStatus();
        }

        if (amount.compareTo(session.getAmount()) != 0) {
            return "Amount does not match the checkout session";
        }
        return null;
    }
}
