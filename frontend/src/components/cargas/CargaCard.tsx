/**
 * CargaYa — CargaCard
 *
 * Tarjeta de presentación de una carga publicada por empresa.
 * Muestra: origen→destino, peso, precio, fecha, tipo, estado.
 * Botones: Editar / Cancelar (desactivados si cancelada o completada).
 */

import React from 'react'
import { useNavigate } from 'react-router-dom'
import type { Carga } from '@/types'
import CargaStatusBadge from './CargaStatusBadge'

interface CargaCardProps {
  carga:             Carga
  onDelete:          (carga: Carga) => void
  onViewPostulantes?: (carga: Carga) => void
}

const LOCKED = ['cancelada', 'completada', 'en_transito']

const formatPeso  = (kg: number) => kg >= 1000 ? `${(kg / 1000).toFixed(1)} t` : `${kg} kg`
const formatPrice = (s: number)  => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(s)
const formatDate  = (d: string)  => new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })

const CargaCard: React.FC<CargaCardProps> = ({ carga, onDelete, onViewPostulantes }) => {
  const navigate  = useNavigate()
  const isLocked  = LOCKED.includes(carga.estado)

  return (
    <article className="bg-white rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">

      {/* Header: origen → destino */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
              <span className="truncate max-w-[120px]" title={carga.origen}>{carga.origen}</span>
              <svg className="w-4 h-4 text-brand-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
              </svg>
              <span className="truncate max-w-[120px]" title={carga.destino}>{carga.destino}</span>
            </div>
            <p className="text-xs text-neutral-500 mt-1">{carga.tipo_mercancia}</p>
          </div>
          <CargaStatusBadge estado={carga.estado} />
        </div>
      </div>

      {/* Separador */}
      <div className="mx-5 h-px bg-neutral-50" />

      {/* Datos */}
      <div className="px-5 py-3 grid grid-cols-3 gap-3">
        <div className="text-center">
          <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Peso</p>
          <p className="text-sm font-bold text-neutral-800 mt-0.5">{formatPeso(carga.peso)}</p>
        </div>
        <div className="text-center border-x border-neutral-50">
          <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Precio</p>
          <p className="text-sm font-bold text-brand-600 mt-0.5">{formatPrice(carga.precio)}</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Fecha</p>
          <p className="text-sm font-bold text-neutral-800 mt-0.5">{formatDate(carga.fecha_carga)}</p>
        </div>
      </div>

      {/* Descripción (opcional) */}
      {carga.descripcion && (
        <div className="px-5 pb-3">
          <p className="text-xs text-neutral-400 line-clamp-2">{carga.descripcion}</p>
        </div>
      )}

      {/* Actions */}
      <div className="px-5 py-3 bg-neutral-50 border-t border-neutral-100 flex gap-2">
        <button
          onClick={() => navigate(`/dashboard/cargas/${carga.id}/editar`)}
          disabled={isLocked}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
            text-brand-700 bg-brand-50 hover:bg-brand-100 transition-colors
            disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
          Editar
        </button>
        <button
          onClick={() => onDelete(carga)}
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
        {carga.estado === 'activa' && onViewPostulantes && (
          <button
            onClick={() => onViewPostulantes(carga)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
              text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
          >
            <span className="text-sm">🚛</span>
            Postulantes
          </button>
        )}
      </div>
    </article>
  )
}

export default CargaCard

