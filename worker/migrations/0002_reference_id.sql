-- Store the participant-supplied reference ID on the short-lived member session and resulting invoice.
-- The reference ID is captured for display and audit; eligibility validation remains based on the active WhatsApp allow-list.
ALTER TABLE claim_sessions ADD COLUMN reference_id TEXT;
ALTER TABLE payments ADD COLUMN reference_id TEXT;
