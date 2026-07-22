import React from 'react'
import type { RankingTransportista, RankingEmpresa } from '@/types'
import { Trophy, Building2, Truck, Star } from 'lucide-react'

interface RankingsSectionProps {
  topTransportistas: RankingTransportista[]
  topEmpresas:       RankingEmpresa[]
}

export const RankingsSection: React.FC<RankingsSectionProps> = ({
  topTransportistas,
  topEmpresas,
}) => {
  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

  const renderRankBadge = (idx: number) => {
    if (idx === 0) return <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">1</span>
    if (idx === 1) return <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-neutral-250 text-neutral-800 text-[10px] font-bold">2</span>
    if (idx === 2) return <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-100/80 text-orange-850 text-[10px] font-bold">3</span>
    return <span className="font-mono text-neutral-400 font-bold pl-1">{idx + 1}</span>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Top 10 Transportistas */}
      <div className="bg-white rounded-3xl border border-neutral-150 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
          <h3 className="text-xs font-bold uppercase text-neutral-800 tracking-wider flex items-center gap-2 font-display">
            <Trophy className="w-4.5 h-4.5 text-amber-500" />
            <span>Top Transportistas de la Plataforma</span>
          </h3>
          <span className="text-[9px] font-extrabold tracking-wider text-amber-700 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full uppercase">
            Rendimiento
          </span>
        </div>

        <div className="overflow-x-auto scrollbar-none">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-100 text-[9px] uppercase font-bold tracking-wider text-neutral-400">
                <th className="pb-3 w-10">Rango</th>
                <th className="pb-3">Transportista</th>
                <th className="pb-3 text-center">Viajes</th>
                <th className="pb-3 text-center">Score</th>
                <th className="pb-3 text-right">Facturado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs">
              {topTransportistas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-400 font-semibold">
                    No hay suficientes datos de transportistas registrados.
                  </td>
                </tr>
              ) : (
                topTransportistas.map((trans, idx) => (
                  <tr key={trans.id} className="hover:bg-neutral-50/50 transition-colors group">
                    <td className="py-3 font-semibold text-neutral-500">
                      {renderRankBadge(idx)}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 border border-amber-500/20 flex items-center justify-center shrink-0">
                          <Truck className="w-4.5 h-4.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-800 truncate max-w-[130px] sm:max-w-[180px]">
                            {trans.nombre}
                          </p>
                          <p className="text-[10px] text-neutral-400 truncate max-w-[130px] sm:max-w-[180px] mt-0.5">
                            {trans.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-center font-extrabold text-neutral-800">
                      {trans.viajes_completados}
                    </td>
                    <td className="py-3 text-center">
                      <span className="inline-flex items-center gap-0.5 font-bold text-amber-700 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-full text-[10px]">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
                        <span>{trans.calificacion.toFixed(1)}</span>
                      </span>
                    </td>
                    <td className="py-3 text-right font-black text-emerald-600">
                      {fmtCurrency.format(trans.ingresos_generados)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top 10 Empresas */}
      <div className="bg-white rounded-3xl border border-neutral-150 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
          <h3 className="text-xs font-bold uppercase text-neutral-800 tracking-wider flex items-center gap-2 font-display">
            <Building2 className="w-4.5 h-4.5 text-blue-500" />
            <span>Top Clientes (Generadores de Carga)</span>
          </h3>
          <span className="text-[9px] font-extrabold tracking-wider text-blue-700 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-full uppercase">
            Volumen
          </span>
        </div>

        <div className="overflow-x-auto scrollbar-none">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-100 text-[9px] uppercase font-bold tracking-wider text-neutral-400">
                <th className="pb-3 w-10">Rango</th>
                <th className="pb-3">Empresa</th>
                <th className="pb-3 text-center">Publicadas</th>
                <th className="pb-3 text-center">Entregadas</th>
                <th className="pb-3 text-right">Invertido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs">
              {topEmpresas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-400 font-semibold">
                    No hay suficientes datos de empresas registradas.
                  </td>
                </tr>
              ) : (
                topEmpresas.map((emp, idx) => (
                  <tr key={emp.id} className="hover:bg-neutral-50/50 transition-colors group">
                    <td className="py-3 font-semibold text-neutral-500">
                      {renderRankBadge(idx)}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20 flex items-center justify-center shrink-0">
                          <Building2 className="w-4.5 h-4.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-800 truncate max-w-[130px] sm:max-w-[180px]">
                            {emp.nombre}
                          </p>
                          <p className="text-[10px] text-neutral-400 truncate max-w-[130px] sm:max-w-[180px] mt-0.5">
                            {emp.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-center font-extrabold text-neutral-800">
                      {emp.cargas_publicadas}
                    </td>
                    <td className="py-3 text-center font-bold text-emerald-600">
                      {emp.cargas_completadas}
                    </td>
                    <td className="py-3 text-right font-black text-indigo-600">
                      {fmtCurrency.format(emp.total_invertido)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  )
}

export default RankingsSection
