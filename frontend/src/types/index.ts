/**
 * CargaYa — Tipos base compartidos (Frontend)
 *
 * Este archivo define las interfaces y tipos TypeScript fundamentales
 * que serán utilizados a lo largo de toda la aplicación.
 *
 * IMPORTANTE: Solo tipos genéricos y de infraestructura aquí.
 * Los tipos de negocio (User, Carga, Ruta, etc.) se agregarán en
 * sus respectivos módulos durante sprints posteriores.
 */

// ─── API Response structure ───────────────────────────────────
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  errors?: Record<string, string[]>
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// ─── API Error ────────────────────────────────────────────────
export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
}

// ─── Utility types ────────────────────────────────────────────
export type Nullable<T> = T | null
export type Optional<T> = T | undefined
export type ID = string | number

// ─── Component prop utilities ─────────────────────────────────
export interface BaseProps {
  className?: string
  testId?: string
}

// ─── Environment ──────────────────────────────────────────────
export type Environment = 'development' | 'staging' | 'production'
