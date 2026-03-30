-- Límite de usos: max_uses = 0 significa ilimitado
ALTER TABLE coupons ADD COLUMN max_uses INTEGER NOT NULL DEFAULT 0;
ALTER TABLE coupons ADD COLUMN usage_count INTEGER NOT NULL DEFAULT 0;
