-- Monto mínimo de compra para aplicar el cupón (0 = no exige)
ALTER TABLE coupons ADD COLUMN min_order_amount REAL NOT NULL DEFAULT 0;
-- Tope máximo de descuento en pesos (0 = sin tope)
ALTER TABLE coupons ADD COLUMN max_discount_amount REAL NOT NULL DEFAULT 0;
