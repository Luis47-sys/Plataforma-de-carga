/**
 * CargaYa — Modelo User
 *
 * Centraliza todas las operaciones de base de datos relacionadas
 * con la tabla `users` y sus perfiles asociados.
 *
 * Patrón: Repository / Data Access Object (DAO).
 * Los servicios llaman a estos métodos, nunca al pool directamente.
 */

import { query } from '../config/database'
import type { UserRole } from '../types'

// ─── Interfaces ───────────────────────────────────────────────

export interface User {
  id: string
  email: string
  password_hash: string
  role: UserRole
  is_active: boolean
  email_verified: boolean
  created_at: Date
  updated_at: Date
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

/** Usuario completo con su perfil unificado (retornado al cliente) */
export interface UserWithProfile {
  id: string
  email: string
  role: UserRole
  is_active: boolean
  email_verified: boolean
  created_at: Date
  profile: EmpresaProfile | TransportistaProfile | null
}

export interface CreateUserInput {
  email: string
  password_hash: string
  role: UserRole
}

export interface CreateEmpresaProfileInput {
  user_id: string
  razon_social: string
  ruc: string
  telefono?: string
  ciudad?: string
}

export interface CreateTransportistaProfileInput {
  user_id: string
  nombre_completo: string
  dni: string
  telefono?: string
  ciudad?: string
  licencia?: string
}

// ─── User queries ─────────────────────────────────────────────

/** Busca un usuario por email (case-insensitive) */
export const findUserByEmail = async (email: string): Promise<User | null> => {
  const result = await query<User>(
    'SELECT * FROM users WHERE LOWER(email) = LOWER($1) AND is_active = TRUE',
    [email]
  )
  return result.rows[0] ?? null
}

/** Busca un usuario por ID */
export const findUserById = async (id: string): Promise<User | null> => {
  const result = await query<User>(
    'SELECT * FROM users WHERE id = $1 AND is_active = TRUE',
    [id]
  )
  return result.rows[0] ?? null
}

/** Crea un nuevo usuario */
export const createUser = async (input: CreateUserInput): Promise<User> => {
  const result = await query<User>(
    `INSERT INTO users (email, password_hash, role)
     VALUES (LOWER($1), $2, $3)
     RETURNING *`,
    [input.email, input.password_hash, input.role]
  )
  return result.rows[0]
}

// ─── Profile queries ──────────────────────────────────────────

/** Crea perfil de empresa */
export const createEmpresaProfile = async (
  input: CreateEmpresaProfileInput
): Promise<EmpresaProfile> => {
  const result = await query<EmpresaProfile>(
    `INSERT INTO empresa_profiles (user_id, razon_social, ruc, telefono, ciudad)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [input.user_id, input.razon_social, input.ruc, input.telefono ?? null, input.ciudad ?? null]
  )
  return result.rows[0]
}

/** Crea perfil de transportista */
export const createTransportistaProfile = async (
  input: CreateTransportistaProfileInput
): Promise<TransportistaProfile> => {
  const result = await query<TransportistaProfile>(
    `INSERT INTO transportista_profiles (user_id, nombre_completo, dni, telefono, ciudad, licencia)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.user_id,
      input.nombre_completo,
      input.dni,
      input.telefono ?? null,
      input.ciudad ?? null,
      input.licencia ?? null,
    ]
  )
  return result.rows[0]
}

/** Obtiene el perfil completo de un usuario con su perfil unificado */
export const findUserWithProfile = async (userId: string): Promise<UserWithProfile | null> => {
  const userResult = await query<User>(
    'SELECT * FROM users WHERE id = $1 AND is_active = TRUE',
    [userId]
  )
  const user = userResult.rows[0]
  if (!user) return null

  let profile: EmpresaProfile | TransportistaProfile | null = null

  if (user.role === 'empresa') {
    const p = await query<EmpresaProfile>(
      'SELECT * FROM empresa_profiles WHERE user_id = $1',
      [userId]
    )
    profile = p.rows[0] ?? null
  } else if (user.role === 'transportista') {
    const p = await query<TransportistaProfile>(
      'SELECT * FROM transportista_profiles WHERE user_id = $1',
      [userId]
    )
    profile = p.rows[0] ?? null
  }

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
    email_verified: user.email_verified,
    created_at: user.created_at,
    profile,
  }
}
