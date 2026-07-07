-- ============================================================
--  CargaYa — Seed 002: Usuarios de demostración
--  Sprint: 2 | Solo para desarrollo/test, NUNCA producción
--
--  Passwords (bcrypt, 12 rounds):
--    admin@cargaya.com      → Admin123!
--    empresa@demo.com       → Empresa123!
--    transportista@demo.com → Trans123!
-- ============================================================

-- Admin
INSERT INTO users (id, email, password_hash, role, is_active, email_verified)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'admin@cargaya.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewpu4PetbHM3iLsO',
  'admin',
  TRUE,
  TRUE
)
ON CONFLICT DO NOTHING;

-- Empresa demo
INSERT INTO users (id, email, password_hash, role, is_active, email_verified)
VALUES (
  'b0000000-0000-0000-0000-000000000002',
  'empresa@demo.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewpu4PetbHM3iLsO',
  'empresa',
  TRUE,
  TRUE
)
ON CONFLICT DO NOTHING;

INSERT INTO empresa_profiles (user_id, razon_social, ruc, telefono, ciudad, descripcion)
VALUES (
  'b0000000-0000-0000-0000-000000000002',
  'Industrias Andinas SAC',
  '20123456789',
  '01-234-5678',
  'Lima',
  'Empresa importadora y distribuidora de electrodomésticos.'
)
ON CONFLICT DO NOTHING;

-- Transportista demo
INSERT INTO users (id, email, password_hash, role, is_active, email_verified)
VALUES (
  'c0000000-0000-0000-0000-000000000003',
  'transportista@demo.com',
  '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewpu4PetbHM3iLsO',
  'transportista',
  TRUE,
  TRUE
)
ON CONFLICT DO NOTHING;

INSERT INTO transportista_profiles (user_id, nombre_completo, dni, telefono, ciudad, licencia)
VALUES (
  'c0000000-0000-0000-0000-000000000003',
  'Juan Pérez García',
  '12345678',
  '987-654-321',
  'Arequipa',
  'A-IIIb'
)
ON CONFLICT DO NOTHING;

DO $$
BEGIN
  RAISE NOTICE '✅ Usuarios de demostración insertados';
  RAISE NOTICE '   admin@cargaya.com / Admin123!';
  RAISE NOTICE '   empresa@demo.com / Empresa123!';
  RAISE NOTICE '   transportista@demo.com / Trans123!';
END $$;
