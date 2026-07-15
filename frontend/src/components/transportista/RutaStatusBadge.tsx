import React from 'react'
import type { RutaEstado } from '@/types'

interface RutaStatusBadgeProps { estado: RutaEstado; size?: 'sm' | 'md' }

const CFG: Record<RutaEstado, { label: string; dot: string; bg: string; text: string }> = {
  disponible: { label: 'Disponible', dot: 'bg-emerald-500', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  completado: { label: 'Completado', dot: 'bg-purple-500',  bg: 'bg-purple-100',  text: 'text-purple-700'  },
  cancelado:  { label: 'Cancelado',  dot: 'bg-red-400',     bg: 'bg-red-100',     text: 'text-red-600'     },
}

const RutaStatusBadge: React.FC<RutaStatusBadgeProps> = ({ estado, size = 'sm' }) => {
  const c  = CFG[estado]
  const ts = size === 'md' ? 'text-xs' : 'text-[10px]'
  const px = size === 'md' ? 'px-2.5 py-1' : 'px-2 py-0.5'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-semibold ${ts} ${px} ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${c.dot}`} />
      {c.label}
    </span>
  )
}

export default RutaStatusBadge
