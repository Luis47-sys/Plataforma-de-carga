import React, { useEffect, useState } from 'react'
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatCard from '@/components/dashboard/StatCard'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import QuickAction from '@/components/dashboard/QuickAction'
import { useCargaStore } from '@/store/cargaStore'
import { ROUTES } from '@/utils/constants'
import * as empresaResumenService from '@/services/empresaResumenService'
import type { EmpresaResumen } from '@/services/empresaResumenService'
import type { ActivityItem } from '@/components/dashboard/ActivityFeed'
import { Plus, Package, Users, Route, CheckCircle } from 'lucide-react'

const demoActivity: ActivityItem[] = [
  { id: '1', icon: '🎉', message: 'Cuenta de empresa creada exitosamente. ¡Bienvenido a CargaYa!', timestamp: 'Hoy', type: 'success' },
]

const formatSoles = (value: number): string =>
  `S/. ${value.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

const EmpresaDashboard: React.FC = () => {
  const { cargas, meta, isLoading, fetchCargas } = useCargaStore()
  const [resumen, setResumen] = useState<EmpresaResumen | null>(null)

  useEffect(() => {
    void fetchCargas({ limit: 5 })
    void empresaResumenService.getResumenEmpresa().then(setResumen).catch(() => {})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const totalCargas  = meta.total
  const cargasActivas = cargas.filter((c) => c.estado === 'activa').length

  return (
    <div className="space-y-6 max-w-7xl mx-auto py-2">

      {/* Welcome banner */}
      <WelcomeBanner />

      {/* KPIs Grid */}
      <section aria-label="Indicadores principales">
        <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 font-display">
          Indicadores de negocio
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Cargas publicadas"
            value={isLoading ? '—' : totalCargas}
            subtitle={`${cargasActivas} activas ahora`}
            icon={<Package className="w-5 h-5" />}
            variant="blue"
            isLoading={isLoading}
            trend={totalCargas > 0 ? 'up' : 'neutral'}
            trendLabel={totalCargas > 0 ? `${totalCargas} total` : 'Sin cargas'}
          />
          <StatCard
            title="Postulaciones pendientes"
            value={resumen === null ? '—' : resumen.postulaciones_pendientes}
            subtitle={resumen && resumen.postulaciones_pendientes > 0 ? 'Por revisar' : 'Sin postulaciones nuevas'}
            icon={<Users className="w-5 h-5" />}
            variant="green"
            isLoading={resumen === null}
          />
          <StatCard
            title="Viajes completados"
            value={resumen === null ? '—' : resumen.viajes_completados}
            subtitle={resumen && resumen.viajes_completados > 0 ? 'Entregas exitosas' : 'Sin historial'}
            icon={<Route className="w-5 h-5" />}
            variant="purple"
            trend={resumen && resumen.viajes_completados > 0 ? 'up' : 'neutral'}
            trendLabel={resumen && resumen.viajes_completados > 0 ? `${resumen.viajes_completados} total` : 'Sin historial'}
            isLoading={resumen === null}
          />
          <StatCard
            title="Gasto total"
            value={resumen === null ? '—' : formatSoles(resumen.gasto_total)}
            subtitle="Viajes completados"
            icon={<CheckCircle className="w-5 h-5" />}
            variant="amber"
            isLoading={resumen === null}
          />
        </div>
      </section>

      {/* Quick actions + Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Acciones rápidas */}
        <section className="lg:col-span-1" aria-label="Acciones rápidas">
          <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 font-display">
            Acciones rápidas
          </h2>
          <div className="space-y-4">
            <QuickAction
              icon={<Plus className="w-5 h-5" />}
              label="Publicar carga"
              description="Anuncia tu mercancía para transportistas en ruta"
              href={ROUTES.DASHBOARD_CARGAS_NUEVA}
              colorClass="text-blue-600 bg-blue-50/50 border border-blue-200/20"
            />
            <QuickAction
              icon={<Package className="w-5 h-5" />}
              label="Mis cargas"
              description="Ver y gestionar todas tus publicaciones"
              href={ROUTES.DASHBOARD_CARGAS}
              colorClass="text-brand-600 bg-brand-50/50 border border-brand-250/20"
            />
            <QuickAction
              icon={<Users className="w-5 h-5" />}
              label="Ver transportistas"
              description="Explora los transportistas registrados en la plataforma"
              href={ROUTES.DASHBOARD_TRANSPORTISTAS}
              colorClass="text-green-600 bg-green-50/50 border border-green-200/20"
            />
            <QuickAction
              icon={<Route className="w-5 h-5" />}
              label="Mis envíos activos"
              description="Revisa el estado de tus envíos en curso"
              href={ROUTES.DASHBOARD_VIAJES}
              colorClass="text-purple-600 bg-purple-50/50 border border-purple-200/20"
            />
          </div>
        </section>

        {/* Actividad */}
        <section className="lg:col-span-2" aria-label="Actividad reciente">
          <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 font-display">
            Actividad reciente
          </h2>
          <ActivityFeed items={demoActivity} />
        </section>
      </div>

      {/* Account state step card */}
      <section aria-label="Estado de la cuenta">
        <div className="bg-white rounded-3xl border border-neutral-150 shadow-sm p-6">
          <h3 className="text-sm font-bold text-neutral-800 mb-4 font-display uppercase tracking-wider">Estado de tu cuenta</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Perfil de Empresa creado', ok: true,  detail: 'Información básica completada' },
              { label: 'Verificación de RUC / DNI', ok: true, detail: 'Validado de forma automática' },
              { label: 'Primera carga publicada', ok: totalCargas > 0, detail: totalCargas > 0 ? '¡Primera carga publicada!' : 'Publica tu primera carga para comenzar' },
            ].map((step) => (
              <div key={step.label} className="flex items-start gap-3.5 p-4 rounded-2xl bg-neutral-50 border border-neutral-100">
                <span className={`w-6 h-6 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                  step.ok ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' : 'bg-neutral-200 text-neutral-500 border border-neutral-300/20'
                }`}>
                  {step.ok ? '✓' : '○'}
                </span>
                <div>
                  <p className="text-sm font-bold text-neutral-700">{step.label}</p>
                  <p className="text-xs text-neutral-500 mt-1 leading-normal">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default EmpresaDashboard
