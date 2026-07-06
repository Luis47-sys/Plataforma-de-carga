/**
 * CargaYa — Cliente HTTP base (Axios)
 *
 * Configura una instancia de Axios centralizada con:
 * - Base URL del backend
 * - Timeout global
 * - Interceptor de request: agrega el token de auth automáticamente
 * - Interceptor de response: normaliza errores y maneja 401
 *
 * Todos los servicios del frontend importan esta instancia,
 * nunca crean sus propias instancias de Axios.
 */

import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { API, ENV, STORAGE_KEYS } from '@/utils/constants'
import type { ApiError } from '@/types'

// ─── Instancia base ───────────────────────────────────────────
const apiClient = axios.create({
  baseURL: `${ENV.API_BASE_URL}${API.BASE_PATH}`,
  timeout: API.TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// ─── Request interceptor ──────────────────────────────────────
// Agrega el token Bearer en cada request (cuando exista)
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => Promise.reject(error)
)

// ─── Response interceptor ─────────────────────────────────────
// Normaliza errores en un formato consistente (ApiError)
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const apiError: ApiError = {
      message: 'Error de conexión. Intenta nuevamente.',
      status: 0,
    }

    if (error.response) {
      // El servidor respondió con un status de error
      apiError.status = error.response.status
      apiError.message =
        (error.response.data as { message?: string })?.message ??
        `Error ${error.response.status}`

      // 401: token expirado → limpiar sesión (Auth se implementa en Sprint 2)
      if (error.response.status === 401) {
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
        // Redirect al login se manejará en Sprint 2
      }
    } else if (error.request) {
      // La request salió pero no hubo respuesta (timeout, red caída)
      apiError.message = 'Sin respuesta del servidor. Verifica tu conexión.'
      apiError.status = 0
    }

    return Promise.reject(apiError)
  }
)

export default apiClient
