/**
 * CargaYa — TokenRevocationService
 *
 * Servicio abstracto para la revocación y verificación de tokens JWT revocados (Blacklist).
 *
 * Principios aplicados:
 * - Clean Architecture & SOLID (DIP - Dependency Inversion Principle)
 * - Seguridad: Hasheo SHA-256 de los tokens (no almacena el JWT original)
 * - Operaciones 100% asíncronas basadas en Promises para futura migración a Redis / PostgreSQL
 * - Patrón Singleton exportando la instancia por defecto
 */

import crypto from 'crypto'

/**
 * Contrato del Servicio de Revocación de Tokens.
 * Permite cambiar la implementación concreta (Memory, Redis, PostgreSQL)
 * sin afectar a los controladores, middlewares ni lógica de autenticación.
 */
export interface ITokenRevocationService {
  revokeToken(token: string, expiresAtMs?: number): Promise<void>
  isTokenRevoked(token: string): Promise<boolean>
  cleanupExpiredTokens(): Promise<number>
}

/**
 * Implementación MVP: Almacenamiento en Memoria con Hasheo SHA-256 y Limpieza Automática TTL.
 */
export class InMemoryTokenRevocationService implements ITokenRevocationService {
  // Mapa interno: sha256(token) -> timestamp en ms de expiración
  private store = new Map<string, number>()

  /**
   * Genera un hash seguro SHA-256 del token para evitar almacenar el JWT en texto plano.
   */
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex')
  }

  /**
   * Registra un token en la lista de revocados almacenando su hash SHA-256 y TTL.
   */
  public async revokeToken(token: string, expiresAtMs?: number): Promise<void> {
    if (!token || !token.trim()) return

    const hash = this.hashToken(token.trim())
    // TTL por defecto: 7 días en milisegundos si no se proporciona
    const ttl = expiresAtMs ?? (Date.now() + 7 * 24 * 60 * 60 * 1000)
    this.store.set(hash, ttl)

    // Limpieza oportunista de tokens expirados
    void this.cleanupExpiredTokens()
  }

  /**
   * Verifica si el hash SHA-256 del token se encuentra en la lista de revocación y sigue vigente.
   */
  public async isTokenRevoked(token: string): Promise<boolean> {
    if (!token || !token.trim()) return false

    const hash = this.hashToken(token.trim())
    const expiresAt = this.store.get(hash)

    if (!expiresAt) return false

    // Si ya expiró el tiempo de vida del token en la blacklist, se remueve automáticamente
    if (Date.now() > expiresAt) {
      this.store.delete(hash)
      return false
    }

    return true
  }

  /**
   * Limpieza activa de tokens expirados en la memoria.
   * Retorna el número de elementos removidos.
   */
  public async cleanupExpiredTokens(): Promise<number> {
    const now = Date.now()
    let removedCount = 0

    for (const [hash, expiresAt] of this.store.entries()) {
      if (now > expiresAt) {
        this.store.delete(hash)
        removedCount++
      }
    }

    return removedCount
  }
}

// Exportación de la instancia Singleton por defecto
export const tokenRevocationService: ITokenRevocationService = new InMemoryTokenRevocationService()
