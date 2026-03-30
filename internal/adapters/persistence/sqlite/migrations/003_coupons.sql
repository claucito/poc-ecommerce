-- Coupons: cupones de descuento (fijo o porcentaje, sobre carrito o producto)
CREATE TABLE IF NOT EXISTS coupons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK (type IN ('fixed', 'percentage')),
    value REAL NOT NULL,
    scope TEXT NOT NULL CHECK (scope IN ('cart', 'product')),
    product_id INTEGER REFERENCES products(id),
    active INTEGER NOT NULL DEFAULT 1,
    valid_from DATETIME NOT NULL,
    valid_until DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
CREATE INDEX IF NOT EXISTS idx_coupons_active ON coupons(active);

-- Descuento aplicado por orden (evita ALTER TABLE orders, migraciones idempotentes)
CREATE TABLE IF NOT EXISTS order_discounts (
    order_id INTEGER PRIMARY KEY REFERENCES orders(id) ON DELETE CASCADE,
    discount_total REAL NOT NULL DEFAULT 0,
    coupon_code TEXT
);
