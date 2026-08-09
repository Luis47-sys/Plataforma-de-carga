/**
 * CargaYa — Dashboard TopBar
 *
 * Barra superior del dashboard con:
 * - Botón hamburger (mobile)
 * - Breadcrumb / título de página
 * - Avatar + nombre + badge de rol + dropdown
 * - Centro de notificaciones (postulaciones + mensajes sin leer)
 */

import React, { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'
import { useNotificacionStore } from '@/store/notificacionStore'

const NOTIF_POLL_MS = 30_000

const timeAgo = (iso: string): string => {
  const diffMs = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diffMs / 60_000)
  if (min < 1)  return 'ahora'
  if (min < 60) return `hace ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `hace ${h} h`
  const d = Math.floor(h / 24)
  return `hace ${d} d`
}

const ROLE_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  empresa:       { label: 'Empresa',       bg: 'bg-blue-100',   text: 'text-blue-700' },
  transportista: { label: 'Transportista', bg: 'bg-green-100',  text: 'text-green-700' },
  admin:         { label: 'Admin',         bg: 'bg-purple-100', text: 'text-purple-700' },
}

const PAGE_TITLES: Record<string, string> = {
  [ROUTES.DASHBOARD_EMPRESA]:       'Dashboard',
  [ROUTES.DASHBOARD_TRANSPORTISTA]: 'Dashboard',
  [ROUTES.DASHBOARD_ADMIN]:         'Dashboard',
  [ROUTES.DASHBOARD_PERFIL]:        'Mi Perfil',
}

interface DashboardTopBarProps {
  onMenuToggle: () => void
}

const DashboardTopBar: React.FC<DashboardTopBarProps> = ({ onMenuToggle }) => {
  const { displayName, user, logout, isLoading } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const [menuOpen, setMenuOpen]   = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const { items: notifications, unreadCount, fetchNotificaciones } = useNotificacionStore()
  const pollRef = useRef<number | null>(null)

  useEffect(() => {
    void fetchNotificaciones()
    pollRef.current = window.setInterval(() => void fetchNotificaciones(), NOTIF_POLL_MS)
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [fetchNotificaciones])

  const pageTitle  = PAGE_TITLES[location.pathname] ?? 'Dashboard'
  const roleConfig = user ? ROLE_CONFIG[user.role] : null

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate(ROUTES.HOME)
  }

  const handleNotifClick = (link: string) => {
    setNotifOpen(false)
    navigate(link)
  }

  return (
    <header className="h-16 bg-white border-b border-neutral-100 flex items-center px-4 sm:px-6 gap-4 shrink-0 shadow-sm">

      {/* Hamburger — mobile only */}
      <button
        id="sidebar-toggle"
        onClick={onMenuToggle}
        className="md:hidden p-2 rounded-lg text-neutral-500 hover:bg-neutral-100 transition-colors"
        aria-label="Abrir menú"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* Page title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold text-neutral-800 truncate">{pageTitle}</h1>
        <p className="text-xs text-neutral-400 hidden sm:block">CargaYa Platform</p>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">

        {/* Notification bell */}
        <div className="relative">
          <button
            id="topbar-notif-bell"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative p-2 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-colors"
            aria-label="Notificaciones"
            aria-haspopup="true"
            aria-expanded={notifOpen}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full border border-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} aria-hidden="true" />
              <div
                role="menu"
                className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-white rounded-xl shadow-lg border border-neutral-100 py-1 z-20"
              >
                <div className="px-4 py-3 border-b border-neutral-50 flex items-center justify-between">
                  <p className="text-sm font-bold text-neutral-800">Notificaciones</p>
                  {unreadCount > 0 && (
                    <span className="text-xs text-neutral-400">{unreadCount} sin resolver</span>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-sm text-neutral-400 text-center">
                      No tienes notificaciones nuevas.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        role="menuitem"
                        onClick={() => handleNotifClick(n.link)}
                        className="w-full text-left px-4 py-3 hover:bg-neutral-50 transition-colors border-b border-neutral-50 last:border-b-0"
                      >
                        <p className="text-sm font-semibold text-neutral-800 truncate">{n.titulo}</p>
                        <p className="text-xs text-neutral-500 mt-0.5 line-clamp-2">{n.mensaje}</p>
                        <p className="text-[10px] text-neutral-400 mt-1">{timeAgo(n.created_at)}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            id="topbar-user-menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 rounded-xl pl-1 pr-3 py-1 hover:bg-neutral-100 transition-colors"
            aria-haspopup="true"
            aria-expanded={menuOpen}
          >
            {/* Avatar */}
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-sm font-bold shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </span>

            {/* Name + role */}
            <div className="hidden sm:flex flex-col items-start leading-none">
              <span className="text-sm font-semibold text-neutral-800 max-w-[120px] truncate">
                {displayName}
              </span>
              {roleConfig && (
                <span className={`mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${roleConfig.bg} ${roleConfig.text}`}>
                  {roleConfig.label}
                </span>
              )}
            </div>

            {/* Chevron */}
            <svg className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
              fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown */}
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden="true" />
              <div
                role="menu"
                className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-neutral-100 py-1 z-20"
              >
                {/* User info */}
                <div className="px-4 py-3 border-b border-neutral-50">
                  <p className="text-xs font-medium text-neutral-700 truncate">{displayName}</p>
                  <p className="text-xs text-neutral-400 truncate mt-0.5">{user?.email}</p>
                </div>

                {/* Links */}
                <div className="py-1">
                  <Link
                    to={ROUTES.DASHBOARD_PERFIL}
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 transition-colors no-underline"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>
                    </svg>
                    Mi Perfil
                  </Link>
                </div>

                {/* Logout */}
                <div className="border-t border-neutral-50 pt-1">
                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    disabled={isLoading}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
                    </svg>
                    {isLoading ? 'Cerrando...' : 'Cerrar sesión'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default DashboardTopBar
