-- ============================================================
-- CargaYa — Seed 005: Postulaciones de demostración
-- Requiere: 002_seed_users.sql y 003_seed_cargas.sql ejecutados
-- ============================================================

DO $$
DECLARE
  t_id UUID;
  c_id UUID;
BEGIN
  -- Obtener transportista demo
  SELECT id INTO t_id FROM users WHERE email = 'transportista@demo.com' LIMIT 1;

  -- Obtener carga activa de empresa demo
  SELECT id INTO c_id FROM cargas WHERE estado = 'activa' LIMIT 1;

  IF t_id IS NULL OR c_id IS NULL THEN
    RAISE NOTICE 'Transportista o carga activa no encontrados, saltando seed de postulaciones';
    RETURN;
  END IF;

  -- Registrar postulación pendiente
  INSERT INTO postulaciones (carga_id, transportista_id, estado)
  VALUES (c_id, t_id, 'pendiente')
  ON CONFLICT (carga_id, transportista_id) DO NOTHING;

  RAISE NOTICE 'Seed de postulaciones completado con éxito';
END $$;
