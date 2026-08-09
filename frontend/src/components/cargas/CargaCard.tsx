import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Carga } from '@/types'
import CargaStatusBadge from './CargaStatusBadge'
import { ArrowRight, Edit3, Trash2, Users, Rocket } from 'lucide-react'

interface CargaCardProps {
  carga:             Carga
  onDelete:          (carga: Carga) => void
  onViewPostulantes?: (carga: Carga) => void
  onActivate?:       (carga: Carga) => Promise<void>
}

const LOCKED = ['cancelada', 'completada', 'en_transito']

const formatPeso  = (kg: number) => kg >= 1000 ? `${(kg / 1000).toFixed(1)} t` : `${kg} kg`
const formatPrice = (s: number)  => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(s)
const formatDate  = (d: string)  => new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })

const CargaCard: React.FC<CargaCardProps> = ({ carga, onDelete, onViewPostulantes, onActivate }) => {
  const navigate  = useNavigate()
  const isLocked  = LOCKED.includes(carga.estado)
  const [isActivating, setIsActivating] = useState(false)

  const handleActivate = async () => {
    if (!onActivate) return
    setIsActivating(true)
    try {
      await onActivate(carga)
    } finally {
      setIsActivating(false)
    }
  }

  return (
    <article className="bg-white rounded-3xl border border-neutral-150 shadow-sm hover:shadow-xl hover:border-neutral-250 transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1">
      
      <div className="p-6 space-y-4">
        
        {/* Header: origin -> destination */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 text-sm font-extrabold text-neutral-850 font-display">
              <span className="truncate max-w-[110px]" title={carga.origen}>{carga.origen}</span>
              <ArrowRight className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="truncate max-w-[110px]" title={carga.destino}>{carga.destino}</span>
            </div>
            <p className="text-xs text-neutral-450 mt-1 font-semibold">{carga.tipo_mercancia}</p>
          </div>
          <div className="shrink-0">
            <CargaStatusBadge estado={carga.estado} />
          </div>
        </div>

        <div className="h-px bg-neutral-100" />

        {/* Info Grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-neutral-50/50 p-2.5 rounded-2xl border border-neutral-100/50">
            <p className="text-[9px] text-neutral-400 uppercase font-bold tracking-wider">Peso</p>
            <p className="text-xs font-black text-neutral-800 mt-1">{formatPeso(carga.peso)}</p>
          </div>
          <div className="bg-neutral-50/50 p-2.5 rounded-2xl border border-neutral-100/50">
            <p className="text-[9px] text-neutral-400 uppercase font-bold tracking-wider">Tarifa</p>
            <p className="text-xs font-black text-emerald-600 mt-1">{formatPrice(carga.precio)}</p>
          </div>
          <div className="bg-neutral-50/50 p-2.5 rounded-2xl border border-neutral-100/50">
            <p className="text-[9px] text-neutral-400 uppercase font-bold tracking-wider">Recojo</p>
            <p className="text-xs font-black text-neutral-850 mt-1">{formatDate(carga.fecha_carga)}</p>
          </div>
        </div>

        {/* Optional Description */}
        {carga.descripcion && (
          <p className="text-xs text-neutral-450 italic line-clamp-2 bg-neutral-50 p-3 rounded-2xl border border-neutral-100 leading-relaxed">
            "{carga.descripcion}"
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="px-6 py-4 bg-neutral-50/50 border-t border-neutral-100 flex gap-2 shrink-0">
        <button
          onClick={() => navigate(`/dashboard/cargas/${carga.id}/editar`)}
          disabled={isLocked}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
            text-brand-700 bg-brand-500/10 hover:bg-brand-500/15 transition-all border border-brand-500/20
            disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Editar</span>
        </button>
        
        <button
          onClick={() => onDelete(carga)}
          disabled={isLocked}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
            text-rose-600 bg-rose-500/10 hover:bg-rose-500/15 transition-all border border-rose-500/20
            disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Cancelar</span>
        </button>

        {carga.estado === 'pendiente' && onActivate && (
          <button
            onClick={handleActivate}
            disabled={isActivating}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
              text-emerald-700 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 transition-all
              disabled:opacity-50 cursor-pointer"
          >
            {isActivating
              ? <span className="w-3.5 h-3.5 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin" />
              : <Rocket className="w-3.5 h-3.5" />}
            <span>{isActivating ? 'Activando...' : 'Activar'}</span>
          </button>
        )}

        {carga.estado === 'activa' && onViewPostulantes && (
          <button
            onClick={() => onViewPostulantes(carga)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold
              text-emerald-700 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 transition-all cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Postulantes</span>
          </button>
        )}
      </div>

    </article>
  )
}

export default CargaCard
