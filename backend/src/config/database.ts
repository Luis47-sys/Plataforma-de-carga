/**
 * CargaYa — Pool de conexión a PostgreSQL
 *
 * Configura y exporta el pool de conexiones usando `pg` (node-postgres).
 * El pool reutiliza conexiones automáticamente, evitando crear una
 * conexión nueva por request (patrón recomendado en producción).
 *
 * Exporta:
 * - `pool`    → para queries directas (controllers/services)
 * - `query`   → wrapper tipado del pool para uso más limpio
 * - `testConnection` → verifica la conexión al iniciar el servidor
 */

import { Pool, type QueryResult, type QueryResultRow } from 'pg'
import { env } from './env'

// ─── Pool de conexiones ───────────────────────────────────────
export const pool = new Pool({
  host:     env.DB_HOST,
  port:     env.DB_PORT,
  database: env.DB_NAME,
  user:     env.DB_USER,
  password: env.DB_PASSWORD,
  // Pool settings
  max:              10,   // máximo 10 conexiones simultáneas
  idleTimeoutMillis: 30_000, // cierra conexiones inactivas después de 30s
  connectionTimeoutMillis: 2_000, // timeout para obtener una conexión del pool
})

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
    const client = await pool.connect()
    const result = await client.query('SELECT NOW() as now')
    client.release()
    console.log(`[DB] ✅ Conectado a PostgreSQL — ${result.rows[0].now as string}`)
  } catch (error) {
    console.error('[DB] ❌ Error al conectar con PostgreSQL:', error)
    console.error('[DB] Verifica que Docker esté corriendo: docker-compose up -d')
    // No hacemos process.exit() aquí para que el servidor pueda arrancar
    // sin base de datos (útil en tests o CI)
  }
}
