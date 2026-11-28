package com.switchpay.gateway.entity;

public enum SettlementStatus {
    // still collecting payments, not paid to the merchant yet
    PENDING,
    // paid out by the settlement run
    COMPLETED
}
