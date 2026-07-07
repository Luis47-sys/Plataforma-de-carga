/**
 * CargaYa — ProtectedRoute
 *
 * HOC que protege rutas que requieren autenticación.
 * Redirige a /login si el usuario no está autenticado.
 * Soporta requiredRole para restricción adicional por rol.
 *
 * Uso:
 *   <Route path="/perfil" element={<ProtectedRoute><PerfilPage /></ProtectedRoute>} />
 *   <Route path="/admin"  element={<ProtectedRoute requiredRole="admin"><AdminPage /></ProtectedRoute>} />
 */

import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/utils/constants'
import type { UserRole } from '@/types'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole | UserRole[]
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  // No autenticado → redirige a login guardando la ruta de origen
  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  // Verificar rol requerido
  if (requiredRole) {
    const allowed = Array.isArray(requiredRole) ? requiredRole : [requiredRole]
    if (!allowed.includes(user.role)) {
      // Autenticado pero sin el rol correcto → redirige al home
      return <Navigate to={ROUTES.HOME} replace />
    }
  }

  return <>{children}</>
}

export default ProtectedRoute
