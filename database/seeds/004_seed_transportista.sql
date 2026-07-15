-- ============================================================
-- CargaYa — Seed 004: Datos demo para Transportista
-- Sprint 5: Vehículo y rutas de retorno
-- ============================================================

DO $$
DECLARE
  t_id UUID;
  v_id UUID;
BEGIN
  SELECT id INTO t_id FROM users WHERE email = 'transportista@demo.com' LIMIT 1;

  IF t_id IS NULL THEN
    RAISE NOTICE 'transportista@demo.com no encontrado, saltando seed';
    RETURN;
  END IF;

  -- ── Vehículo demo ──────────────────────────────────────────
  INSERT INTO vehiculos (transportista_id, placa, marca, modelo, anio, color, tipo, capacidad_kg, is_principal)
  VALUES (t_id, 'ABC-123', 'Volvo', 'FH16', 2020, 'Blanco', 'camion', 20000.00, TRUE)
  ON CONFLICT (placa) DO NOTHING
  RETURNING id INTO v_id;

  IF v_id IS NULL THEN
    SELECT id INTO v_id FROM vehiculos WHERE placa = 'ABC-123' LIMIT 1;
  END IF;

  -- ── Rutas demo ─────────────────────────────────────────────
  INSERT INTO rutas_retorno (transportista_id, vehiculo_id, origen, destino, fecha_salida, fecha_llegada_est, capacidad_disponible_kg, precio_por_kg, estado, descripcion)
  VALUES
    -- Ruta disponible (activa)
    (
      t_id, v_id,
      'Arequipa - Cerro Colorado',
      'Lima - Ate Vitarte',
      CURRENT_DATE + INTERVAL '3 days',
      CURRENT_DATE + INTERVAL '4 days',
      8000.00, 0.45,
      'disponible',
      'Ruta Arequipa-Lima. Disponible para carga adicional.'
    ),
    -- Ruta completada (historial)
    (
      t_id, v_id,
      'Cusco - San Jerónimo',
      'Lima - San Borja',
      CURRENT_DATE - INTERVAL '7 days',
      CURRENT_DATE - INTERVAL '6 days',
      5000.00, 0.50,
      'completado',
      'Ruta completada exitosamente.'
    ),
    -- Ruta cancelada (historial)
    (
      t_id, NULL,
      'Trujillo - Centro',
      'Lima - Miraflores',
      CURRENT_DATE - INTERVAL '2 days',
      NULL,
      3000.00, 0.40,
      'cancelado',
      'Cancelado por mantenimiento de vehículo.'
    )
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Seed transportista completado para transportista@demo.com';
END $$;
