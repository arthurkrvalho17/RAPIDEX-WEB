ALTER TABLE pagamento
    ADD COLUMN IF NOT EXISTS abacatepay_id VARCHAR(100),
    ADD COLUMN IF NOT EXISTS pix_code      TEXT,
    ADD COLUMN IF NOT EXISTS pix_qr_base64 TEXT,
    ADD COLUMN IF NOT EXISTS expires_at    TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_pagamento_abacatepay_id ON pagamento (abacatepay_id) WHERE abacatepay_id IS NOT NULL;
