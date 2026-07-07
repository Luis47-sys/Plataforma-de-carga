/**
 * CargaYa — DashboardLayout
 *
 * Layout principal del área privada.
 * Compone: Sidebar (izquierda) + [TopBar / contenido] (derecha).
 *
 * Gestiona:
 * - Estado de colapso del sidebar (desktop)
 * - Estado de apertura del sidebar (mobile)
 * - Scroll independiente del sidebar y el contenido
 */

import React, { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar          from './Sidebar'
import DashboardTopBar  from './DashboardTopBar'

const DashboardLayout: React.FC = () => {
  const [isCollapsed,   setIsCollapsed]   = useState(false)
  const [isMobileOpen,  setIsMobileOpen]  = useState(false)

  return (
    <div className="flex h-screen bg-neutral-50 overflow-hidden">

      {/* Sidebar */}
      <Sidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        onToggleCollapse={() => setIsCollapsed((v) => !v)}
      />

      {/* Main area: TopBar + scrollable content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <DashboardTopBar onMenuToggle={() => setIsMobileOpen((v) => !v)} />

        {/* Scrollable page content */}
        <main
          id="dashboard-content"
          className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
