import React, { useEffect, useState } from 'react'
import WelcomeBanner from '@/components/dashboard/WelcomeBanner'
import StatCard from '@/components/dashboard/StatCard'
import ActivityFeed from '@/components/dashboard/ActivityFeed'
import QuickAction from '@/components/dashboard/QuickAction'
import RestCountdownCard from '@/components/common/RestCountdownCard'
import { getDescansoInfo } from '@/services/perfilService'
import * as transportistaResumenService from '@/services/transportistaResumenService'
import type { TransportistaResumen } from '@/services/transportistaResumenService'
import type { ActivityItem } from '@/components/dashboard/ActivityFeed'
import { useAuth } from '@/hooks/useAuth'
import { useRutaStore } from '@/store/rutaStore'
import { useVehiculoStore, selectPrincipal } from '@/store/vehiculoStore'
import { ROUTES } from '@/utils/constants'
import type { TransportistaProfile, DescansoInfo } from '@/types'
import { Plus, Search, Truck, Star, Route, Calendar, Award } from 'lucide-react'

const formatSoles = (value: number): string =>
  `S/. ${value.toLocaleString('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`

const demoActivity: ActivityItem[] = [
  { id: '1', icon: '🎉', message: '¡Bienvenido a CargaYa! Tu cuenta de transportista ha sido creada.', timestamp: 'Hoy', type: 'success' },
]

const TransportistaDashboard: React.FC = () => {
  const { user } = useAuth()
  const profile = user?.profile as TransportistaProfile | null

  const { meta: rutaMeta, isLoading: rutasLoading, fetchRutas } = useRutaStore()
  const { vehiculos, isLoading: vLoading, fetchVehiculos } = useVehiculoStore()
  const principal = useVehiculoStore(selectPrincipal)
  const [descansoInfo, setDescansoInfo] = useState<DescansoInfo | null>(null)
  const [resumen, setResumen] = useState<TransportistaResumen | null>(null)

  const loadDescanso = async () => {
    try {
      const info = await getDescansoInfo()
      setDescansoInfo(info)
    } catch {
      // Ignore
    }
  }

  useEffect(() => {
    void fetchRutas({ estado: 'disponible' })
    void fetchVehiculos()
    void loadDescanso()
    void transportistaResumenService.getResumenTransportista().then(setResumen).catch(() => {})
  }, []) // eslint-disable-line

  return (
    <div className="space-y-6 max-w-7xl mx-auto py-2">

      {/* Welcome banner */}
      <WelcomeBanner />

      {/* Mandatory rest time countdown banner */}
      {descansoInfo && (
        <RestCountdownCard descansoInfo={descansoInfo} onExpired={loadDescanso} />
      )}

      {/* KPIs Grid */}
      <section aria-label="Indicadores principales">
        <h2 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-4 font-display">
          Resumen operativo
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Mis rutas publicadas"
            value={rutasLoading ? '—' : rutaMeta.total}
            subtitle={principal ? `Vehículo activo: ${principal.placa}` : 'Sin vehículo asignado'}
            icon={<Route className="w-5 h-5" />}
            variant="green"
            isLoading={rutasLoading}
            trend={rutaMeta.total > 0 ? 'up' : 'neutral'}
            trendLabel={rutaMeta.total > 0 ? `${rutaMeta.total} rutas` : 'Sin rutas'}
          />
          <StatCard
            title="Viajes en curso"
            value={resumen === null ? '—' : resumen.viajes_en_curso}
            subtitle={resumen && resumen.viajes_en_curso > 0 ? 'En camino' : 'Sin viajes activos'}
            icon={<Truck className="w-5 h-5" />}
            variant="blue"
            isLoading={resumen === null}
          />
          <StatCard
            title="Viajes completados"
            value={resumen === null ? '—' : resumen.viajes_completados}
            subtitle={resumen && resumen.viajes_completados > 0 ? 'Entregas exitosas' : 'Sin historial'}
            icon={<Award className="w-5 h-5" />}
            variant="purple"
            trend={resumen && resumen.viajes_completados > 0 ? 'up' : 'neutral'}
            trendLabel={resumen && resumen.viajes_completados > 0 ? `${resumen.viajes_completados} total` : 'Sin historial'}
            isLoading={resumen === null}
          />
          <StatCard
            title="Ganancias totales"
            value={resumen === null ? '—' : formatSoles(resumen.ganancias_totales)}
            subtitle="Viajes completados"
            icon={<Star className="w-5 h-5" />}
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
              label="Publicar ruta de retorno"
              description="Anuncia tu retorno para cargas compatibles"
              href={ROUTES.DASHBOARD_RUTAS_NUEVA}
              colorClass="text-green-600 bg-green-50/50 border border-green-200/20"
            />
            <QuickAction
              icon={<Search className="w-5 h-5" />}
              label="Explorar cargas"
              description="Busca cargas disponibles en el marketplace"
              href={ROUTES.DASHBOARD_MARKETPLACE}
              colorClass="text-emerald-600 bg-emerald-50/50 border border-emerald-200/20"
            />
            <QuickAction
              icon={<Truck className="w-5 h-5" />}
              label="Mi vehículo"
              description={principal ? `${principal.marca} ${principal.modelo} (${principal.placa})` : 'Registra tu unidad'}
              href={ROUTES.DASHBOARD_VEHICULOS}
              colorClass="text-blue-600 bg-blue-50/50 border border-blue-200/20"
            />
            <QuickAction
              icon={<Calendar className="w-5 h-5" />}
              label="Mis ofertas activas"
              description="Ver postulaciones enviadas y estados"
              href={ROUTES.DASHBOARD_OFERTAS}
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

      {/* Información del perfil */}
      <section aria-label="Información del transportista">
        <div className="bg-white rounded-3xl border border-neutral-150 shadow-sm p-6">
          <h3 className="text-sm font-bold text-neutral-800 mb-4 font-display uppercase tracking-wider">Información operativa</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Perfil de conductor creado', ok: true, detail: profile?.nombre_completo ?? 'Nombre verificado' },
              { label: 'Vehículo principal registrado', ok: !vLoading && vehiculos.length > 0, detail: principal ? `${principal.marca} ${principal.modelo} (${principal.placa})` : 'Registra tu vehículo' },
              { label: 'Primera ruta publicada', ok: rutaMeta.total > 0, detail: rutaMeta.total > 0 ? 'Rutas de retorno listas' : 'Publica tu primera ruta para recibir ofertas' },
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

          {/* Licencia badge */}
          {profile?.licencia && (
            <div className="mt-5 flex items-center gap-3 p-4 bg-emerald-50/50 border border-emerald-200/20 rounded-2xl">
              <span className="text-2xl">🪪</span>
              <div>
                <p className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider font-display">Licencia de conducir verificada</p>
                <p className="text-sm font-semibold text-emerald-700 mt-0.5">{profile.licencia}</p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default TransportistaDashboard
