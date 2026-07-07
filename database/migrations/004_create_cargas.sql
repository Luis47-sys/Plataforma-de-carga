-- ============================================================
-- CargaYa — Migración 004: Tabla de Cargas
-- Sprint 4: Módulo de gestión de cargas para empresas
-- ============================================================

-- ─── ENUM de estados de carga ─────────────────────────────────
-- pendiente:    Creada, aún no publicada activamente
-- activa:       Publicada, visible para el sistema (marketplace en Sprint 5)
-- en_transito:  Asignada a un transportista (Sprint 5)
-- completada:   Entrega finalizada (Sprint 6)
-- cancelada:    Cancelada por la empresa (soft delete)
CREATE TYPE carga_estado AS ENUM (
  'pendiente',
  'activa',
  'en_transito',
  'completada',
  'cancelada'
);

-- ─── Tabla principal de cargas ────────────────────────────────
CREATE TABLE IF NOT EXISTS cargas (
  id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id      UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Datos logísticos
  origen          VARCHAR(255)    NOT NULL,
  destino         VARCHAR(255)    NOT NULL,
  peso            NUMERIC(10, 2)  NOT NULL CHECK (peso > 0),           -- kg
  tipo_mercancia  VARCHAR(100)    NOT NULL,
  precio          NUMERIC(10, 2)  NOT NULL CHECK (precio >= 0),        -- soles
  fecha_carga     DATE            NOT NULL,
  descripcion     TEXT,

  -- Estado y auditoría
  estado          carga_estado    NOT NULL DEFAULT 'pendiente',
  created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─── Índices de rendimiento ───────────────────────────────────
-- Búsquedas frecuentes: cargas de una empresa, filtro por estado, ordenar por fecha
CREATE INDEX IF NOT EXISTS idx_cargas_empresa_id   ON cargas (empresa_id);
CREATE INDEX IF NOT EXISTS idx_cargas_estado       ON cargas (estado);
CREATE INDEX IF NOT EXISTS idx_cargas_fecha_carga  ON cargas (fecha_carga DESC);

-- Índice compuesto: consultas típicas del dashboard (empresa + estado)
CREATE INDEX IF NOT EXISTS idx_cargas_empresa_estado ON cargas (empresa_id, estado);

-- ─── Trigger updated_at ───────────────────────────────────────
-- Reutiliza la función set_updated_at() creada en 001_initial_schema.sql
CREATE TRIGGER cargas_updated_at
  BEFORE UPDATE ON cargas
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- ─── Comentarios de documentación ────────────────────────────
COMMENT ON TABLE  cargas                    IS 'Publicaciones de cargas creadas por empresas';
COMMENT ON COLUMN cargas.empresa_id         IS 'Empresa dueña de la carga';
COMMENT ON COLUMN cargas.peso               IS 'Peso en kilogramos';
COMMENT ON COLUMN cargas.precio             IS 'Precio ofrecido en soles peruanos (S/.)';
COMMENT ON COLUMN cargas.fecha_carga        IS 'Fecha en que la carga estará lista para recogida';
COMMENT ON COLUMN cargas.estado             IS 'Estado del ciclo de vida de la carga';
