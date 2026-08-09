/**
 * CargaYa — RutaCard
 */
import React from 'react'
import { useNavigate } from 'react-router-dom'
import type { RutaRetorno } from '@/types'
import RutaStatusBadge from './RutaStatusBadge'
import { ROUTES } from '@/utils/constants'

interface RutaCardProps { ruta: RutaRetorno; onDelete: (r: RutaRetorno) => void }

const fmt = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
const fmtDate = (d: string) =>
  new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
const fmtKg = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`

const LOCKED = ['completado', 'cancelado']

const RutaCard: React.FC<RutaCardProps> = ({ ruta, onDelete }) => {
  const navigate  = useNavigate()
  const isLocked  = LOCKED.includes(ruta.estado)

  return (
    <article className="bg-white rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
              <span className="truncate max-w-[130px]" title={ruta.origen}>{ruta.origen}</span>
              <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
              </svg>
              <span className="truncate max-w-[130px]" title={ruta.destino}>{ruta.destino}</span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Salida: {fmtDate(ruta.fecha_salida)}
              {ruta.fecha_llegada_est && ` → Llegada est.: ${fmtDate(ruta.fecha_llegada_est)}`}
            </p>
          </div>
          <RutaStatusBadge estado={ruta.estado} />
        </div>
      </div>

      <div className="mx-5 h-px bg-neutral-50" />

      <div className="px-5 py-3 grid grid-cols-2 gap-3">
        <div className="text-center">
          <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Capacidad</p>
          <p className="text-sm font-bold text-neutral-800 mt-0.5">{fmtKg(ruta.capacidad_disponible_kg)}</p>
        </div>
        <div className="text-center border-l border-neutral-50">
          <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Precio/kg</p>
          <p className="text-sm font-bold text-emerald-700 mt-0.5">{fmt.format(ruta.precio_por_kg)}</p>
        </div>
      </div>

      {ruta.descripcion && (
        <div className="px-5 pb-3">
          <p className="text-xs text-neutral-400 line-clamp-2">{ruta.descripcion}</p>
        </div>
      )}

      <div className="px-5 py-3 bg-neutral-50 border-t border-neutral-100 flex gap-2">
        <button
          onClick={() => navigate(ROUTES.DASHBOARD_RUTAS_EDITAR.replace(':id', ruta.id))}
          disabled={isLocked}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
            text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors
            disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          Editar
        </button>
        <button
          onClick={() => onDelete(ruta)}
          disabled={isLocked}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
            text-red-600 bg-red-50 hover:bg-red-100 transition-colors
            disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
          </svg>
          Cancelar
        </button>
      </div>
    </article>
  )
}

export default RutaCard
