/**
 * CargaYa — Pool de conexión a Neon PostgreSQL (serverless)
 *
 * Configura y exporta el pool de conexiones usando `pg` (node-postgres)
 * con connection string de Neon. Incluye soporte para scale-to-zero
 * (pausa automática) con reconexión retry.
 *
 * Exporta:
 * - `pool`           → para queries directas (controllers/services)
 * - `query`          → wrapper tipado del pool para uso más limpio
 * - `testConnection` → verifica la conexión al iniciar el servidor
 * - `ensureConnection` → reconecta con retry si Neon se pausó
 */

import { Pool, type QueryResult, type QueryResultRow } from 'pg'
import { env } from './env'

// ─── Pool de conexiones (Neon serverless) ─────────────────────
export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  // Pool settings — ajustados para Neon free tier
  max:                       5,      // Neon free tier: 100 conexiones compartidas
  idleTimeoutMillis:         60_000, // cerrar conexiones inactivas después de 60s
  connectionTimeoutMillis:   10_000, // Neon puede tardar en cold start (scale-to-zero)
  allowExitOnIdle:           true,   // permitir que el pool cierre si está idle
})

// ─── Reconexión con retry (para scale-to-zero de Neon) ───────
const MAX_RETRIES = 3
const RETRY_DELAY_MS = 2_000

export const ensureConnection = async (): Promise<boolean> => {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const client = await pool.connect()
      await client.query('SELECT 1')
      client.release()
      return true
    } catch (error) {
      const isLast = attempt === MAX_RETRIES
      console.warn(
        `[DB] Intento ${attempt}/${MAX_RETRIES} fallido` +
        (isLast ? ' — Neon puede estar pausado (scale-to-zero)' : '')
      )
      if (!isLast) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
      }
    }
  }
  return false
}

// ─── Query helper ─────────────────────────────────────────────
export const query = async <T extends QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> => {
  const start = Date.now()
  const result = await pool.query<T>(text, params)
  const duration = Date.now() - start

  if (process.env.NODE_ENV === 'development') {
    console.log('[DB]', { text: text.slice(0, 80), duration: `${duration}ms`, rows: result.rowCount })
  }

  return result
}

// ─── Health check ─────────────────────────────────────────────
export const testConnection = async (): Promise<void> => {
  try {
    const start = Date.now()
    const connected = await ensureConnection()
    const latency = Date.now() - start

    if (connected) {
      console.log(`[DB] ✅ Conectado a Neon PostgreSQL — latencia: ${latency}ms`)
    } else {
      console.error('[DB] ❌ No se pudo conectar a Neon PostgreSQL después de 3 intentos')
      console.error('[DB] Verifica DATABASE_URL en backend/.env')
    }
  } catch (error) {
    console.error('[DB] ❌ Error inesperado al conectar con Neon:', error)
  }
}
