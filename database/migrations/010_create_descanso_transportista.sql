-- ============================================================
-- CargaYa — Migración 010: Descanso Obligatorio de Transportistas
-- Sprint 10 Enhancement: Regla de Negocio de Descanso de 8 Horas
-- ============================================================

-- ─── Alterar tabla transportista_profiles ─────────────────────
ALTER TABLE transportista_profiles 
  ADD COLUMN IF NOT EXISTS estado VARCHAR(25) NOT NULL DEFAULT 'disponible' 
    CHECK (estado IN ('disponible', 'asignado', 'en_transito', 'descansando', 'fuera_de_servicio')),
  ADD COLUMN IF NOT EXISTS descanso_inicio_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS descanso_fin_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS descanso_horas_duracion INT NOT NULL DEFAULT 8;

-- ─── Índices para búsquedas y chequeos automáticos ───────────
CREATE INDEX IF NOT EXISTS idx_transportista_estado ON transportista_profiles(estado);
CREATE INDEX IF NOT EXISTS idx_transportista_descanso_fin ON transportista_profiles(descanso_fin_at);

-- ─── Comentarios de documentación ────────────────────────────
COMMENT ON COLUMN transportista_profiles.estado                 IS 'Estado operativo: disponible, asignado, en_transito, descansando, fuera_de_servicio';
COMMENT ON COLUMN transportista_profiles.descanso_inicio_at      IS 'Fecha y hora exacta de inicio del descanso obligatorio';
COMMENT ON COLUMN transportista_profiles.descanso_fin_at         IS 'Fecha y hora exacta en que finaliza el descanso y pasa a disponible';
COMMENT ON COLUMN transportista_profiles.descanso_horas_duracion IS 'Horas de descanso obligatorio (defecto: 8 horas)';
