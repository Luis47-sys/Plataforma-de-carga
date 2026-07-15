/**
 * CargaYa — CargaStatusBadge
 *
 * Badge de color según el estado de la carga.
 * Reutilizable en tarjetas, tablas y páginas de detalle.
 */

import React from 'react'
import type { CargaEstado } from '@/types'

interface CargaStatusBadgeProps {
  estado: CargaEstado
  size?:  'sm' | 'md'
}

const CONFIG: Record<CargaEstado, { label: string; dot: string; bg: string; text: string }> = {
  pendiente:    { label: 'Pendiente',    dot: 'bg-neutral-400', bg: 'bg-neutral-100', text: 'text-neutral-600' },
  activa:       { label: 'Activa',       dot: 'bg-green-500',   bg: 'bg-green-100',   text: 'text-green-700'  },
  en_transito:  { label: 'Asignada',     dot: 'bg-blue-500',    bg: 'bg-blue-100',    text: 'text-blue-700'   },

  completada:   { label: 'Completada',   dot: 'bg-purple-500',  bg: 'bg-purple-100',  text: 'text-purple-700' },
  cancelada:    { label: 'Cancelada',    dot: 'bg-red-400',     bg: 'bg-red-100',     text: 'text-red-600'    },
}

const CargaStatusBadge: React.FC<CargaStatusBadgeProps> = ({ estado, size = 'sm' }) => {
  const c = CONFIG[estado]
  const textSize = size === 'md' ? 'text-xs' : 'text-[10px]'
  const px = size === 'md' ? 'px-2.5 py-1' : 'px-2 py-0.5'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${textSize} ${px} ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${c.dot}`} />
      {c.label}
    </span>
  )
}

export default CargaStatusBadge
