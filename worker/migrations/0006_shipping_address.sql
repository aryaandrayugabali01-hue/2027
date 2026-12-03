-- Store the current member delivery address and a snapshot on each invoice.
ALTER TABLE member_accounts ADD COLUMN shipping_address TEXT;
ALTER TABLE payments ADD COLUMN shipping_address TEXT;
