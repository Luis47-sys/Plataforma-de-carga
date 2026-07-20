-- ============================================================
-- CargaYa — Seed 007: Datos Demo de Chat Privado
-- Sprint 11: Mensajería Privada Empresa <-> Transportista
-- ============================================================

DO $$
DECLARE
  v_carga_id UUID;
  v_viaje_id UUID;
  v_emp_id   UUID;
  v_trans_id UUID;
  v_conv_id  UUID;
BEGIN
  -- Buscar viaje y carga asignada existente
  SELECT v.id, v.carga_id, v.empresa_id, v.transportista_id
  INTO v_viaje_id, v_carga_id, v_emp_id, v_trans_id
  FROM viajes v
  LIMIT 1;

  IF v_carga_id IS NOT NULL AND v_trans_id IS NOT NULL THEN
    -- Crear conversación si no existe
    INSERT INTO conversaciones (carga_id, viaje_id, empresa_id, transportista_id)
    VALUES (v_carga_id, v_viaje_id, v_emp_id, v_trans_id)
    ON CONFLICT (carga_id) DO UPDATE SET updated_at = NOW()
    RETURNING id INTO v_conv_id;

    -- Mensajes demo iniciales
    IF v_conv_id IS NOT NULL THEN
      INSERT INTO mensajes (conversacion_id, sender_id, content, tipo, leido, created_at)
      VALUES 
        (v_conv_id, v_emp_id,   '¡Hola! Hemos asignado tu camión para la carga. ¿Cuándo estimas salir?', 'texto', true, NOW() - INTERVAL '30 minutes'),
        (v_conv_id, v_trans_id, 'Buenas tardes. Estoy revisando la documentación y saldré en 45 minutos hacia el punto de recogida.', 'texto', true, NOW() - INTERVAL '25 minutes'),
        (v_conv_id, v_emp_id,   'Excelente. Recuerda presentar tu DNI y la guía de remisión en el almacén.', 'texto', false, NOW() - INTERVAL '10 minutes');
    END IF;
  END IF;
END $$;
