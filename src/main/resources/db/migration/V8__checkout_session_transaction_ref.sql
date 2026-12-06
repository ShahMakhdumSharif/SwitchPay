-- C6: a PAID checkout session remembers the transaction that paid it (owner: Ruhan)
-- the seller needs this reference to issue a refund

ALTER TABLE checkout_sessions ADD COLUMN transaction_ref VARCHAR(64);
