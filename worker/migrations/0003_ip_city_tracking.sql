-- Capture visitor IP and approximate location from Cloudflare request metadata at WhatsApp validation.
-- The same snapshot is copied to each generated invoice for admin review.
ALTER TABLE claim_sessions ADD COLUMN ip_address TEXT;
ALTER TABLE claim_sessions ADD COLUMN city_name TEXT;
ALTER TABLE claim_sessions ADD COLUMN region_name TEXT;
ALTER TABLE claim_sessions ADD COLUMN country_code TEXT;
ALTER TABLE payments ADD COLUMN ip_address TEXT;
ALTER TABLE payments ADD COLUMN city_name TEXT;
ALTER TABLE payments ADD COLUMN region_name TEXT;
ALTER TABLE payments ADD COLUMN country_code TEXT;
