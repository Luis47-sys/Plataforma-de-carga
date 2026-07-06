-- ============================================================
--  CargaYa — Seed de ejemplo
--  Archivo: 001_seed_example.sql
--  Sprint: 1
--  Descripción: Datos de prueba base. Los seeds reales
--               se crearán conforme se definan las tablas
--               en sprints posteriores.
-- ============================================================

-- Este archivo se ejecuta en entornos de desarrollo/test.
-- NUNCA ejecutar en producción.

DO $$
BEGIN
  RAISE NOTICE '✅ Seed base de CargaYa cargado';
  RAISE NOTICE '   Los datos de prueba reales se agregarán en Sprint 2+';
END $$;

-- ─── Seeds futuros ────────────────────────────────────────────
-- 002_seed_users.sql          → Usuarios de prueba (Sprint 2)
-- 003_seed_empresas.sql       → Empresas de demo (Sprint 2)
-- 004_seed_transportistas.sql → Transportistas de demo (Sprint 2)
-- 005_seed_cargas.sql         → Cargas de ejemplo (Sprint 3)
