/**
 * CargaYa — Configuración y validación de variables de entorno
 *
 * Lee process.env, valida que las variables críticas existan
 * y exporta un objeto tipado `env` para usar en toda la app.
 *
 * NUNCA accedas a process.env directamente fuera de este archivo.
 * Siempre importa desde aquí para tener tipado y validación.
 */

import dotenv from 'dotenv'
import path from 'path'

// Cargar .env desde la raíz del backend
dotenv.config({ path: path.resolve(__dirname, '../../.env') })

// ─── Tipos ────────────────────────────────────────────────────
interface EnvConfig {
  NODE_ENV: 'development' | 'staging' | 'production' | 'test'
  PORT: number
  // Database
  DB_HOST: string
  DB_PORT: number
  DB_NAME: string
  DB_USER: string
  DB_PASSWORD: string
  // CORS
  ALLOWED_ORIGINS: string[]
  // App
  API_VERSION: string
  // JWT
  JWT_SECRET: string
  JWT_EXPIRES_IN: string
  JWT_REFRESH_EXPIRES_IN: string
  BCRYPT_ROUNDS: number
}

// ─── Helpers de validación ───────────────────────────────────
const getRequiredEnv = (key: string): string => {
  const value = process.env[key]
  if (!value) {
    throw new Error(
      `[ENV] Variable requerida no encontrada: "${key}"\n` +
      `Copia backend/.env.example como backend/.env`
    )
  }
  return value
}

const getOptionalEnv = (key: string, defaultValue: string): string =>
  process.env[key] ?? defaultValue

// ─── Configuración exportada ──────────────────────────────────
export const env: EnvConfig = {
  NODE_ENV: (getOptionalEnv('NODE_ENV', 'development') as EnvConfig['NODE_ENV']),
  PORT: parseInt(getOptionalEnv('PORT', '3001'), 10),

  // Database
  DB_HOST:     getOptionalEnv('DB_HOST',     'localhost'),
  DB_PORT:     parseInt(getOptionalEnv('DB_PORT', '5432'), 10),
  DB_NAME:     getOptionalEnv('DB_NAME',     'cargaya_db'),
  DB_USER:     getOptionalEnv('DB_USER',     'cargaya'),
  DB_PASSWORD: getOptionalEnv('DB_PASSWORD', 'cargaya_dev_password'),

  // CORS: lista de orígenes permitidos separados por coma
  ALLOWED_ORIGINS: getOptionalEnv(
    'ALLOWED_ORIGINS',
    'http://localhost:5173,http://localhost:3000'
  ).split(',').map((o) => o.trim()),

  API_VERSION: getOptionalEnv('API_VERSION', 'v1'),

  // JWT — JWT_SECRET es requerido en todos los entornos
  JWT_SECRET:             getRequiredEnv('JWT_SECRET'),
  JWT_EXPIRES_IN:         getOptionalEnv('JWT_EXPIRES_IN',         '15m'),
  JWT_REFRESH_EXPIRES_IN: getOptionalEnv('JWT_REFRESH_EXPIRES_IN', '7d'),
  BCRYPT_ROUNDS:          parseInt(getOptionalEnv('BCRYPT_ROUNDS', '12'), 10),
}

export const isDevelopment = env.NODE_ENV === 'development'
export const isProduction  = env.NODE_ENV === 'production'
export const isTest        = env.NODE_ENV === 'test'
