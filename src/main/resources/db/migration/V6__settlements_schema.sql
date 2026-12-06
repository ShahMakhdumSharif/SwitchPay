-- F4 settlements (owner: Ruhan)
-- A merchant has one open (PENDING) settlement that collects its approved payments.
-- The ADMIN settlement run pays it out and marks it COMPLETED.

CREATE TABLE settlements (
    id BIGSERIAL PRIMARY KEY,
    merchant_id BIGINT NOT NULL REFERENCES merchants(id),
    period_date DATE NOT NULL,
    total_amount NUMERIC(19, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'COMPLETED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- M:M between settlements and transactions.
-- amount is negative when a refund takes money back after the payment was settled.
CREATE TABLE settlement_items (
    id BIGSERIAL PRIMARY KEY,
    settlement_id BIGINT NOT NULL REFERENCES settlements(id) ON DELETE CASCADE,
    transaction_id BIGINT NOT NULL REFERENCES transactions(id),
    transaction_ref VARCHAR(64) NOT NULL,
    amount NUMERIC(19, 2) NOT NULL,
    UNIQUE (settlement_id, transaction_id)
);

CREATE INDEX idx_settlements_merchant_id ON settlements(merchant_id);
CREATE INDEX idx_settlements_status ON settlements(status);
CREATE INDEX idx_settlement_items_transaction_id ON settlement_items(transaction_id);
