-- ============================================================
--  CargaYa — Migración 003: Perfiles de usuario
--  Sprint: 2
-- ============================================================

-- ─── Perfil de Empresa ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS empresa_profiles (
  id            UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID          NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  razon_social  VARCHAR(255)  NOT NULL,
  ruc           VARCHAR(11)   NOT NULL,
  telefono      VARCHAR(20),
  ciudad        VARCHAR(100),
  descripcion   TEXT,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_empresa_ruc
  ON empresa_profiles (ruc);

CREATE TRIGGER empresa_profiles_updated_at
  BEFORE UPDATE ON empresa_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ─── Perfil de Transportista ──────────────────────────────────
CREATE TABLE IF NOT EXISTS transportista_profiles (
  id              UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         UUID          NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nombre_completo VARCHAR(255)  NOT NULL,
  dni             VARCHAR(8)    NOT NULL,
  telefono        VARCHAR(20),
  ciudad          VARCHAR(100),
  licencia        VARCHAR(20),
  created_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_transportista_dni
  ON transportista_profiles (dni);

CREATE TRIGGER transportista_profiles_updated_at
  BEFORE UPDATE ON transportista_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DO $$
BEGIN
  RAISE NOTICE '✅ Tablas empresa_profiles y transportista_profiles creadas';
END $$;
