-- ============================================================
--  CargaYa — Schema inicial
--  Migración: 001_initial_schema.sql
--  Sprint: 1
--  Descripción: Schema base preparado para crecer en sprints futuros.
--               Las tablas reales se crearán a partir del Sprint 2.
-- ============================================================

-- Habilitar extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";    -- Generación de UUIDs
CREATE EXTENSION IF NOT EXISTS "pg_trgm";     -- Búsqueda por similitud de texto

-- ─── Schema de la aplicación ─────────────────────────────────
-- Usamos el schema 'public' por defecto.
-- En el futuro se puede agregar un schema 'audit' para logs.

-- ─── Función para timestamps automáticos ─────────────────────
-- Usada por todas las tablas que tengan updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;


-- ─── Tablas (Sprint 2+) ───────────────────────────────────────
-- Las tablas se crearán en las siguientes migraciones:
--
-- 002_create_users.sql          → Sprint 2: Autenticación
-- 003_create_empresas.sql       → Sprint 2: Perfil empresa
-- 004_create_transportistas.sql → Sprint 2: Perfil transportista
-- 005_create_cargas.sql         → Sprint 3: Publicación de cargas
-- 006_create_rutas.sql          → Sprint 4: Rutas de retorno
-- 007_create_ofertas.sql        → Sprint 5: Sistema de ofertas
-- 008_create_pagos.sql          → Sprint 7: Pagos y facturación
-- 009_create_reviews.sql        → Sprint 8: Calificaciones

-- ─── Verificación ─────────────────────────────────────────────
DO $$
BEGIN
  RAISE NOTICE '✅ Schema inicial de CargaYa creado correctamente';
  RAISE NOTICE '   uuid-ossp: habilitado';
  RAISE NOTICE '   pg_trgm: habilitado';
  RAISE NOTICE '   Función update_updated_at_column: creada';
END $$;
