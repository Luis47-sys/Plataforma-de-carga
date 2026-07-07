-- ============================================================
--  CargaYa — Migración 002: Tabla de usuarios
--  Sprint: 2
-- ============================================================

-- Tabla principal de autenticación
CREATE TABLE IF NOT EXISTS users (
  id              UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  email           VARCHAR(255)  NOT NULL,
  password_hash   VARCHAR(255)  NOT NULL,
  role            VARCHAR(20)   NOT NULL CHECK (role IN ('empresa', 'transportista', 'admin')),
  is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
  email_verified  BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Índice único en email (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email
  ON users (LOWER(email));

-- Índice en role para filtros frecuentes
CREATE INDEX IF NOT EXISTS idx_users_role
  ON users (role);

-- Trigger: actualiza updated_at automáticamente
CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DO $$
BEGIN
  RAISE NOTICE '✅ Tabla users creada correctamente';
END $$;
