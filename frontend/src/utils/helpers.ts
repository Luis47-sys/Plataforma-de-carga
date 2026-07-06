/**
 * CargaYa — Funciones utilitarias genéricas
 *
 * Helpers puros (sin side-effects) reutilizables en toda la aplicación.
 * Cada función tiene una sola responsabilidad (SRP).
 */

// ─── String utilities ─────────────────────────────────────────

/**
 * Capitaliza la primera letra de un string.
 * @example capitalize('hola mundo') → 'Hola mundo'
 */
export const capitalize = (str: string): string =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()

/**
 * Trunca un string a una longitud máxima y agrega ellipsis.
 * @example truncate('texto largo', 5) → 'texto...'
 */
export const truncate = (str: string, maxLength: number): string =>
  str.length <= maxLength ? str : `${str.slice(0, maxLength)}...`

// ─── Number utilities ─────────────────────────────────────────

/**
 * Formatea un número como moneda peruana (PEN).
 * @example formatCurrency(1500) → 'S/ 1,500.00'
 */
export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
  }).format(amount)

/**
 * Formatea un número con separadores de miles.
 * @example formatNumber(1500000) → '1,500,000'
 */
export const formatNumber = (value: number): string =>
  new Intl.NumberFormat('es-PE').format(value)

// ─── Date utilities ───────────────────────────────────────────

/**
 * Formatea una fecha a formato legible en español.
 * @example formatDate('2024-05-20') → '20 de mayo de 2024'
 */
export const formatDate = (date: string | Date): string =>
  new Intl.DateTimeFormat('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))

/**
 * Formatea una fecha a formato corto.
 * @example formatDateShort('2024-05-20') → '20/05/2024'
 */
export const formatDateShort = (date: string | Date): string =>
  new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))

// ─── Object utilities ─────────────────────────────────────────

/**
 * Elimina las propiedades con valores undefined o null de un objeto.
 */
export const cleanObject = <T extends Record<string, unknown>>(obj: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== null)
  ) as Partial<T>

// ─── Validation utilities ─────────────────────────────────────

/**
 * Verifica si un string es un email válido.
 */
export const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

/**
 * Verifica si un string tiene mínimo N caracteres.
 */
export const hasMinLength = (str: string, min: number): boolean =>
  str.trim().length >= min
