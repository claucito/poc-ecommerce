-- Descuento por producto: tipo (fixed | percentage) y valor
ALTER TABLE products ADD COLUMN discount_type TEXT NOT NULL DEFAULT '';
ALTER TABLE products ADD COLUMN discount_value REAL NOT NULL DEFAULT 0;
