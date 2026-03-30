-- Cupón acumulable: si puede combinarse con otro cupón
ALTER TABLE coupons ADD COLUMN stackable INTEGER NOT NULL DEFAULT 0;
