import React, { useEffect, useState } from 'react'
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatCard from '@/components/dashboard/StatCard'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import QuickAction from '@/components/dashboard/QuickAction'
import apiClient from '@/services/api'
import { ROUTES } from '@/utils/constants'
import type { ActivityItem } from '@/components/dashboard/ActivityFeed'
import { Users, Building, Truck, Package, Shield, Settings, BarChart3 } from 'lucide-react'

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
  { id: '4', icon: '📦', message: 'Módulo de gestión de cargas y marketplace finalizado.', timestamp: 'Sprint 4', type: 'success' },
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
        setStats({ total_usuarios: 0, empresas: 0, transportistas: 0, cargas_activas: 0 })
      } finally {
        setIsLoading(false)
      }
    }
    void loadStats()
  }, [])

  return (
    <div className="space-y-6 max-w-7xl mx-auto py-2">

      {/* Welcome banner */}
      <WelcomeBanner />

      {/* KPIs Grid */}
      <section aria-label="Estadísticas del sistema">
        <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 font-display">
          Estadísticas operativas globales
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Total usuarios"
            value={isLoading ? '—' : (stats?.total_usuarios ?? 0)}
            subtitle="Cuentas activas registradas"
            icon={<Users className="w-5 h-5" />}
            variant="blue"
            isLoading={isLoading}
          />
          <StatCard
            title="Empresas"
            value={isLoading ? '—' : (stats?.empresas ?? 0)}
            subtitle="Generadores de carga"
            icon={<Building className="w-5 h-5" />}
            variant="purple"
            isLoading={isLoading}
          />
          <StatCard
            title="Transportistas"
            value={isLoading ? '—' : (stats?.transportistas ?? 0)}
            subtitle="Unidades verificadas"
            icon={<Truck className="w-5 h-5" />}
            variant="green"
            isLoading={isLoading}
          />
          <StatCard
            title="Cargas activas"
            value={isLoading ? '—' : (stats?.cargas_activas ?? 0)}
            subtitle="Publicaciones en marketplace"
            icon={<Package className="w-5 h-5" />}
            variant="amber"
            isLoading={isLoading}
          />
        </div>
      </section>

      {/* Acciones + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Acciones rápidas */}
        <section className="lg:col-span-1" aria-label="Gestión rápida">
          <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 font-display">
            Mantenimiento del sistema
          </h2>
          <div className="space-y-4">
            <QuickAction
              icon={<Users className="w-5 h-5" />}
              label="Gestionar usuarios"
              description="Moderar y activar cuentas registradas"
              href="#"
              locked
              colorClass="text-blue-600 bg-blue-50/50 border border-blue-200/20"
            />
            <QuickAction
              icon={<BarChart3 className="w-5 h-5" />}
              label="Ver estadísticas avanzadas"
              description="Reporte consolidado del crecimiento general"
              href={ROUTES.DASHBOARD_EJECUTIVO}
              colorClass="text-purple-600 bg-purple-50/50 border border-purple-200/20"
            />
            <QuickAction
              icon={<Settings className="w-5 h-5" />}
              label="Configuración de parámetros"
              description="Ajustar variables operativas de CargaYa"
              href="#"
              locked
              colorClass="text-neutral-600 bg-neutral-100/50 border border-neutral-300/20"
            />
          </div>
        </section>

        {/* Actividad */}
        <section className="lg:col-span-2" aria-label="Actividad del sistema">
          <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 font-display">
            Progreso del producto
          </h2>
          <ActivityFeed items={systemActivity} title="Sprints completados" />
        </section>
      </div>

      {/* Distribución */}
      <section aria-label="Distribución de usuarios">
        <div className="bg-white rounded-3xl border border-neutral-150 shadow-sm p-6">
          <h3 className="text-sm font-bold text-neutral-800 mb-4 font-display uppercase tracking-wider">Distribución por roles</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label:  'Administradores',
                count:  stats ? Math.max(0, stats.total_usuarios - stats.empresas - stats.transportistas) : 0,
                color:  'bg-purple-50 text-purple-700 border-purple-200/20',
                icon:   <Shield className="w-6 h-6" />,
              },
              {
                label:  'Empresas',
                count:  stats?.empresas ?? 0,
                color:  'bg-blue-50 text-blue-700 border-blue-200/20',
                icon:   <Building className="w-6 h-6" />,
              },
              {
                label:  'Transportistas',
                count:  stats?.transportistas ?? 0,
                color:  'bg-emerald-50 text-emerald-700 border-emerald-200/20',
                icon:   <Truck className="w-6 h-6" />,
              },
            ].map((item, idx) => (
              <div key={idx} className={`flex items-center gap-4 p-4 rounded-2xl border ${item.color}`}>
                <div className="p-3 rounded-xl bg-white/50 shadow-sm shrink-0">
                  {item.icon}
                </div>
                <div>
                  <p className="text-2xl font-black font-display leading-none tracking-tight">
                    {isLoading ? '—' : item.count}
                  </p>
                  <p className="text-xs font-bold text-neutral-600 mt-1 uppercase tracking-wider">{item.label}</p>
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
