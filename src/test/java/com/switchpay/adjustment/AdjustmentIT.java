package com.switchpay.adjustment;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.switchpay.adjustment.dto.RefundRequest;
import com.switchpay.adjustment.dto.ReversalRequest;
import com.switchpay.banking.entity.Account;
import com.switchpay.banking.enums.AccountStatus;
import com.switchpay.banking.enums.AccountType;
import com.switchpay.banking.repository.AccountRepository;
import com.switchpay.common.enums.AdjustmentType;
import com.switchpay.common.enums.EntryType;
import com.switchpay.common.enums.TransactionStatus;
import com.switchpay.common.enums.TransactionType;
import com.switchpay.ledger.entity.LedgerEntry;
import com.switchpay.ledger.repository.LedgerEntryRepository;
import com.switchpay.security.TestAuth;
import com.switchpay.switching.entity.Transaction;
import com.switchpay.switching.repository.TransactionRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class AdjustmentIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TestAuth testAuth;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private LedgerEntryRepository ledgerEntryRepository;

    @Test
    @DisplayName("IT4 / E5: ADMIN refund returns 201, creates reversing ledger entries; over-refund returns 422")
    void adminRefund_returns201_createsReversingLedgerEntries_andOverRefundReturns422() throws Exception {
        String buyerAccNo = "ACC-IT4-B" + UUID.randomUUID().toString().substring(0, 6);
        Account buyerAccount = accountRepository.save(new Account(
                buyerAccNo, 101L, AccountType.SAVINGS, new BigDecimal("5000.00"), AccountStatus.ACTIVE, "BDT"
        ));

        // Create initial merchant payment transaction
        String txnRef = "TXN-IT4-MP-" + UUID.randomUUID().toString().substring(0, 6);
        Transaction txn = new Transaction();
        txn.setReference(txnRef);
        txn.setIdempotencyKey("IDEMP-" + txnRef);
        txn.setType(TransactionType.MERCHANT_PAYMENT);
        txn.setStatus(TransactionStatus.APPROVED);
        txn.setAmount(new BigDecimal("2000.00"));
        txn.setCurrency("BDT");
        txn.setSourceAccountId(buyerAccount.getId());
        txn.setSourceAccountNo(buyerAccount.getAccountNo());
        txn.setDestinationAccountNo("SYS-MERCHANT-PAYABLE");
        txn.setMerchantId(1L);
        txn.setCreatedAt(Instant.now());
        txn.setUpdatedAt(Instant.now());
        txn = transactionRepository.save(txn);

        // 1. First partial refund of 800.00 as ADMIN -> returns 201 Created
        RefundRequest partialRefund = new RefundRequest(txnRef, new BigDecimal("800.00"), "Partial return item");

        mockMvc.perform(post("/api/adjustments/refunds")
                        .with(testAuth.asAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(partialRefund)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.type").value(AdjustmentType.REFUND.name()))
                .andExpect(jsonPath("$.amount").value(800.00))
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Verify reversing ledger entries created (debit SYS-MERCHANT-PAYABLE, credit customer)
        List<LedgerEntry> entries = ledgerEntryRepository.findByTransactionId(txn.getId());
        assertThat(entries).isNotEmpty();
        boolean hasCustomerCredit = entries.stream()
                .anyMatch(e -> e.getAccountId().equals(buyerAccount.getId()) && e.getEntryType() == EntryType.CREDIT && e.getAmount().compareTo(new BigDecimal("800.00")) == 0);
        assertThat(hasCustomerCredit).isTrue();

        // Verify buyer balance increased by 800.00 (from 5000.00 to 5800.00)
        Account updatedBuyer = accountRepository.findByAccountNo(buyerAccNo).orElseThrow();
        assertThat(updatedBuyer.getBalance()).isEqualByComparingTo("5800.00");

        // 2. Over-refund attempt: refund 1500.00 when remaining is only 1200.00 -> returns 422
        RefundRequest overRefund = new RefundRequest(txnRef, new BigDecimal("1500.00"), "Excess refund");

        mockMvc.perform(post("/api/adjustments/refunds")
                        .with(testAuth.asAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(overRefund)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422));
    }

    @Test
    @DisplayName("IT4 / E6: ADMIN reversal returns 201, restores balance; second reversal returns 409")
    void adminReversal_returns201_restoresBalance_andSecondReversalReturns409() throws Exception {
        String customerAccNo = "ACC-IT4-C" + UUID.randomUUID().toString().substring(0, 6);
        Account customerAccount = accountRepository.save(new Account(
                customerAccNo, 102L, AccountType.SAVINGS, new BigDecimal("3000.00"), AccountStatus.ACTIVE, "BDT"
        ));

        // Create approved ATM withdrawal transaction
        String txnRef = "TXN-IT4-CW-" + UUID.randomUUID().toString().substring(0, 6);
        Transaction txn = new Transaction();
        txn.setReference(txnRef);
        txn.setIdempotencyKey("IDEMP-" + txnRef);
        txn.setType(TransactionType.CASH_WITHDRAWAL);
        txn.setStatus(TransactionStatus.APPROVED);
        txn.setAmount(new BigDecimal("1000.00"));
        txn.setCurrency("BDT");
        txn.setSourceAccountId(customerAccount.getId());
        txn.setSourceAccountNo(customerAccount.getAccountNo());
        txn.setCreatedAt(Instant.now());
        txn.setUpdatedAt(Instant.now());
        txn = transactionRepository.save(txn);

        // Pre-create original ledger entries to be reversed
        LedgerEntry originalDebit = ledgerEntryRepository.save(LedgerEntry.builder()
                .transactionId(txn.getId())
                .accountId(customerAccount.getId())
                .entryType(EntryType.DEBIT)
                .amount(new BigDecimal("1000.00"))
                .build());

        Account cashAccount = accountRepository.findByAccountNo("SYS-CASH")
                .orElseGet(() -> accountRepository.save(new Account("SYS-CASH", null, AccountType.CURRENT, new BigDecimal("100000.00"), AccountStatus.ACTIVE, "BDT")));

        ledgerEntryRepository.save(LedgerEntry.builder()
                .transactionId(txn.getId())
                .accountId(cashAccount.getId())
                .entryType(EntryType.CREDIT)
                .amount(new BigDecimal("1000.00"))
                .build());

        // 1. First reversal as ADMIN -> returns 201 Created
        ReversalRequest firstReversal = new ReversalRequest(txnRef, "ATM dispenser malfunction");

        mockMvc.perform(post("/api/adjustments/reversals")
                        .with(testAuth.asAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(firstReversal)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value(AdjustmentType.REVERSAL.name()))
                .andExpect(jsonPath("$.amount").value(1000.00))
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Verify transaction status marked as REVERSED
        Transaction updatedTxn = transactionRepository.findByReference(txnRef).orElseThrow();
        assertThat(updatedTxn.getStatus()).isEqualTo(TransactionStatus.REVERSED);

        // Verify customer account balance restored (+1000.00 from 3000.00 to 4000.00)
        Account updatedCustomer = accountRepository.findByAccountNo(customerAccNo).orElseThrow();
        assertThat(updatedCustomer.getBalance()).isEqualByComparingTo("4000.00");

        // 2. Second reversal attempt -> returns 409 Conflict
        ReversalRequest duplicateReversal = new ReversalRequest(txnRef, "Duplicate reversal request");

        mockMvc.perform(post("/api/adjustments/reversals")
                        .with(testAuth.asAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicateReversal)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }
}
