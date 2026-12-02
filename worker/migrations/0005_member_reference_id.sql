-- Persist the participant Reference ID with the member account when its password is created.
-- Existing accounts remain valid; their Reference ID can be safely backfilled after a successful password verification.
ALTER TABLE member_accounts ADD COLUMN reference_id TEXT;
