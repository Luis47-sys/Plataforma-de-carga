/**
 * CargaYa — VehiculoCard
 * Muestra los datos principales del vehículo.
 * Badge "Principal" si is_principal = true.
 */
import React from 'react'
import type { Vehiculo } from '@/types'

const TIPO_ICON: Record<string, string> = {
  camion: '🚚', camioneta: '🛻', trailer: '🚛', furgon: '🚐', moto: '🏍️', otro: '🚗'
}

interface VehiculoCardProps {
  vehiculo:  Vehiculo
  onEdit:    (v: Vehiculo) => void
  onDelete:  (v: Vehiculo) => void
}

const VehiculoCard: React.FC<VehiculoCardProps> = ({ vehiculo, onEdit, onDelete }) => (
  <article className="bg-white rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
    <div className="px-5 pt-5 pb-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{TIPO_ICON[vehiculo.tipo] ?? '🚗'}</span>
          <div>
            <h3 className="text-base font-bold text-neutral-900">
              {vehiculo.marca} {vehiculo.modelo}
            </h3>
            <p className="text-xs text-neutral-500">{vehiculo.anio} · {vehiculo.placa}</p>
          </div>
        </div>
        {vehiculo.is_principal && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold
            bg-brand-100 text-brand-700">
            ⭐ Principal
          </span>
        )}
      </div>
    </div>

    <div className="mx-5 h-px bg-neutral-50" />

    <div className="px-5 py-3 grid grid-cols-3 gap-3">
      <div className="text-center">
        <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Tipo</p>
        <p className="text-sm font-bold text-neutral-800 mt-0.5 capitalize">{vehiculo.tipo}</p>
      </div>
      <div className="text-center border-x border-neutral-50">
        <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Capacidad</p>
        <p className="text-sm font-bold text-neutral-800 mt-0.5">
          {vehiculo.capacidad_kg >= 1000
            ? `${(vehiculo.capacidad_kg / 1000).toFixed(1)} t`
            : `${vehiculo.capacidad_kg} kg`}
        </p>
      </div>
      <div className="text-center">
        <p className="text-[10px] text-neutral-400 uppercase font-semibold tracking-wide">Color</p>
        <p className="text-sm font-bold text-neutral-800 mt-0.5">{vehiculo.color ?? '—'}</p>
      </div>
    </div>

    <div className="px-5 py-3 bg-neutral-50 border-t border-neutral-100 flex gap-2">
      <button
        onClick={() => onEdit(vehiculo)}
        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
          text-brand-700 bg-brand-50 hover:bg-brand-100 transition-colors"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
        Editar
      </button>
      <button
        onClick={() => onDelete(vehiculo)}
        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
          text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
        </svg>
        Eliminar
      </button>
    </div>
  </article>
)

export default VehiculoCard
