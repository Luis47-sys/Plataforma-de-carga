/**
 * CargaYa — Dashboard Administrador
 *
 * Vista principal para usuarios con rol 'admin'.
 * Consulta GET /api/v1/admin/stats para datos reales.
 * KPIs: Total usuarios, Empresas, Transportistas, Cargas activas.
 */

import React, { useEffect, useState } from 'react'
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatCard      from '@/components/dashboard/StatCard'
import ActivityFeed  from '@/components/dashboard/ActivityFeed'
import QuickAction   from '@/components/dashboard/QuickAction'
import apiClient     from '@/services/api'
import type { ActivityItem } from '@/components/dashboard/ActivityFeed'

const Ic = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

interface AdminStats {
  total_usuarios:  number
  empresas:        number
  transportistas:  number
  cargas_activas:  number
}

const systemActivity: ActivityItem[] = [
  { id: '1', icon: '🚀', message: 'CargaYa Platform inicializada correctamente.', timestamp: 'Sprint 1', type: 'success' },
  { id: '2', icon: '🔐', message: 'Sistema de autenticación JWT implementado.', timestamp: 'Sprint 2', type: 'success' },
  { id: '3', icon: '📊', message: 'Dashboards de usuario desplegados.', timestamp: 'Sprint 3', type: 'success' },
  { id: '4', icon: '📦', message: 'Módulo de cargas — próximamente.', timestamp: 'Sprint 4', type: 'info' },
]

const AdminDashboard: React.FC = () => {
  const [stats, setStats]       = useState<AdminStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const { data } = await apiClient.get<{ success: boolean; data: AdminStats }>('/admin/stats')
        setStats(data.data)
      } catch {
        // Si la DB no está disponible, mostramos ceros
        setStats({ total_usuarios: 0, empresas: 0, transportistas: 0, cargas_activas: 0 })
      } finally {
        setIsLoading(false)
      }
    }
    void loadStats()
  }, [])

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Welcome */}
      <WelcomeBanner />

      {/* KPIs */}
      <section aria-label="Estadísticas del sistema">
        <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
          Estadísticas del sistema
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total usuarios"
            value={isLoading ? '—' : (stats?.total_usuarios ?? 0)}
            subtitle="Cuentas activas en la plataforma"
            icon={<Ic d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />}
            variant="blue"
            isLoading={isLoading}
          />
          <StatCard
            title="Empresas"
            value={isLoading ? '—' : (stats?.empresas ?? 0)}
            subtitle="Empresas registradas"
            icon={<Ic d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />}
            variant="purple"
            isLoading={isLoading}
          />
          <StatCard
            title="Transportistas"
            value={isLoading ? '—' : (stats?.transportistas ?? 0)}
            subtitle="Transportistas registrados"
            icon={<Ic d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" />}
            variant="green"
            isLoading={isLoading}
          />
          <StatCard
            title="Cargas activas"
            value="0"
            subtitle="Disponible en Sprint 4"
            icon={<Ic d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />}
            variant="amber"
            trend="neutral"
            trendLabel="Sprint 4"
          />
        </div>
      </section>

      {/* Acciones + Timeline del proyecto */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-1" aria-label="Gestión rápida">
          <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
            Gestión rápida
          </h2>
          <div className="space-y-3">
            <QuickAction
              icon={<Ic d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />}
              label="Gestionar usuarios"
              description="Ver, editar y desactivar cuentas de usuario"
              href="#" locked
              colorClass="text-blue-600 bg-blue-50"
            />
            <QuickAction
              icon={<><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></>}
              label="Ver estadísticas"
              description="Métricas de uso y crecimiento de la plataforma"
              href="#" locked
              colorClass="text-purple-600 bg-purple-50"
            />
            <QuickAction
              icon={<Ic d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />}
              label="Configuración del sistema"
              description="Parámetros globales de la plataforma"
              href="#" locked
              colorClass="text-neutral-600 bg-neutral-100"
            />
          </div>
        </section>

        <section className="lg:col-span-2" aria-label="Actividad del sistema">
          <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
            Timeline del proyecto
          </h2>
          <ActivityFeed items={systemActivity} title="Sprints completados" />
        </section>
      </div>

      {/* Distribución de usuarios */}
      <section aria-label="Distribución de usuarios">
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-neutral-800 mb-4">Distribución de usuarios</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label:  'Administradores',
                count:  stats ? Math.max(0, stats.total_usuarios - stats.empresas - stats.transportistas) : 0,
                color:  'bg-purple-100 text-purple-700',
                icon:   '⚙️',
              },
              {
                label:  'Empresas',
                count:  stats?.empresas ?? 0,
                color:  'bg-blue-100 text-blue-700',
                icon:   '🏭',
              },
              {
                label:  'Transportistas',
                count:  stats?.transportistas ?? 0,
                color:  'bg-green-100 text-green-700',
                icon:   '🚛',
              },
            ].map((item) => (
              <div key={item.label} className={`flex items-center gap-4 p-4 rounded-xl ${item.color.split(' ')[0]}/20 border border-current/10`}>
                <span className="text-3xl">{item.icon}</span>
                <div>
                  <p className={`text-2xl font-bold font-display ${item.color.split(' ')[1]}`}>
                    {isLoading ? '—' : item.count}
                  </p>
                  <p className="text-xs font-medium text-neutral-600">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default AdminDashboard
