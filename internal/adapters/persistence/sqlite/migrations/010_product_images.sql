-- Múltiples imágenes por producto (JSON array de URLs). La primera coincide con image_url en listados.
ALTER TABLE products ADD COLUMN images TEXT NOT NULL DEFAULT '[]';
