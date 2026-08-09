/**
 * CargaYa — Constantes globales del frontend
 *
 * Centraliza todos los valores de configuración y constantes
 * para evitar "magic strings/numbers" dispersos en el código.
 */

// ─── Environment ──────────────────────────────────────────────
export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001',
  APP_ENV: import.meta.env.VITE_APP_ENV ?? 'development',
  APP_NAME: 'CargaYa',
  APP_VERSION: '1.0.0',
} as const

// ─── API ──────────────────────────────────────────────────────
export const API = {
  VERSION: 'v1',
  BASE_PATH: '/api/v1',
  TIMEOUT_MS: 10_000,
} as const

// ─── Pagination defaults ──────────────────────────────────────
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const

// ─── Local storage keys ───────────────────────────────────────
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'cargaya_auth_token',
  USER_PREFERENCES: 'cargaya_user_prefs',
} as const

// ─── Route paths ──────────────────────────────────────────────
export const ROUTES = {
  HOME: '/',
  // Auth (Sprint 2)
  LOGIN:    '/login',
  REGISTER: '/registro',
  // Dashboard (Sprint 3)
  DASHBOARD:                  '/dashboard',
  DASHBOARD_EMPRESA:          '/dashboard/empresa',
  DASHBOARD_TRANSPORTISTA:    '/dashboard/transportista',
  DASHBOARD_ADMIN:            '/dashboard/admin',
  DASHBOARD_PERFIL:           '/dashboard/perfil',
  // Cargas (Sprint 4)
  DASHBOARD_CARGAS:           '/dashboard/cargas',
  DASHBOARD_CARGAS_NUEVA:     '/dashboard/cargas/nueva',
  DASHBOARD_CARGAS_EDITAR:    '/dashboard/cargas/:id/editar',
  // Transportista (Sprint 5)
  DASHBOARD_VEHICULOS:        '/dashboard/vehiculos',
  DASHBOARD_RUTAS:            '/dashboard/rutas',
  DASHBOARD_RUTAS_NUEVA:      '/dashboard/rutas/nueva',
  DASHBOARD_RUTAS_EDITAR:     '/dashboard/rutas/:id/editar',
  DASHBOARD_HISTORIAL:        '/dashboard/historial',
  DASHBOARD_EDITAR_PERFIL:    '/dashboard/editar-perfil',
  DASHBOARD_MARKETPLACE:      '/dashboard/marketplace',
  DASHBOARD_TRANSPORTISTAS:   '/dashboard/transportistas',
  DASHBOARD_OFERTAS:          '/dashboard/ofertas',
  // Viajes (Sprint 10)
  DASHBOARD_VIAJES:           '/dashboard/viajes',
  DASHBOARD_VIAJES_DETALLE:   '/dashboard/viajes/:id',
  // Chat (Sprint 11)
  DASHBOARD_CHAT:              '/dashboard/chat',
  DASHBOARD_CHAT_CONVERSACION: '/dashboard/chat/:conversacionId',
  // Dashboard Ejecutivo (Sprint 12)
  DASHBOARD_EJECUTIVO:         '/dashboard/ejecutivo',
  // App (Sprint 4+)




  CARGAS:          '/cargas',
  TRANSPORTISTAS:  '/transportistas',
  PERFIL:          '/perfil',
} as const

// ─── Recomendaciones (Sprint 9) ───────────────────────────────
export const RECOMMENDATION = {
  DEFAULT_RADIUS_KM: 100,
  AVAILABLE_RADIUSES: [25, 50, 100, 150, 200],
} as const

