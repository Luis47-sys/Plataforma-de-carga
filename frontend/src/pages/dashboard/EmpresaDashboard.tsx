/**
 * CargaYa — Dashboard Empresa
 *
 * Vista principal para usuarios con rol 'empresa'.
 * KPIs: Cargas publicadas, Transportistas contactados,
 *        Envíos completados, Gasto total.
 */

import React, { useEffect } from 'react'
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatCard      from '@/components/dashboard/StatCard'
import ActivityFeed  from '@/components/dashboard/ActivityFeed'
import QuickAction   from '@/components/dashboard/QuickAction'
import { useCargaStore } from '@/store/cargaStore'
import { ROUTES } from '@/utils/constants'
import type { ActivityItem } from '@/components/dashboard/ActivityFeed'

// ─── Íconos inline ────────────────────────────────────────────
const Ic = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

// Demo activity (se reemplaza con datos reales en Sprint 4)
const demoActivity: ActivityItem[] = [
  { id: '1', icon: '🎉', message: 'Cuenta creada exitosamente. ¡Bienvenido a CargaYa!', timestamp: 'Hoy', type: 'success' },
]

const EmpresaDashboard: React.FC = () => {
  const { cargas, meta, isLoading, fetchCargas } = useCargaStore()

  useEffect(() => {
    void fetchCargas({ limit: 5 })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Contar activas del resultado local
  const totalCargas  = meta.total
  const cargasActivas = cargas.filter((c) => c.estado === 'activa').length

  return (
  <div className="space-y-6 max-w-7xl mx-auto">

    {/* Welcome */}
    <WelcomeBanner />

    {/* KPIs */}
    <section aria-label="Indicadores principales">
      <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
        Indicadores
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Cargas publicadas"
          value={isLoading ? '—' : totalCargas}
          subtitle={`${cargasActivas} activas ahora`}
          icon={<Ic d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />}
          variant="blue"
          isLoading={isLoading}
          trend={totalCargas > 0 ? 'up' : 'neutral'}
          trendLabel={totalCargas > 0 ? `${totalCargas} total` : 'Sin cargas aún'}
        />
        <StatCard
          title="Transportistas contactados"
          value="0"
          subtitle="Disponible en Sprint 5"
          icon={<Ic d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />}
          variant="green"
        />
        <StatCard
          title="Envíos completados"
          value="0"
          subtitle="Disponible en Sprint 6"
          icon={<Ic d="M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3" />}
          variant="purple"
          trend="neutral"
          trendLabel="Sin historial"
        />
        <StatCard
          title="Gasto total"
          value="S/. 0"
          subtitle="Disponible en Sprint 7"
          icon={<Ic d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />}
          variant="amber"
        />
      </div>
    </section>

    {/* Acciones rápidas + Actividad */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* Acciones rápidas */}
      <section className="lg:col-span-1" aria-label="Acciones rápidas">
        <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
          Acciones rápidas
        </h2>
        <div className="space-y-3">
          <QuickAction
            icon={<Ic d="M12 5v14M5 12h14" />}
            label="Publicar carga"
            description="Anuncia tu mercancía para transportistas en ruta"
            href={ROUTES.DASHBOARD_CARGAS_NUEVA}
            colorClass="text-blue-600 bg-blue-50"
          />
          <QuickAction
            icon={<Ic d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />}
            label="Mis cargas"
            description="Ver y gestionar todas tus publicaciones"
            href={ROUTES.DASHBOARD_CARGAS}
            colorClass="text-brand-600 bg-brand-50"
          />
          <QuickAction
            icon={<Ic d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />}
            label="Ver transportistas"
            description="Explora transportistas disponibles en tu zona"
            href="#"
            locked
            colorClass="text-green-600 bg-green-50"
          />
          <QuickAction
            icon={<Ic d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8" />}
            label="Mis envíos activos"
            description="Revisa el estado de tus envíos en curso"
            href="#"
            locked
            colorClass="text-purple-600 bg-purple-50"
          />
        </div>
      </section>

      {/* Actividad */}
      <section className="lg:col-span-2" aria-label="Actividad reciente">
        <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
          Actividad reciente
        </h2>
        <ActivityFeed items={demoActivity} />
      </section>
    </div>

    {/* Estado de la cuenta */}
    <section aria-label="Estado de la cuenta">
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5">
        <h3 className="text-sm font-bold text-neutral-800 mb-4">Estado de tu cuenta</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Perfil creado',         ok: true,  detail: 'Información básica completada' },
            { label: 'Email verificado',       ok: false, detail: 'Pendiente de verificación' },
            { label: 'Primera carga',          ok: false, detail: 'Publica tu primera carga (Sprint 4)' },
          ].map((step) => (
            <div key={step.label} className="flex items-start gap-3 p-3 rounded-xl bg-neutral-50">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${step.ok ? 'bg-green-100 text-green-700' : 'bg-neutral-200 text-neutral-500'}`}>
                {step.ok ? '✓' : '○'}
              </span>
              <div>
                <p className="text-sm font-medium text-neutral-700">{step.label}</p>
                <p className="text-xs text-neutral-400 mt-0.5">{step.detail}</p>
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
