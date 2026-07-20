-- ============================================================
-- CargaYa — Migración 009: Sistema de Mensajería Privada
-- Sprint 11: Chat Privado Empresa <-> Transportista
-- ============================================================

-- ─── Tabla de conversaciones ───────────────────────────────────
CREATE TABLE IF NOT EXISTS conversaciones (
  id                UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  carga_id          UUID            NOT NULL UNIQUE REFERENCES cargas(id) ON DELETE CASCADE,
  viaje_id          UUID            REFERENCES viajes(id) ON DELETE CASCADE,
  empresa_id        UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  transportista_id  UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─── Tabla de mensajes ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mensajes (
  id                UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  conversacion_id   UUID            NOT NULL REFERENCES conversaciones(id) ON DELETE CASCADE,
  sender_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content           TEXT            NOT NULL,
  tipo              VARCHAR(20)     NOT NULL DEFAULT 'texto', -- texto, imagen, documento, ubicacion, audio
  leido             BOOLEAN         NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- ─── Índices de rendimiento ───────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_conversaciones_empresa       ON conversaciones(empresa_id);
CREATE INDEX IF NOT EXISTS idx_conversaciones_transportista ON conversaciones(transportista_id);
CREATE INDEX IF NOT EXISTS idx_conversaciones_carga         ON conversaciones(carga_id);

CREATE INDEX IF NOT EXISTS idx_mensajes_conversacion       ON mensajes(conversacion_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_mensajes_leido              ON mensajes(conversacion_id, leido);

-- ─── Trigger updated_at ───────────────────────────────────────
DROP TRIGGER IF EXISTS conversaciones_updated_at ON conversaciones;
CREATE TRIGGER conversaciones_updated_at
  BEFORE UPDATE ON conversaciones
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- ─── Comentarios de documentación ────────────────────────────
COMMENT ON TABLE  conversaciones                    IS 'Conversaciones privadas por carga asignada';
COMMENT ON COLUMN conversaciones.carga_id           IS 'Carga única asociada a la conversación';
COMMENT ON COLUMN conversaciones.empresa_id         IS 'Empresa dueña de la carga';
COMMENT ON COLUMN conversaciones.transportista_id   IS 'Transportista asignado';
COMMENT ON TABLE  mensajes                          IS 'Mensajes individuales intercambiados en la conversación';
COMMENT ON COLUMN mensajes.tipo                     IS 'Tipo de mensaje (texto, imagen, documento, etc.)';
COMMENT ON COLUMN mensajes.leido                    IS 'Estado de lectura del destinatario';
