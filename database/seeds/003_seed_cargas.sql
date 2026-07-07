-- ============================================================
-- CargaYa — Seed 003: Cargas de demostración
-- Requiere: 002_seed_users.sql ejecutado primero
-- ============================================================

-- Obtener el ID de la empresa demo
DO $$
DECLARE
  empresa_id UUID;
BEGIN
  SELECT id INTO empresa_id FROM users WHERE email = 'empresa@demo.com' LIMIT 1;

  IF empresa_id IS NULL THEN
    RAISE NOTICE 'empresa@demo.com no encontrado, saltando seed de cargas';
    RETURN;
  END IF;

  INSERT INTO cargas (empresa_id, origen, destino, peso, tipo_mercancia, precio, fecha_carga, estado, descripcion)
  VALUES
    -- Carga 1: activa
    (
      empresa_id,
      'Lima - Ate Vitarte',
      'Arequipa - Cercado',
      1500.00,
      'Electrodomésticos',
      850.00,
      CURRENT_DATE + INTERVAL '2 days',
      'activa',
      'Carga de electrodomésticos embalados en cajas. Requiere manejo cuidadoso.'
    ),
    -- Carga 2: pendiente
    (
      empresa_id,
      'Callao - Puerto',
      'Cusco - San Jerónimo',
      3200.00,
      'Materiales de construcción',
      1200.00,
      CURRENT_DATE + INTERVAL '5 days',
      'pendiente',
      'Bloques de cemento y fierros. Requiere camión de plataforma.'
    ),
    -- Carga 3: cancelada (historial)
    (
      empresa_id,
      'Lima - Miraflores',
      'Trujillo - Centro',
      450.00,
      'Textiles y confecciones',
      320.00,
      CURRENT_DATE - INTERVAL '3 days',
      'cancelada',
      'Envío cancelado por cambio de proveedor.'
    )
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Seed de cargas completado para empresa@demo.com';
END $$;
