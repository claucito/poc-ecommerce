-- Tabla de configuración (editor de diseño, etc.)
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
);

-- Valores por defecto para el editor de diseño (opcional; el backend usa default si no existe)
INSERT OR IGNORE INTO settings (key, value) VALUES ('home_design', '');
