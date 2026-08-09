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

export type TransportistaEstado = 'disponible' | 'asignado' | 'en_transito' | 'descansando' | 'fuera_de_servicio'

export interface TransportistaProfile {
  id: string
  user_id: string
  nombre_completo: string
  dni: string
  telefono: string | null
  ciudad: string | null
  licencia: string | null
  estado?: TransportistaEstado
  descanso_inicio_at?: Date | string | null
  descanso_fin_at?: Date | string | null
  descanso_horas_duracion?: number
}

export interface DescansoInfo {
  estado:                   TransportistaEstado
  is_descansando:          boolean
  descanso_inicio_at:      Date | string | null
  descanso_fin_at:         Date | string | null
  minutos_restantes:       number
  horas_restantes_formatted: string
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

/** Actualiza el hash de contraseña de un usuario */
export const updatePassword = async (userId: string, passwordHash: string): Promise<void> => {
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId])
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

export interface TransportistaDirectorio {
  user_id:         string
  nombre_completo: string
  telefono:        string | null
  ciudad:          string | null
  licencia:        string | null
  estado:          TransportistaEstado
  vehiculo_tipo:         string | null
  vehiculo_placa:        string | null
  vehiculo_capacidad_kg: number | null
  calificacion_promedio: number | null
  calificacion_total:    number
}

/**
 * Lista los transportistas activos para que una empresa pueda conocer
 * quiénes operan en la plataforma (con su vehículo principal y su
 * calificación promedio, si tienen).
 * Ordena primero a los disponibles.
 */
export const findTransportistasDirectorio = async (): Promise<TransportistaDirectorio[]> => {
  const result = await query<TransportistaDirectorio>(
    `SELECT tp.user_id, tp.nombre_completo, tp.telefono, tp.ciudad, tp.licencia, tp.estado,
            v.tipo AS vehiculo_tipo, v.placa AS vehiculo_placa, v.capacidad_kg AS vehiculo_capacidad_kg,
            cal.promedio AS calificacion_promedio, COALESCE(cal.total, 0) AS calificacion_total
     FROM transportista_profiles tp
     JOIN users u ON tp.user_id = u.id
     LEFT JOIN vehiculos v ON v.transportista_id = tp.user_id AND v.is_principal = TRUE
     LEFT JOIN (
       SELECT transportista_id, AVG(puntuacion)::numeric(10,2) AS promedio, COUNT(*)::int AS total
       FROM calificaciones
       GROUP BY transportista_id
     ) cal ON cal.transportista_id = tp.user_id
     WHERE u.is_active = TRUE
     ORDER BY (tp.estado = 'disponible') DESC, tp.nombre_completo ASC`
  )
  return result.rows
}

/**
 * Activa el período de descanso obligatorio (8 horas por defecto) al completar un viaje.
 */
export const setTransportistaDescanso = async (
  userId: string,
  horasDuracion = 8
): Promise<void> => {
  await query(
    `UPDATE transportista_profiles
     SET estado = 'descansando',
         descanso_inicio_at = NOW(),
         descanso_fin_at = NOW() + (INTERVAL '1 hour' * $2),
         descanso_horas_duracion = $2
     WHERE user_id = $1`,
    [userId, horasDuracion]
  )
}

/**
 * Consulta la información de descanso del transportista y ejecuta la REACTIVACIÓN AUTOMÁTICA
 * a 'disponible' si el tiempo de 8 horas ya transcurrió.
 */
export const getTransportistaDescansoInfo = async (
  userId: string
): Promise<DescansoInfo> => {
  // 1. Chequeo y reactivación automática si ya transcurrió el tiempo
  await query(
    `UPDATE transportista_profiles
     SET estado = 'disponible',
         descanso_inicio_at = NULL,
         descanso_fin_at = NULL
     WHERE user_id = $1 
       AND estado = 'descansando' 
       AND (descanso_fin_at IS NULL OR NOW() >= descanso_fin_at)`,
    [userId]
  )

  // 2. Consultar perfil
  const res = await query<TransportistaProfile>(
    `SELECT estado, descanso_inicio_at, descanso_fin_at
     FROM transportista_profiles
     WHERE user_id = $1`,
    [userId]
  )

  const profile = res.rows[0]
  const estado: TransportistaEstado = profile?.estado ?? 'disponible'
  const isDescansando = estado === 'descansando'

  let minutosRestantes = 0
  if (isDescansando && profile?.descanso_fin_at) {
    const finMs = new Date(profile.descanso_fin_at).getTime()
    const nowMs = Date.now()
    if (finMs > nowMs) {
      minutosRestantes = Math.ceil((finMs - nowMs) / (1000 * 60))
    }
  }

  const hh = Math.floor(minutosRestantes / 60)
  const mm = minutosRestantes % 60
  const hhFormatted = String(hh).padStart(2, '0')
  const mmFormatted = String(mm).padStart(2, '0')
  const horasFormatted = `${hhFormatted} h ${mmFormatted} min`

  return {
    estado,
    is_descansando: isDescansando,
    descanso_inicio_at: profile?.descanso_inicio_at ?? null,
    descanso_fin_at: profile?.descanso_fin_at ?? null,
    minutos_restantes: minutosRestantes,
    horas_restantes_formatted: horasFormatted,
  }
}

