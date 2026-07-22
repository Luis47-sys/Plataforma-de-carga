import React from 'react'
import type { ResumenOperativo } from '@/types'
import { Navigation, CheckCircle2, Package, Truck, Building2, Sparkles } from 'lucide-react'

interface ResumenOperativoBarProps {
  resumen: ResumenOperativo
}

export const ResumenOperativoBar: React.FC<ResumenOperativoBarProps> = ({ resumen }) => {
  const items = [
    { label: 'En Tránsito', val: resumen.viajes_en_transito, icon: Navigation, color: 'text-amber-600 bg-amber-500/10 border-amber-500/20' },
    { label: 'Entregados Hoy', val: resumen.viajes_finalizados_hoy, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Cargas Hoy', val: resumen.nuevas_cargas_hoy, icon: Package, color: 'text-blue-600 bg-blue-500/10 border-blue-500/20' },
    { label: 'Transportistas Hoy', val: resumen.nuevos_transportistas_hoy, icon: Truck, color: 'text-purple-600 bg-purple-500/10 border-purple-500/20' },
    { label: 'Empresas Hoy', val: resumen.nuevas_empresas_hoy, icon: Building2, color: 'text-indigo-650 bg-indigo-500/10 border-indigo-500/20' },
  ]

  return (
    <div className="bg-white rounded-3xl border border-neutral-150 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <h3 className="text-xs font-bold uppercase text-neutral-800 tracking-wider flex items-center gap-2 font-display">
          <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
          <span>Actividad del día de Hoy</span>
        </h3>
        <span className="text-[9px] font-extrabold tracking-wider text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          En vivo
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {items.map((it, idx) => {
          const Icon = it.icon
          return (
            <div key={idx} className={`p-4 rounded-2xl ${it.color} border flex items-center gap-3.5 shadow-sm`}>
              <div className="p-2 rounded-xl bg-white/60 shadow-sm text-neutral-600 shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase opacity-85 leading-tight">{it.label}</p>
                <p className="text-xl font-black mt-1 font-display tracking-tight leading-none">{it.val}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ResumenOperativoBar
