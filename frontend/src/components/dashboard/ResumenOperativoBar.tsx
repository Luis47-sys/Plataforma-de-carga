import React from 'react'
import type { ResumenOperativo } from '@/types'

interface ResumenOperativoBarProps {
  resumen: ResumenOperativo
}

export const ResumenOperativoBar: React.FC<ResumenOperativoBarProps> = ({ resumen }) => {
  const items = [
    { label: 'Viajes en Tránsito', val: resumen.viajes_en_transito, icon: '🚛', color: 'text-amber-600 bg-amber-50' },
    { label: 'Finalizados Hoy', val: resumen.viajes_finalizados_hoy, icon: '✅', color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Cargas Publicadas Hoy', val: resumen.nuevas_cargas_hoy, icon: '📦', color: 'text-blue-600 bg-blue-50' },
    { label: 'Transportistas Nuevos Hoy', val: resumen.nuevos_transportistas_hoy, icon: '🚚', color: 'text-purple-600 bg-purple-50' },
    { label: 'Empresas Nuevas Hoy', val: resumen.nuevas_empresas_hoy, icon: '🏢', color: 'text-indigo-600 bg-indigo-50' },
  ]

  return (
    <div className="bg-white rounded-3xl border border-neutral-200 p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
        <h3 className="text-xs font-black uppercase text-neutral-500 tracking-wider flex items-center gap-2">
          <span>⚡</span> Resumen Operativo de Hoy
        </h3>
        <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
          ● En vivo
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {items.map((it, idx) => (
          <div key={idx} className={`p-3 rounded-2xl ${it.color} border border-current/10 flex items-center gap-3`}>
            <span className="text-2xl shrink-0">{it.icon}</span>
            <div>
              <p className="text-[10px] font-bold uppercase opacity-80 leading-tight">{it.label}</p>
              <p className="text-lg font-black mt-0.5">{it.val}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ResumenOperativoBar
