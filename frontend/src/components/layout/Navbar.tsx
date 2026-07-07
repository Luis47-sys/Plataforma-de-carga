/**
 * CargaYa — Navbar
 *
 * Barra de navegación responsiva con:
 * - Logo y nombre de la plataforma
 * - Estado dinámico: anónimo ↔ autenticado
 * - Badge de rol (empresa / transportista / admin)
 * - Menú de usuario con logout
 */

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/common'

const ROLE_DASHBOARD: Record<string, string> = {
  empresa:       ROUTES.DASHBOARD_EMPRESA,
  transportista: ROUTES.DASHBOARD_TRANSPORTISTA,
  admin:         ROUTES.DASHBOARD_ADMIN,
}

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  empresa:       { label: 'Empresa',       color: 'bg-blue-100 text-blue-700' },
  transportista: { label: 'Transportista', color: 'bg-green-100 text-green-700' },
  admin:         { label: 'Admin',         color: 'bg-purple-100 text-purple-700' },
}

const TruckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
)

const Navbar: React.FC = () => {
  const { isAuthenticated, displayName, user, logout, isLoading } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate(ROUTES.HOME)
  }

  const roleInfo = user ? ROLE_LABELS[user.role] : null

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-neutral-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo — redirige al dashboard si está autenticado */}
          <Link
            to={isAuthenticated && user ? (ROLE_DASHBOARD[user.role] ?? ROUTES.HOME) : ROUTES.HOME}
            className="flex items-center gap-2 font-bold text-xl text-brand-600 hover:text-brand-700 transition-colors"
          >
            <span className="text-brand-500"><TruckIcon /></span>
            <span className="font-display">CargaYa</span>
          </Link>

          {/* Acciones */}
          <div className="flex items-center gap-3">
            {!isAuthenticated ? (
              // ── No autenticado: botones de auth ──────────────
              <>
                <Link to={ROUTES.LOGIN}>
                  <Button variant="ghost" size="sm">Iniciar sesión</Button>
                </Link>
                <Link to={ROUTES.REGISTER}>
                  <Button variant="primary" size="sm">Registrarse</Button>
                </Link>
              </>
            ) : (
              // ── Autenticado: menú de usuario ──────────────────
              <div className="relative">
                <button
                  id="user-menu-button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 rounded-full pl-2 pr-3 py-1.5 hover:bg-neutral-100 transition-colors"
                  aria-haspopup="true"
                  aria-expanded={menuOpen}
                >
                  {/* Avatar */}
                  <span className="w-8 h-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-semibold">
                    {displayName.charAt(0).toUpperCase()}
                  </span>

                  {/* Nombre + Badge rol */}
                  <div className="hidden sm:flex flex-col items-start">
                    <span className="text-sm font-medium text-neutral-800 leading-tight max-w-[140px] truncate">
                      {displayName}
                    </span>
                    {roleInfo && (
                      <span className={`text-[10px] font-semibold px-1.5 py-0 rounded-full ${roleInfo.color}`}>
                        {roleInfo.label}
                      </span>
                    )}
                  </div>

                  {/* Chevron */}
                  <svg
                    className={`w-4 h-4 text-neutral-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown */}
                {menuOpen && (
                  <>
                    {/* Overlay para cerrar al click fuera */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div
                      role="menu"
                      className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-neutral-100 py-1 z-20 animate-in fade-in slide-in-from-top-2 duration-150"
                    >
                      {/* Info del usuario */}
                      <div className="px-4 py-3 border-b border-neutral-50">
                        <p className="text-xs text-neutral-400 truncate">{user?.email}</p>
                      </div>

                       {/* Perfil (Sprint 3) */}
                       <div className="py-1">
                         <Link
                           to={ROUTES.DASHBOARD_PERFIL}
                           onClick={() => setMenuOpen(false)}
                           className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 no-underline transition-colors"
                         >
                           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/></svg>
                           Mi Perfil
                         </Link>
                       </div>

                      {/* Logout */}
                      <div className="border-t border-neutral-50 pt-1">
                        <button
                          role="menuitem"
                          onClick={handleLogout}
                          disabled={isLoading}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        >
                          {isLoading ? 'Cerrando sesión...' : '🚪 Cerrar sesión'}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
