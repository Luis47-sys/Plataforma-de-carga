/**
 * CargaYa — Servicio de Autenticación
 *
 * Contiene toda la lógica de negocio relacionada con autenticación:
 * - Registro de usuarios (empresa / transportista)
 * - Login con JWT (access token + refresh token)
 * - Refresco de token
 * - Obtención del usuario autenticado
 *
 * Los controladores llaman a este servicio.
 * Este servicio llama al modelo User.
 * Separación clara: HTTP ← Controller ← Service ← Model ← DB
 */

import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import { createHttpError } from '../middleware/errorHandler'
import {
  findUserByEmail,
  findUserById,
  findUserWithProfile,
  createUser,
  createEmpresaProfile,
  createTransportistaProfile,
  updatePassword,
  type UserWithProfile,
} from '../models/User'
import type { UserRole } from '../types'

// ─── Interfaces del servicio ──────────────────────────────────

export interface RegisterEmpresaInput {
  email: string
  password: string
  role: 'empresa'
  razon_social: string
  ruc: string
  telefono?: string
  ciudad?: string
}

export interface RegisterTransportistaInput {
  email: string
  password: string
  role: 'transportista'
  nombre_completo: string
  dni: string
  telefono?: string
  ciudad?: string
  licencia?: string
}

export type RegisterInput = RegisterEmpresaInput | RegisterTransportistaInput

export interface LoginInput {
  email: string
  password: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresIn: string
}

export interface AuthResult {
  user: UserWithProfile
  tokens: AuthTokens
}

// ─── JWT helpers ──────────────────────────────────────────────

interface JwtPayload {
  sub: string     // user id
  email: string
  role: UserRole
  type: 'access' | 'refresh'
}

const signAccessToken = (payload: Omit<JwtPayload, 'type'>): string =>
  jwt.sign(
    { ...payload, type: 'access' },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
  )

const signRefreshToken = (payload: Omit<JwtPayload, 'type'>): string =>
  jwt.sign(
    { ...payload, type: 'refresh' },
    env.JWT_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions
  )

export const verifyToken = (token: string): JwtPayload => {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JwtPayload
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw createHttpError(401, 'Token expirado. Inicia sesión nuevamente.')
    }
    throw createHttpError(401, 'Token inválido.')
  }
}

const generateTokens = (userId: string, email: string, role: UserRole): AuthTokens => ({
  accessToken:  signAccessToken({ sub: userId, email, role }),
  refreshToken: signRefreshToken({ sub: userId, email, role }),
  expiresIn:    env.JWT_EXPIRES_IN,
})

// ─── Auth Service ─────────────────────────────────────────────

/**
 * Registra un nuevo usuario empresa o transportista.
 * Lanza 409 si el email ya existe.
 * Lanza 400 si faltan datos requeridos del perfil.
 */
export const register = async (input: RegisterInput): Promise<AuthResult> => {
  // Verificar email único
  const existing = await findUserByEmail(input.email)
  if (existing) {
    throw createHttpError(409, 'Este correo electrónico ya está registrado.')
  }

  // Hashear contraseña
  const password_hash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS)

  // Crear usuario
  const user = await createUser({
    email: input.email,
    password_hash,
    role: input.role,
  })

  // Crear perfil según rol
  try {
    if (input.role === 'empresa') {
      await createEmpresaProfile({
        user_id:      user.id,
        razon_social: input.razon_social,
        ruc:          input.ruc,
        telefono:     input.telefono,
        ciudad:       input.ciudad,
      })
    } else if (input.role === 'transportista') {
      await createTransportistaProfile({
        user_id:         user.id,
        nombre_completo: input.nombre_completo,
        dni:             input.dni,
        telefono:        input.telefono,
        ciudad:          input.ciudad,
        licencia:        input.licencia,
      })
    }
  } catch (err) {
    // 23505 = unique_violation (Postgres). El RUC/DNI ya está registrado por otra cuenta.
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === '23505') {
      const campo = input.role === 'empresa' ? 'RUC' : 'DNI'
      throw createHttpError(409, `El ${campo} ingresado ya está registrado por otra cuenta.`)
    }
    throw err
  }

  // Obtener usuario con perfil completo
  const userWithProfile = await findUserWithProfile(user.id)
  if (!userWithProfile) throw createHttpError(500, 'Error al obtener el perfil creado.')

  const tokens = generateTokens(user.id, user.email, user.role)

  return { user: userWithProfile, tokens }
}

/**
 * Autentica a un usuario con email y contraseña.
 * Lanza 401 si las credenciales son incorrectas.
 */
export const login = async (input: LoginInput): Promise<AuthResult> => {
  // Buscar usuario (incluye password_hash)
  const user = await findUserByEmail(input.email)

  // Comparar siempre (evitar timing attacks)
  const passwordMatch = user
    ? await bcrypt.compare(input.password, user.password_hash)
    : await bcrypt.compare(input.password, '$2b$12$invalidhashfortimingattackprevention')

  if (!user || !passwordMatch) {
    throw createHttpError(401, 'Correo o contraseña incorrectos.')
  }

  if (!user.is_active) {
    throw createHttpError(403, 'Tu cuenta está desactivada. Contacta al soporte.')
  }

  const userWithProfile = await findUserWithProfile(user.id)
  if (!userWithProfile) throw createHttpError(500, 'Error al obtener el perfil.')

  const tokens = generateTokens(user.id, user.email, user.role)

  return { user: userWithProfile, tokens }
}

/**
 * Refresca el access token usando un refresh token válido.
 * Lanza 401 si el refresh token es inválido o expirado.
 */
export const refreshAccessToken = async (refreshToken: string): Promise<AuthTokens> => {
  const payload = verifyToken(refreshToken)

  if (payload.type !== 'refresh') {
    throw createHttpError(401, 'Token de refresco inválido.')
  }

  // Verificar que el usuario sigue activo
  const user = await findUserById(payload.sub)
  if (!user || !user.is_active) {
    throw createHttpError(401, 'Usuario no encontrado o desactivado.')
  }

  return generateTokens(user.id, user.email, user.role)
}

/**
 * Retorna los datos del usuario autenticado con su perfil.
 */
export const getMe = async (userId: string): Promise<UserWithProfile> => {
  const user = await findUserWithProfile(userId)
  if (!user) throw createHttpError(404, 'Usuario no encontrado.')
  return user
}

/**
 * Cambia la contraseña del usuario autenticado, verificando la contraseña actual.
 */
export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> => {
  const user = await findUserById(userId)
  if (!user) throw createHttpError(404, 'Usuario no encontrado.')

  const match = await bcrypt.compare(currentPassword, user.password_hash)
  if (!match) throw createHttpError(401, 'La contraseña actual es incorrecta.')

  const password_hash = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS)
  await updatePassword(userId, password_hash)
}

import { tokenRevocationService } from './tokenRevocationService'

// ─── Token Blacklist / Revocación (C-02 Fix) ──────────────────

/**
 * Registra un token JWT en la lista de revocación (Blacklist).
 */
export const revokeToken = async (token: string): Promise<void> => {
  await tokenRevocationService.revokeToken(token)
}

/**
 * Verifica si un token JWT ha sido revocado (se encuentra en la blacklist).
 */
export const isTokenRevoked = async (token: string): Promise<boolean> => {
  return tokenRevocationService.isTokenRevoked(token)
}


