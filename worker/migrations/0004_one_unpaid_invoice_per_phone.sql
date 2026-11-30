-- Prevent duplicate unpaid invoices per participant while allowing a new invoice after rejection.
-- Unpaid invoice requests are idempotent: the existing unpaid invoice is resumed.
CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_one_unpaid_per_phone
ON payments(phone) WHERE status = 'unpaid';
