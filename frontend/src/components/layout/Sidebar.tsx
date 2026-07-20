/**
 * CargaYa — Sidebar del Dashboard
 *
 * Sidebar colapsable con navegación basada en rol.
 * - Expandido: 256px con labels
 * - Colapsado: 72px solo íconos con tooltips
 * - Items bloqueados muestran badge "Próximamente"
 * - Responsive: en mobile se muestra como overlay
 */

import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/types'

// ─── Types ────────────────────────────────────────────────────
interface NavItem {
  label:    string
  href:     string
  icon:     React.ReactNode
  locked?:  boolean
  badge?:   string
}

interface SidebarProps {
  isCollapsed: boolean
  isMobileOpen: boolean
  onCloseMobile: () => void
  onToggleCollapse: () => void
}

// ─── Icons ────────────────────────────────────────────────────
const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const icons = {
  dashboard:     <Icon d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  cargas:        <Icon d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />,
  rutas:         <><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></>,
  perfil:        <Icon d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />,
  envios:        <Icon d="M5 12H1l9-9 9 9h-4v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7z" />,
  ofertas:       <Icon d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
  usuarios:      <Icon d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />,
  estadisticas:  <><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></>,
  collapse:      <Icon d="M15 18l-6-6 6-6" />,
  expand:        <Icon d="M9 18l6-6-6-6" />,
  truck:         <><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg></>,
  chat:          <><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></>,
}

// ─── Navigation config por rol ────────────────────────────────
const getNavItems = (role: UserRole): NavItem[] => {
  const common: NavItem[] = [
    { label: 'Mi Perfil',     href: ROUTES.DASHBOARD_PERFIL,       icon: icons.perfil  },
    { label: 'Editar Perfil', href: ROUTES.DASHBOARD_EDITAR_PERFIL, icon: icons.perfil  },
  ]

  const byRole: Record<UserRole, NavItem[]> = {
    empresa: [
      { label: 'Inicio',            href: ROUTES.DASHBOARD_EMPRESA,   icon: icons.dashboard },
      { label: 'Mis Cargas',        href: ROUTES.DASHBOARD_CARGAS,    icon: icons.cargas    },
      { label: 'Viajes / Tracking', href: ROUTES.DASHBOARD_VIAJES,    icon: icons.truck     },
      { label: 'Mensajes (Chat)',   href: ROUTES.DASHBOARD_CHAT,      icon: icons.chat      },
      { label: 'Dashboard Ejecutivo', href: ROUTES.DASHBOARD_EJECUTIVO, icon: icons.estadisticas },
      ...common,
    ],
    transportista: [
      { label: 'Inicio',            href: ROUTES.DASHBOARD_TRANSPORTISTA, icon: icons.dashboard },
      { label: 'Marketplace',       href: ROUTES.DASHBOARD_MARKETPLACE,   icon: icons.cargas    },
      { label: 'Mis Viajes',        href: ROUTES.DASHBOARD_VIAJES,        icon: icons.truck     },
      { label: 'Mensajes (Chat)',   href: ROUTES.DASHBOARD_CHAT,          icon: icons.chat      },
      { label: 'Dashboard Ejecutivo', href: ROUTES.DASHBOARD_EJECUTIVO, icon: icons.estadisticas },
      { label: 'Mis Rutas',         href: ROUTES.DASHBOARD_RUTAS,         icon: icons.rutas     },
      { label: 'Mi Vehículo',       href: ROUTES.DASHBOARD_VEHICULOS,     icon: icons.truck     },
      { label: 'Historial',         href: ROUTES.DASHBOARD_HISTORIAL,     icon: icons.ofertas   },
      ...common,
    ],

    admin: [
      { label: 'Inicio',              href: ROUTES.DASHBOARD_ADMIN,     icon: icons.dashboard },
      { label: 'Dashboard Ejecutivo', href: ROUTES.DASHBOARD_EJECUTIVO, icon: icons.estadisticas },
      ...common,
    ],
  }


  return byRole[role] ?? common
}

// ─── Sidebar Component ────────────────────────────────────────
const Sidebar: React.FC<SidebarProps> = ({
  isCollapsed,
  isMobileOpen,
  onCloseMobile,
  onToggleCollapse,
}) => {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) return null

  const navItems = getNavItems(user.role)

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* ── Logo ── */}
      <div className={`flex items-center gap-3 px-4 h-16 border-b border-white/10 shrink-0 ${isCollapsed ? 'justify-center' : ''}`}>
        <span className="text-white shrink-0">{icons.truck}</span>
        {!isCollapsed && (
          <span className="text-white font-display font-bold text-lg tracking-tight">
            CargaYa
          </span>
        )}
      </div>

      {/* ── Nav Items ── */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href
          const isLocked = item.locked

          return (
            <div key={item.label} className="relative group">
              <Link
                to={isLocked ? '#' : item.href}
                onClick={isLocked ? (e) => e.preventDefault() : onCloseMobile}
                className={[
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-150',
                  'text-sm font-medium',
                  isCollapsed ? 'justify-center' : '',
                  isActive
                    ? 'bg-white/15 text-white shadow-sm'
                    : isLocked
                      ? 'text-white/30 cursor-not-allowed'
                      : 'text-white/70 hover:bg-white/10 hover:text-white',
                ].join(' ')}
                aria-current={isActive ? 'page' : undefined}
                aria-disabled={isLocked}
              >
                {/* Active indicator */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white rounded-r-full" />
                )}

                {/* Icon */}
                <span className={`shrink-0 ${isActive ? 'text-white' : ''}`}>
                  {item.icon}
                </span>

                {/* Label + badge */}
                {!isCollapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}
                {!isCollapsed && item.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-white/50 shrink-0">
                    {item.badge}
                  </span>
                )}
              </Link>

              {/* Tooltip en modo colapsado */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 z-50
                  px-2.5 py-1 bg-neutral-900 text-white text-xs rounded-lg whitespace-nowrap
                  opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity shadow-lg">
                  {item.label}
                  {item.badge && <span className="ml-1.5 text-neutral-400">({item.badge})</span>}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* ── Toggle Collapse (solo desktop) ── */}
      <div className="hidden md:flex shrink-0 border-t border-white/10 p-2">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-all text-sm font-medium"
          aria-label={isCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
        >
          <span className="shrink-0">
            {isCollapsed ? icons.expand : icons.collapse}
          </span>
          {!isCollapsed && <span>Colapsar</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* ── Sidebar Desktop ── */}
      <aside
        className={[
          'hidden md:flex flex-col shrink-0',
          'bg-gradient-to-b from-brand-800 to-brand-900',
          'transition-all duration-300 ease-in-out',
          'h-screen sticky top-0',
          isCollapsed ? 'w-[72px]' : 'w-64',
        ].join(' ')}
        aria-label="Menú principal"
      >
        {sidebarContent}
      </aside>

      {/* ── Sidebar Mobile Overlay ── */}
      {isMobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col md:hidden
              bg-gradient-to-b from-brand-800 to-brand-900
              animate-in slide-in-from-left duration-300"
            aria-label="Menú principal"
          >
            {sidebarContent}
          </aside>
        </>
      )}
    </>
  )
}

export default Sidebar
