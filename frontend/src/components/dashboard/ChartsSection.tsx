import React from 'react'
import type { SerieItem } from '@/types'

interface ChartsSectionProps {
  viajesPorEstado:          SerieItem[]
  cargasPorEstado:          SerieItem[]
  cargasPorMes:             SerieItem[]
  viajesCompletadosPorMes: SerieItem[]
  ingresosPorMes:           SerieItem[]
  crecimientoUsuarios:       SerieItem[]
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  viajesPorEstado,
  cargasPorEstado,
  cargasPorMes,
  viajesCompletadosPorMes,
  ingresosPorMes,
  crecimientoUsuarios,
}) => {
  const maxIngresos = Math.max(...ingresosPorMes.map((i) => i.valor), 1)
  const maxCargas   = Math.max(...cargasPorMes.map((i) => i.valor), 1)
  const maxViajes   = Math.max(...viajesCompletadosPorMes.map((i) => i.valor), 1)
  const maxUsers    = Math.max(...crecimientoUsuarios.map((i) => i.valor), 1)

  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 })

  const estadoColor: Record<string, string> = {
    asignada:    'bg-blue-500',
    en_transito: 'bg-amber-500',
    completada:  'bg-emerald-500',
    cancelada:   'bg-rose-500',
    pendiente:   'bg-purple-500',
    activa:      'bg-indigo-500',
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* 1. Viajes por Estado */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-neutral-500 flex items-center gap-2">
          <span>📊</span> Distribución de Viajes por Estado
        </h4>
        <div className="space-y-3 pt-2">
          {viajesPorEstado.length === 0 ? (
            <p className="text-xs text-neutral-400 text-center py-4">No hay datos suficientes para el periodo.</p>
          ) : (
            viajesPorEstado.map((item, idx) => {
              const total = viajesPorEstado.reduce((acc, curr) => acc + curr.valor, 0) || 1
              const pct = Math.round((item.valor / total) * 100)
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-neutral-700">
                    <span className="capitalize">{item.label}</span>
                    <span>{item.valor} ({pct}%)</span>
                  </div>
                  <div className="h-3 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${estadoColor[item.label] ?? 'bg-emerald-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* 2. Cargas por Estado */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-neutral-500 flex items-center gap-2">
          <span>📦</span> Distribución de Cargas por Estado
        </h4>
        <div className="space-y-3 pt-2">
          {cargasPorEstado.length === 0 ? (
            <p className="text-xs text-neutral-400 text-center py-4">No hay datos suficientes para el periodo.</p>
          ) : (
            cargasPorEstado.map((item, idx) => {
              const total = cargasPorEstado.reduce((acc, curr) => acc + curr.valor, 0) || 1
              const pct = Math.round((item.valor / total) * 100)
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-neutral-700">
                    <span className="capitalize">{item.label}</span>
                    <span>{item.valor} ({pct}%)</span>
                  </div>
                  <div className="h-3 w-full bg-neutral-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${estadoColor[item.label] ?? 'bg-indigo-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* 3. Cargas Publicadas por Mes */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-neutral-500 flex items-center gap-2">
          <span>📈</span> Cargas Publicadas por Mes
        </h4>
        <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2 border-b border-neutral-100">
          {cargasPorMes.map((item, idx) => {
            const heightPct = Math.max(Math.round((item.valor / maxCargas) * 100), 8)
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[10px] font-black text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.valor}
                </span>
                <div
                  className="w-full max-w-[36px] bg-indigo-500 hover:bg-indigo-600 rounded-t-xl transition-all shadow-sm"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[10px] font-bold text-neutral-500 truncate w-full text-center mt-1">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Viajes Completados por Mes */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-neutral-500 flex items-center gap-2">
          <span>🚚</span> Viajes Completados por Mes
        </h4>
        <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2 border-b border-neutral-100">
          {viajesCompletadosPorMes.map((item, idx) => {
            const heightPct = Math.max(Math.round((item.valor / maxViajes) * 100), 8)
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[10px] font-black text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.valor}
                </span>
                <div
                  className="w-full max-w-[36px] bg-emerald-500 hover:bg-emerald-600 rounded-t-xl transition-all shadow-sm"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[10px] font-bold text-neutral-500 truncate w-full text-center mt-1">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 5. Ingresos por Mes (S/) */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-neutral-500 flex items-center gap-2">
          <span>💵</span> Ingresos Transaccionados por Mes (S/)
        </h4>
        <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2 border-b border-neutral-100">
          {ingresosPorMes.map((item, idx) => {
            const heightPct = Math.max(Math.round((item.valor / maxIngresos) * 100), 8)
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[10px] font-black text-teal-700 opacity-0 group-hover:opacity-100 transition-opacity truncate w-full text-center">
                  {fmtCurrency.format(item.valor)}
                </span>
                <div
                  className="w-full max-w-[36px] bg-teal-500 hover:bg-teal-600 rounded-t-xl transition-all shadow-sm"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[10px] font-bold text-neutral-500 truncate w-full text-center mt-1">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 6. Crecimiento de Usuarios */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <h4 className="text-xs font-black uppercase tracking-wider text-neutral-500 flex items-center gap-2">
          <span>👥</span> Crecimiento Mensual de Usuarios Registrados
        </h4>
        <div className="h-44 flex items-end justify-between gap-2 pt-4 px-2 border-b border-neutral-100">
          {crecimientoUsuarios.map((item, idx) => {
            const heightPct = Math.max(Math.round((item.valor / maxUsers) * 100), 8)
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[10px] font-black text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
                  +{item.valor}
                </span>
                <div
                  className="w-full max-w-[36px] bg-purple-500 hover:bg-purple-600 rounded-t-xl transition-all shadow-sm"
                  style={{ height: `${heightPct}%` }}
                />
                <span className="text-[10px] font-bold text-neutral-500 truncate w-full text-center mt-1">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}

export default ChartsSection
