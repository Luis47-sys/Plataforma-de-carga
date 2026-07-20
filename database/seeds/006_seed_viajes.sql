-- ============================================================
-- CargaYa — Seed 006: Viaje Demo de Pruebas
-- Sprint 10: Módulo de Gestión y Seguimiento de Viajes
-- ============================================================

DO $$
DECLARE
  v_carga_id UUID;
  v_trans_id UUID;
  v_emp_id   UUID;
BEGIN
  -- 1. Buscar una carga activa/en tránsito para asociar el viaje demo
  SELECT c.id, c.empresa_id INTO v_carga_id, v_emp_id
  FROM cargas c
  LIMIT 1;

  -- 2. Buscar un usuario transportista
  SELECT id INTO v_trans_id
  FROM users
  WHERE role = 'transportista'
  LIMIT 1;

  IF v_carga_id IS NOT NULL AND v_trans_id IS NOT NULL THEN
    -- Crear viaje si no existe
    INSERT INTO viajes (carga_id, transportista_id, empresa_id, estado, latitud_actual, longitud_actual)
    VALUES (
      v_carga_id,
      v_trans_id,
      v_emp_id,
      'asignada',
      -12.046374,
      -77.042793
    )
    ON CONFLICT (carga_id) DO NOTHING;
  END IF;
END $$;
