/**
 * CargaYa — Hook useAuth
 *
 * Abstracción sobre el authStore que expone helpers de roles
 * y el display name del usuario para los componentes.
 *
 * Uso:
 *   const { user, isEmpresa, displayName, logout } = useAuth()
 */

import { useAuthStore } from '@/store/authStore'
import type { EmpresaProfile, TransportistaProfile } from '@/types'

export const useAuth = () => {
  const store = useAuthStore()

  /** Nombre visible del usuario según su rol y perfil */
  const displayName = (() => {
    if (!store.user) return ''
    const profile = store.user.profile
    if (store.user.role === 'empresa' && profile) {
      return (profile as EmpresaProfile).razon_social
    }
    if (store.user.role === 'transportista' && profile) {
      return (profile as TransportistaProfile).nombre_completo
    }
    // Admin u otros roles: mostrar email
    return store.user.email.split('@')[0]
  })()

  return {
    ...store,
    displayName,
    isEmpresa:        store.user?.role === 'empresa',
    isTransportista:  store.user?.role === 'transportista',
    isAdmin:          store.user?.role === 'admin',
  }
}
