/**
 * CargaYa — Auth Store (Zustand + persist)
 *
 * Maneja el estado global de autenticación:
 * - usuario actual, tokens, estado de carga
 * - persiste el token en localStorage automáticamente
 *
 * Sprint 2: login, logout, registro, refresco de sesión
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/utils/constants'
import * as authService from '@/services/authService'
import { resetAllStores } from './resetAllStores'
import type {
  User,
  AuthTokens,
  LoginPayload,
  RegisterPayload,
  EmpresaProfile,
  TransportistaProfile,
} from '@/types'

type AnyProfile = EmpresaProfile | TransportistaProfile

// ─── Estado ───────────────────────────────────────────────────
interface AuthState {
  user: User | null
  tokens: AuthTokens | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

// ─── Acciones ─────────────────────────────────────────────────
interface AuthActions {
  login:      (payload: LoginPayload)    => Promise<void>
  register:   (payload: RegisterPayload) => Promise<void>
  logout:     ()                         => Promise<void>
  clearError: ()                         => void
  setUser:    (user: User)               => void
  setProfile: (profile: AnyProfile)     => void
}

type AuthStore = AuthState & AuthActions

// ─── Store ────────────────────────────────────────────────────
export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // Estado inicial
      user: null,
      tokens: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // ── Login ──────────────────────────────────────────────
      login: async (payload) => {
        set({ isLoading: true, error: null })
        try {
          const { user, tokens } = await authService.login(payload)
          // Limpiar cualquier dato de dominio de una sesión anterior en este tab
          // antes de exponer el nuevo usuario (evita ver cargas/chats ajenos).
          resetAllStores()
          // Guardar accessToken para que apiClient lo use en interceptor
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, tokens.accessToken)
          set({ user, tokens, isAuthenticated: true, isLoading: false })
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error al iniciar sesión'
          set({ error: msg, isLoading: false })
          throw err
        }
      },

      // ── Registro ───────────────────────────────────────────
      register: async (payload) => {
        set({ isLoading: true, error: null })
        try {
          const { user, tokens } = await authService.register(payload)
          resetAllStores()
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, tokens.accessToken)
          set({ user, tokens, isAuthenticated: true, isLoading: false })
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Error al registrarse'
          set({ error: msg, isLoading: false })
          throw err
        }
      },

      // ── Logout ─────────────────────────────────────────────
      logout: async () => {
        set({ isLoading: true })
        try {
          await authService.logout()
        } catch {
          // Logout siempre limpia el estado local, incluso si falla la API
        } finally {
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
          resetAllStores()
          set({
            user: null,
            tokens: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          })
        }
      },

      clearError: () => set({ error: null }),
      setUser:    (user)    => set({ user }),
      setProfile: (profile) => set((s) => {
        if (!s.user) return {}
        return { user: { ...s.user, profile: profile as AnyProfile } }
      }),
    }),
    {
      name: 'cargaya-auth',
      // Solo persistir user y tokens (no estado de carga)
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
