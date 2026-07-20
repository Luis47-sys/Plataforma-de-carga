import React from 'react'
import type { RankingTransportista, RankingEmpresa } from '@/types'

interface RankingsSectionProps {
  topTransportistas: RankingTransportista[]
  topEmpresas:       RankingEmpresa[]
}

export const RankingsSection: React.FC<RankingsSectionProps> = ({
  topTransportistas,
  topEmpresas,
}) => {
  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* 🏆 Top 10 Transportistas */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <h3 className="text-xs font-black uppercase text-neutral-800 tracking-wider flex items-center gap-2">
            <span>🏆</span> Top 10 Transportistas del Sistema
          </h3>
          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
            Líderes de Entregas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-100 text-[10px] uppercase font-bold text-neutral-400">
                <th className="pb-2">#</th>
                <th className="pb-2">Transportista</th>
                <th className="pb-2 text-center">Viajes</th>
                <th className="pb-2 text-center">Calificación</th>
                <th className="pb-2 text-right">Ingresos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50 text-xs">
              {topTransportistas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-neutral-400 font-medium">
                    No hay suficientes datos de transportistas.
                  </td>
                </tr>
              ) : (
                topTransportistas.map((trans, idx) => (
                  <tr key={trans.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-2.5 font-mono font-bold text-neutral-400">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center text-[10px] shrink-0">
                          🚚
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-neutral-900 truncate max-w-[140px]">
                            {trans.nombre}
                          </p>
                          <p className="text-[10px] text-neutral-400 truncate max-w-[140px] font-mono">
                            {trans.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-center font-extrabold text-neutral-800">
                      {trans.viajes_completados}
                    </td>
                    <td className="py-2.5 text-center">
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full text-[10px]">
                        ★ {trans.calificacion.toFixed(1)}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-black text-emerald-600">
                      {fmtCurrency.format(trans.ingresos_generados)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🏢 Top 10 Empresas */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <h3 className="text-xs font-black uppercase text-neutral-800 tracking-wider flex items-center gap-2">
            <span>🏢</span> Top 10 Empresas Solicitantes
          </h3>
          <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
            Mayor Publicación
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-100 text-[10px] uppercase font-bold text-neutral-400">
                <th className="pb-2">#</th>
                <th className="pb-2">Empresa</th>
                <th className="pb-2 text-center">Publicadas</th>
                <th className="pb-2 text-center">Completadas</th>
                <th className="pb-2 text-right">Invertido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50 text-xs">
              {topEmpresas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-neutral-400 font-medium">
                    No hay suficientes datos de empresas.
                  </td>
                </tr>
              ) : (
                topEmpresas.map((emp, idx) => (
                  <tr key={emp.id} className="hover:bg-neutral-50/80 transition-colors">
                    <td className="py-2.5 font-mono font-bold text-neutral-400">
                      {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : idx + 1}
                    </td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-[10px] shrink-0">
                          🏢
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-neutral-900 truncate max-w-[140px]">
                            {emp.nombre}
                          </p>
                          <p className="text-[10px] text-neutral-400 truncate max-w-[140px] font-mono">
                            {emp.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-center font-extrabold text-neutral-800">
                      {emp.cargas_publicadas}
                    </td>
                    <td className="py-2.5 text-center font-bold text-emerald-600">
                      {emp.cargas_completadas}
                    </td>
                    <td className="py-2.5 text-right font-black text-indigo-600">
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
