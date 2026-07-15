-- ============================================================
-- CargaYa — Migración 006: Tabla de Rutas de Retorno
-- Sprint 5: Módulo Transportista
-- ============================================================

-- ─── ENUM estado de ruta ─────────────────────────────────────
-- disponible: publicada y visible para el sistema (marketplace Sprint 6)
-- completado: viaje finalizado
-- cancelado:  cancelado por el transportista
CREATE TYPE ruta_estado AS ENUM (
  'disponible',
  'completado',
  'cancelado'
);

-- ─── Tabla rutas_retorno ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS rutas_retorno (
  id                    UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
  transportista_id      UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehiculo_id           UUID           REFERENCES vehiculos(id) ON DELETE SET NULL,

  -- Datos de la ruta
  origen                VARCHAR(255)   NOT NULL,
  destino               VARCHAR(255)   NOT NULL,
  fecha_salida          DATE           NOT NULL,
  fecha_llegada_est     DATE,

  -- Capacidad y precio
  capacidad_disponible_kg NUMERIC(10,2) NOT NULL CHECK (capacidad_disponible_kg > 0),
  precio_por_kg           NUMERIC(10,2) NOT NULL CHECK (precio_por_kg >= 0),

  -- Detalles
  descripcion           TEXT,
  estado                ruta_estado    NOT NULL DEFAULT 'disponible',

  created_at            TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- ─── Índices ─────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_rutas_transportista
  ON rutas_retorno (transportista_id);

CREATE INDEX IF NOT EXISTS idx_rutas_estado
  ON rutas_retorno (estado);

CREATE INDEX IF NOT EXISTS idx_rutas_fecha_salida
  ON rutas_retorno (fecha_salida DESC);

-- Índice compuesto para queries del dashboard (transportista + estado)
CREATE INDEX IF NOT EXISTS idx_rutas_transportista_estado
  ON rutas_retorno (transportista_id, estado);

-- ─── Trigger updated_at ──────────────────────────────────────
CREATE TRIGGER rutas_retorno_updated_at
  BEFORE UPDATE ON rutas_retorno
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE  rutas_retorno                        IS 'Rutas de retorno publicadas por transportistas';
COMMENT ON COLUMN rutas_retorno.capacidad_disponible_kg IS 'Espacio disponible en kg para nueva carga';
COMMENT ON COLUMN rutas_retorno.precio_por_kg           IS 'Precio en soles por kg transportado';
COMMENT ON COLUMN rutas_retorno.fecha_llegada_est       IS 'Fecha estimada de llegada al destino';
