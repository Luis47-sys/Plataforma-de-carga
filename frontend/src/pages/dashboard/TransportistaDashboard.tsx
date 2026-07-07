/**
 * CargaYa — Dashboard Transportista
 *
 * Vista principal para usuarios con rol 'transportista'.
 * KPIs: Rutas disponibles, Ofertas recibidas,
 *        Viajes completados, Ingresos totales.
 */

import React from 'react'
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatCard      from '@/components/dashboard/StatCard'
import ActivityFeed  from '@/components/dashboard/ActivityFeed'
import QuickAction   from '@/components/dashboard/QuickAction'
import type { ActivityItem } from '@/components/dashboard/ActivityFeed'
import { useAuth } from '@/hooks/useAuth'
import type { TransportistaProfile } from '@/types'

const Ic = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const demoActivity: ActivityItem[] = [
  { id: '1', icon: '🎉', message: '¡Bienvenido a CargaYa! Tu cuenta de transportista ha sido creada.', timestamp: 'Hoy', type: 'success' },
]

const TransportistaDashboard: React.FC = () => {
  const { user } = useAuth()
  const profile = user?.profile as TransportistaProfile | null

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
            title="Rutas disponibles"
            value="0"
            subtitle="Disponible en Sprint 4"
            icon={<><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg></>}
            variant="green"
            trend="neutral"
            trendLabel="Sin rutas aún"
          />
          <StatCard
            title="Ofertas recibidas"
            value="0"
            subtitle="Disponible en Sprint 5"
            icon={<Ic d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />}
            variant="blue"
          />
          <StatCard
            title="Viajes completados"
            value="0"
            subtitle="Disponible en Sprint 6"
            icon={<Ic d="M1 3h15v13H1zM16 8h4l3 3v5h-7V8z" />}
            variant="purple"
            trend="neutral"
            trendLabel="Sin viajes aún"
          />
          <StatCard
            title="Ingresos totales"
            value="S/. 0"
            subtitle="Disponible en Sprint 7"
            icon={<Ic d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />}
            variant="amber"
          />
        </div>
      </section>

      {/* Acciones + Actividad */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-1" aria-label="Acciones rápidas">
          <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
            Acciones rápidas
          </h2>
          <div className="space-y-3">
            <QuickAction
              icon={<Ic d="M12 5v14M5 12h14" />}
              label="Publicar ruta de retorno"
              description="Indica tu ruta y encuentra cargas compatibles"
              href="#" locked
              colorClass="text-green-600 bg-green-50"
            />
            <QuickAction
              icon={<Ic d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />}
              label="Explorar cargas"
              description="Busca cargas disponibles en tu ruta de retorno"
              href="#" locked
              colorClass="text-blue-600 bg-blue-50"
            />
            <QuickAction
              icon={<Ic d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8" />}
              label="Mis ofertas activas"
              description="Revisa ofertas recibidas de empresas"
              href="#" locked
              colorClass="text-purple-600 bg-purple-50"
            />
          </div>
        </section>

        <section className="lg:col-span-2" aria-label="Actividad reciente">
          <h2 className="text-sm font-bold text-neutral-500 uppercase tracking-wider mb-3">
            Actividad reciente
          </h2>
          <ActivityFeed items={demoActivity} />
        </section>
      </div>

      {/* Mi vehículo / Datos del perfil */}
      <section aria-label="Información del transportista">
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-neutral-800 mb-4">Información del perfil</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Perfil creado',        ok: true,  detail: profile?.nombre_completo ?? 'Nombre registrado' },
              { label: 'Email verificado',      ok: false, detail: 'Pendiente de verificación' },
              { label: 'Primera ruta publicada', ok: false, detail: 'Disponible en Sprint 4' },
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

          {/* Licencia info */}
          {profile?.licencia && (
            <div className="mt-4 flex items-center gap-2 p-3 bg-green-50 rounded-xl">
              <span className="text-green-600">🪪</span>
              <div>
                <p className="text-xs font-semibold text-green-700">Licencia registrada</p>
                <p className="text-xs text-green-600">{profile.licencia}</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default TransportistaDashboard
