-- ============================================================
-- CargaYa — Migración 008: Tabla de Viajes y Tracking
-- Sprint 10: Módulo de Gestión y Seguimiento de Viajes
-- ============================================================

-- ─── ENUM de estados de viaje ───────────────────────────────
-- asignada:    Postulación aceptada por la empresa, viaje asignado al transportista
-- en_transito:  El transportista inició el recorrido hacia el destino
-- completada:   La carga fue entregada con éxito
-- cancelada:    El viaje fue cancelado
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'viaje_estado') THEN
    CREATE TYPE viaje_estado AS ENUM (
      'asignada',
      'en_transito',
      'completada',
      'cancelada'
    );
  END IF;
END $$;

-- ─── Tabla principal de viajes ───────────────────────────────
CREATE TABLE IF NOT EXISTS viajes (
  id                UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  carga_id          UUID            NOT NULL UNIQUE REFERENCES cargas(id) ON DELETE CASCADE,
  transportista_id  UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  empresa_id        UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  estado            viaje_estado    NOT NULL DEFAULT 'asignada',
  
  -- Coordenadas GPS actuales para el seguimiento en vivo (simulado en MVP)
  latitud_actual    NUMERIC(10, 6),
  longitud_actual   NUMERIC(10, 6),

  -- Marcas de tiempo de ciclo de vida
  iniciado_at       TIMESTAMPTZ,
  completado_at     TIMESTAMPTZ,
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─── Índices de rendimiento ───────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_viajes_transportista ON viajes (transportista_id, estado);
CREATE INDEX IF NOT EXISTS idx_viajes_empresa       ON viajes (empresa_id, estado);
CREATE INDEX IF NOT EXISTS idx_viajes_carga         ON viajes (carga_id);

-- ─── Trigger updated_at ───────────────────────────────────────
DROP TRIGGER IF EXISTS viajes_updated_at ON viajes;
CREATE TRIGGER viajes_updated_at
  BEFORE UPDATE ON viajes
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- ─── Comentarios ──────────────────────────────────────────────
COMMENT ON TABLE  viajes                    IS 'Registro y seguimiento en vivo de viajes asignados';
COMMENT ON COLUMN viajes.carga_id           IS 'Carga asociada al viaje (1 a 1)';
COMMENT ON COLUMN viajes.transportista_id   IS 'Transportista único asignado';
COMMENT ON COLUMN viajes.empresa_id         IS 'Empresa dueña de la carga';
COMMENT ON COLUMN viajes.estado             IS 'Estado del recorrido del viaje';
