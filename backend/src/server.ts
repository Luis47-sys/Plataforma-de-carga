/**
 * CargaYa — Punto de entrada del servidor
 *
 * Inicia el servidor HTTP de Express en el puerto configurado.
 * Separado de app.ts para facilitar testing sin levantar el puerto.
 *
 * Secuencia de inicio:
 * 1. Verificar conexión a base de datos
 * 2. Iniciar servidor HTTP
 * 3. Registrar handlers de señales OS (graceful shutdown)
 */

import app from './app'
import { env } from './config/env'
import { testConnection, pool } from './config/database'

const start = async (): Promise<void> => {
  console.log('─────────────────────────────────────────')
  console.log(`  🚛 CargaYa API — Iniciando...`)
  console.log(`  Entorno: ${env.NODE_ENV}`)
  console.log(`  Base de datos: Neon PostgreSQL (serverless)`)
  console.log('─────────────────────────────────────────')

  // 1. Verificar DB
  await testConnection()

  // 2. Iniciar servidor HTTP
  const server = app.listen(env.PORT, () => {
    console.log(`\n  ✅ Servidor corriendo en http://localhost:${env.PORT}`)
    console.log(`  📡 API disponible en http://localhost:${env.PORT}/api/${env.API_VERSION}`)
    console.log(`  🩺 Health check: http://localhost:${env.PORT}/api/${env.API_VERSION}/health\n`)
  })

  // 3. Graceful shutdown
  const shutdown = async (signal: string): Promise<void> => {
    console.log(`\n[Server] Señal ${signal} recibida. Cerrando servidor...`)

    server.close(async () => {
      console.log('[Server] Servidor HTTP cerrado')

      // Cerrar pool de DB
      await pool.end()
      console.log('[DB] Pool de conexiones cerrado')
      console.log('[Server] ✅ Shutdown completo')
      process.exit(0)
    })

    // Forzar salida si tarda más de 15s (Neon puede tardar en cerrar conexiones)
    setTimeout(() => {
      console.error('[Server] ⚠️ Forzando salida después de 15s')
      process.exit(1)
    }, 15_000)
  }

  process.on('SIGTERM', () => void shutdown('SIGTERM'))
  process.on('SIGINT',  () => void shutdown('SIGINT'))
}

// Arrancar y manejar errores fatales
start().catch((error: unknown) => {
  console.error('[Server] ❌ Error fatal al iniciar:', error)
  process.exit(1)
})
