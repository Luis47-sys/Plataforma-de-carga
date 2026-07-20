import React, { useEffect } from 'react'
import { useDashboardEjecutivoStore } from '@/store/dashboardEjecutivoStore'
import KpiCardGrid from '@/components/dashboard/KpiCardGrid'
import ResumenOperativoBar from '@/components/dashboard/ResumenOperativoBar'
import ChartsSection from '@/components/dashboard/ChartsSection'
import RankingsSection from '@/components/dashboard/RankingsSection'
import { Alert } from '@/components/common'
import type { PeriodoFiltro } from '@/types'

export const DashboardEjecutivoPage: React.FC = () => {
  const { periodo, data, isLoading, error, setPeriodo, fetchDashboardData, clearError } =
    useDashboardEjecutivoStore()

  useEffect(() => {
    void fetchDashboardData()
  }, []) // eslint-disable-line

  const periodos: { label: string; val: PeriodoFiltro }[] = [
    { label: 'Hoy', val: 'hoy' },
    { label: 'Últimos 7 Días', val: '7d' },
    { label: 'Últimos 30 Días', val: '30d' },
    { label: 'Este Mes', val: 'mes' },
    { label: 'Este Año', val: 'anio' },
    { label: 'Todos los Tiempos', val: 'todos' },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 py-4">
      {/* Header Ejecutivo & Selector de Periodo */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📊</span>
            <h1 className="text-2xl font-extrabold text-neutral-900 font-display tracking-tight">
              Dashboard Ejecutivo
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full uppercase">
              MVP Final
            </span>
          </div>
          <p className="text-xs text-neutral-500 font-medium">
            Métricas de negocio, rendimiento operativo y analíticas en tiempo real del ecosistema CargaYa.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-neutral-100 p-1.5 rounded-2xl border border-neutral-200">
          {periodos.map((p) => (
            <button
              key={p.val}
              onClick={() => setPeriodo(p.val)}
              className={[
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                periodo === p.val
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-white/50',
              ].join(' ')}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <Alert variant="error" onClose={clearError}>
          {error}
        </Alert>
      )}

      {isLoading && !data ? (
        <div className="max-w-7xl mx-auto p-12 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-neutral-500">Calculando analíticas ejecutivas en tiempo real...</p>
        </div>
      ) : data ? (
        <div className="space-y-8">
          {/* 1. Resumen Operativo de Hoy */}
          <ResumenOperativoBar resumen={data.resumen_operativo} />

          {/* 2. Tarjetas KPI Principales (10 tarjetas) */}
          <section className="space-y-3">
            <h2 className="text-xs font-black uppercase text-neutral-400 tracking-wider">
              Indicadores Clave del Negocio (KPIs)
            </h2>
            <KpiCardGrid kpis={data.kpis} />
          </section>

          {/* 3. Gráficos Estadísticos */}
          <section className="space-y-3">
            <h2 className="text-xs font-black uppercase text-neutral-400 tracking-wider">
              Gráficos y Tendencias de Rendimiento
            </h2>
            <ChartsSection
              viajesPorEstado={data.viajes_por_estado}
              cargasPorEstado={data.cargas_por_estado}
              cargasPorMes={data.cargas_por_mes}
              viajesCompletadosPorMes={data.viajes_completados_por_mes}
              ingresosPorMes={data.ingresos_por_mes}
              crecimientoUsuarios={data.crecimiento_usuarios}
            />
          </section>

          {/* 4. Rankings Dinámicos */}
          <section className="space-y-3">
            <h2 className="text-xs font-black uppercase text-neutral-400 tracking-wider">
              Rankings de Desempeño
            </h2>
            <RankingsSection
              topTransportistas={data.top_transportistas}
              topEmpresas={data.top_empresas}
            />
          </section>
        </div>
      ) : null}
    </div>
  )
}

export default DashboardEjecutivoPage
