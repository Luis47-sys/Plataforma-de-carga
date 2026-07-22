import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/types'
import { 
  User, 
  UserPlus, 
  LayoutDashboard, 
  Package, 
  Truck, 
  MessageSquare, 
  BarChart3, 
  Navigation, 
  History, 
  ChevronLeft, 
  ChevronRight
} from 'lucide-react'

interface NavItem {
  label:    string
  href:     string
  icon:     React.ComponentType<any>
  locked?:  boolean
  badge?:   string
}

interface SidebarProps {
  isCollapsed: boolean
  isMobileOpen: boolean
  onCloseMobile: () => void
  onToggleCollapse: () => void
}

const getNavItems = (role: UserRole): NavItem[] => {
  const common: NavItem[] = [
    { label: 'Mi Perfil',     href: ROUTES.DASHBOARD_PERFIL,       icon: User },
    { label: 'Editar Perfil', href: ROUTES.DASHBOARD_EDITAR_PERFIL, icon: UserPlus },
  ]

  const byRole: Record<UserRole, NavItem[]> = {
    empresa: [
      { label: 'Inicio',            href: ROUTES.DASHBOARD_EMPRESA,   icon: LayoutDashboard },
      { label: 'Mis Cargas',        href: ROUTES.DASHBOARD_CARGAS,    icon: Package },
      { label: 'Viajes / Tracking', href: ROUTES.DASHBOARD_VIAJES,    icon: Truck },
      { label: 'Mensajes (Chat)',   href: ROUTES.DASHBOARD_CHAT,      icon: MessageSquare },
      { label: 'Dashboard Ejecutivo', href: ROUTES.DASHBOARD_EJECUTIVO, icon: BarChart3 },
      ...common,
    ],
    transportista: [
      { label: 'Inicio',            href: ROUTES.DASHBOARD_TRANSPORTISTA, icon: LayoutDashboard },
      { label: 'Marketplace',       href: ROUTES.DASHBOARD_MARKETPLACE,   icon: Package },
      { label: 'Mis Viajes',        href: ROUTES.DASHBOARD_VIAJES,        icon: Truck },
      { label: 'Mensajes (Chat)',   href: ROUTES.DASHBOARD_CHAT,          icon: MessageSquare },
      { label: 'Dashboard Ejecutivo', href: ROUTES.DASHBOARD_EJECUTIVO, icon: BarChart3 },
      { label: 'Mis Rutas',         href: ROUTES.DASHBOARD_RUTAS,         icon: Navigation },
      { label: 'Mi Vehículo',       href: ROUTES.DASHBOARD_VEHICULOS,     icon: Truck },
      { label: 'Historial',         href: ROUTES.DASHBOARD_HISTORIAL,     icon: History },
      ...common,
    ],
    admin: [
      { label: 'Inicio',              href: ROUTES.DASHBOARD_ADMIN,     icon: LayoutDashboard },
      { label: 'Dashboard Ejecutivo', href: ROUTES.DASHBOARD_EJECUTIVO, icon: BarChart3 },
      ...common,
    ],
  }

  return byRole[role] ?? common
}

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
    <div className="flex flex-col h-full bg-neutral-950 border-r border-neutral-800/40 text-neutral-400">
      {/* Brand logo */}
      <div className={`flex items-center gap-3 px-5 h-16 sm:h-20 border-b border-neutral-900 shrink-0 ${isCollapsed ? 'justify-center' : ''}`}>
        <span className="p-2 rounded-xl bg-gradient-to-r from-brand-600 to-emerald-600 text-white shrink-0 shadow-md shadow-brand-500/10">
          <Truck className="w-5 h-5" />
        </span>
        {!isCollapsed && (
          <span className="text-white font-display font-black text-xl tracking-tight">
            CargaYa
          </span>
        )}
      </div>

      {/* Nav list */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1.5 scrollbar-thin">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.href
          const isLocked = item.locked

          return (
            <div key={item.label} className="relative group">
              <Link
                to={isLocked ? '#' : item.href}
                onClick={isLocked ? (e) => e.preventDefault() : onCloseMobile}
                className={[
                  'flex items-center gap-3 rounded-xl px-3.5 py-3 transition-all duration-200 text-sm font-semibold relative',
                  isCollapsed ? 'justify-center' : '',
                  isActive
                    ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                    : isLocked
                      ? 'text-neutral-700 cursor-not-allowed'
                      : 'text-neutral-400 hover:bg-neutral-900/60 hover:text-white border border-transparent',
                ].join(' ')}
                aria-current={isActive ? 'page' : undefined}
                aria-disabled={isLocked}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-500 rounded-r-full" />
                )}

                <span className={`shrink-0 ${isActive ? 'text-brand-400' : 'text-neutral-400 group-hover:text-white transition-colors'}`}>
                  <Icon className="w-5 h-5" />
                </span>

                {!isCollapsed && (
                  <span className="flex-1 truncate">{item.label}</span>
                )}
                {!isCollapsed && item.badge && (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-400 shrink-0">
                    {item.badge}
                  </span>
                )}
              </Link>

              {/* Tooltip on collapse */}
              {isCollapsed && (
                <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 z-50
                  px-3 py-1.5 bg-neutral-900 text-white text-xs font-bold rounded-xl whitespace-nowrap
                  opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-200 shadow-xl border border-neutral-800">
                  {item.label}
                  {item.badge && <span className="ml-1.5 text-brand-400 font-bold">({item.badge})</span>}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="hidden md:flex shrink-0 border-t border-neutral-900 p-3">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-neutral-500 hover:text-white hover:bg-neutral-900 transition-all text-sm font-bold"
          aria-label={isCollapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
        >
          <span className="shrink-0">
            {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </span>
          {!isCollapsed && <span>Colapsar menú</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Sidebar Desktop */}
      <aside
        className={[
          'hidden md:flex flex-col shrink-0 border-r border-neutral-800/25 h-screen sticky top-0 transition-all duration-300 ease-in-out',
          isCollapsed ? 'w-[80px]' : 'w-64',
        ].join(' ')}
        aria-label="Menú principal"
      >
        {sidebarContent}
      </aside>

      {/* Sidebar Mobile Overlay */}
      {isMobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col md:hidden
              animate-in slide-in-from-left duration-300 shadow-2xl"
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
