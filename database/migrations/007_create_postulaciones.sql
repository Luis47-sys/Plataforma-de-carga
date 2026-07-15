-- ============================================================
-- CargaYa — Migración 007: Tabla de Postulaciones
-- Sprint 7: Módulo de Postulaciones
-- ============================================================

-- ─── ENUM de estados de postulación ──────────────────────────
CREATE TYPE postulacion_estado AS ENUM (
  'pendiente',
  'aceptada',
  'rechazada'
);

-- ─── Tabla postulaciones ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS postulaciones (
  id               UUID                PRIMARY KEY DEFAULT uuid_generate_v4(),
  carga_id         UUID                NOT NULL REFERENCES cargas(id) ON DELETE CASCADE,
  transportista_id UUID                NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  estado           postulacion_estado  NOT NULL DEFAULT 'pendiente',
  created_at       TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ         NOT NULL DEFAULT NOW(),

  -- Un transportista solo puede postular una vez a una carga
  CONSTRAINT unique_carga_transportista UNIQUE (carga_id, transportista_id)
);

-- ─── Índices ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_postulaciones_carga         ON postulaciones (carga_id);
CREATE INDEX IF NOT EXISTS idx_postulaciones_transportista ON postulaciones (transportista_id);
CREATE INDEX IF NOT EXISTS idx_postulaciones_estado        ON postulaciones (estado);

-- ─── Trigger updated_at ───────────────────────────────────────
CREATE TRIGGER postulaciones_updated_at
  BEFORE UPDATE ON postulaciones
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE  postulaciones                   IS 'Postulaciones de transportistas a cargas de empresas';
COMMENT ON COLUMN postulaciones.carga_id          IS 'Carga a la que se postula';
COMMENT ON COLUMN postulaciones.transportista_id  IS 'Transportista que postula';
COMMENT ON COLUMN postulaciones.estado            IS 'Estado de la postulación (pendiente, aceptada, rechazada)';
