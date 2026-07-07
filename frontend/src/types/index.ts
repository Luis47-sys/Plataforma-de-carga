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

// ─── Auth domain types (Sprint 2) ───────────────────────────────
export type UserRole = 'empresa' | 'transportista' | 'admin'

export interface User {
  id: string
  email: string
  role: UserRole
  is_active: boolean
  email_verified: boolean
  created_at: string
  profile: EmpresaProfile | TransportistaProfile | null
}

export interface EmpresaProfile {
  id: string
  user_id: string
  razon_social: string
  ruc: string
  telefono: string | null
  ciudad: string | null
  descripcion: string | null
}

export interface TransportistaProfile {
  id: string
  user_id: string
  nombre_completo: string
  dni: string
  telefono: string | null
  ciudad: string | null
  licencia: string | null
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterEmpresaPayload {
  email: string
  password: string
  role: 'empresa'
  razon_social: string
  ruc: string
  telefono?: string
  ciudad?: string
}

export interface RegisterTransportistaPayload {
  email: string
  password: string
  role: 'transportista'
  nombre_completo: string
  dni: string
  telefono?: string
  ciudad?: string
  licencia?: string
}

export type RegisterPayload = RegisterEmpresaPayload | RegisterTransportistaPayload

// ─── Carga domain types (Sprint 4) ──────────────────────────────
export type CargaEstado =
  | 'pendiente'
  | 'activa'
  | 'en_transito'
  | 'completada'
  | 'cancelada'

export interface Carga {
  id:             string
  empresa_id:     string
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string   // 'YYYY-MM-DD'
  descripcion:    string | null
  estado:         CargaEstado
  created_at:     string
  updated_at:     string
}

export interface CreateCargaPayload {
  origen:         string
  destino:        string
  peso:           number
  tipo_mercancia: string
  precio:         number
  fecha_carga:    string
  descripcion?:   string
  estado?:        CargaEstado
}

export type UpdateCargaPayload = Partial<CreateCargaPayload>

export interface PaginatedResponse<T> {
  data:       T[]
  meta: {
    page:       number
    limit:      number
    total:      number
    totalPages: number
  }
}
