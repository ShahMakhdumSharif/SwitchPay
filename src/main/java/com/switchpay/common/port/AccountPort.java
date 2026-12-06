package com.switchpay.common.port;

import java.math.BigDecimal;
import java.util.Optional;

public interface AccountPort {

    boolean validate(String accountNo);

    // user id of the customer who owns the account, empty for unknown or bank-internal accounts
    Optional<Long> ownerOf(String accountNo);

    BigDecimal balanceOf(String accountNo);

    void debit(String accountNo, BigDecimal amount, String txnRef);

    void credit(String accountNo, BigDecimal amount, String txnRef);
}
