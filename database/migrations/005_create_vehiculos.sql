-- ============================================================
-- CargaYa — Migración 005: Tabla de Vehículos
-- Sprint 5: Módulo Transportista
-- ============================================================

-- ─── ENUM tipo de vehículo ────────────────────────────────────
CREATE TYPE vehiculo_tipo AS ENUM (
  'camion',
  'camioneta',
  'trailer',
  'furgon',
  'moto',
  'otro'
);

-- ─── Tabla vehículos ──────────────────────────────────────────
-- Un transportista puede tener varios vehículos registrados.
-- El vehículo activo se identifica por is_principal = TRUE.
CREATE TABLE IF NOT EXISTS vehiculos (
  id               UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
  transportista_id UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Datos del vehículo
  placa            VARCHAR(10)    NOT NULL,
  marca            VARCHAR(50)    NOT NULL,
  modelo           VARCHAR(80)    NOT NULL,
  anio             SMALLINT       NOT NULL CHECK (anio BETWEEN 1990 AND 2030),
  color            VARCHAR(40),
  tipo             vehiculo_tipo  NOT NULL DEFAULT 'camion',
  capacidad_kg     NUMERIC(10,2)  NOT NULL CHECK (capacidad_kg > 0),
  is_principal     BOOLEAN        NOT NULL DEFAULT TRUE,

  created_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ─── Índices ─────────────────────────────────────────────────
CREATE UNIQUE INDEX IF NOT EXISTS idx_vehiculos_placa
  ON vehiculos (placa);

CREATE INDEX IF NOT EXISTS idx_vehiculos_transportista
  ON vehiculos (transportista_id);

-- ─── Trigger updated_at ───────────────────────────────────────
CREATE TRIGGER vehiculos_updated_at
  BEFORE UPDATE ON vehiculos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE  vehiculos                    IS 'Vehículos registrados por transportistas';
COMMENT ON COLUMN vehiculos.capacidad_kg       IS 'Capacidad máxima de carga en kilogramos';
COMMENT ON COLUMN vehiculos.is_principal       IS 'Indica si es el vehículo activo del transportista';
