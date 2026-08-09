-- ============================================================
-- CargaYa — Migración 011: Calificaciones
-- Empresa califica al transportista al completar un viaje (1-5 estrellas)
-- ============================================================

CREATE TABLE IF NOT EXISTS calificaciones (
  id                UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  viaje_id          UUID            NOT NULL UNIQUE REFERENCES viajes(id) ON DELETE CASCADE,
  empresa_id        UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  transportista_id  UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  puntuacion        SMALLINT        NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
  comentario        TEXT,
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_calificaciones_transportista ON calificaciones(transportista_id);
CREATE INDEX IF NOT EXISTS idx_calificaciones_empresa       ON calificaciones(empresa_id);

COMMENT ON TABLE  calificaciones                   IS 'Calificación (1-5) que la empresa da al transportista al completar un viaje';
COMMENT ON COLUMN calificaciones.viaje_id           IS 'Viaje completado que origina la calificación (uno por viaje)';
COMMENT ON COLUMN calificaciones.puntuacion         IS 'Puntuación de 1 a 5 estrellas';
