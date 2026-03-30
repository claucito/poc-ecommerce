-- Ampliar scope a: cart, product (legacy), products (lista), categories (lista)
-- Recrear tabla coupons para permitir nuevos valores de scope
CREATE TABLE IF NOT EXISTS coupons_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK (type IN ('fixed', 'percentage')),
    value REAL NOT NULL,
    scope TEXT NOT NULL CHECK (scope IN ('cart', 'product', 'products', 'categories')),
    product_id INTEGER REFERENCES products(id),
    active INTEGER NOT NULL DEFAULT 1,
    max_uses INTEGER NOT NULL DEFAULT 0,
    usage_count INTEGER NOT NULL DEFAULT 0,
    valid_from DATETIME NOT NULL,
    valid_until DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO coupons_new (id, code, type, value, scope, product_id, active, max_uses, usage_count, valid_from, valid_until, created_at, updated_at)
SELECT id, code, type, value, scope, product_id, active, max_uses, usage_count, valid_from, valid_until, created_at, updated_at FROM coupons;
DROP TABLE coupons;
ALTER TABLE coupons_new RENAME TO coupons;
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
CREATE INDEX IF NOT EXISTS idx_coupons_active ON coupons(active);

-- Lista de productos por cupón (scope=products)
CREATE TABLE IF NOT EXISTS coupon_products (
    coupon_id INTEGER NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id),
    PRIMARY KEY (coupon_id, product_id)
);
-- Lista de categorías por cupón (scope=categories)
CREATE TABLE IF NOT EXISTS coupon_categories (
    coupon_id INTEGER NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    PRIMARY KEY (coupon_id, category_id)
);
