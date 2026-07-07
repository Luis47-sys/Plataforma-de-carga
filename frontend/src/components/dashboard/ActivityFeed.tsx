/**
 * CargaYa — ActivityFeed
 *
 * Lista de actividad reciente del usuario.
 * Acepta items tipados con ícono, mensaje y timestamp.
 * Muestra estado vacío cuando no hay actividad.
 */

import React from 'react'

export interface ActivityItem {
  id:        string
  icon:      string
  message:   string
  timestamp: string
  type?:     'success' | 'info' | 'warning'
}

interface ActivityFeedProps {
  items:      ActivityItem[]
  title?:     string
  isLoading?: boolean
}

const typeColor: Record<string, string> = {
  success: 'bg-green-100 text-green-700',
  info:    'bg-blue-100  text-blue-700',
  warning: 'bg-amber-100 text-amber-700',
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({
  items,
  title = 'Actividad reciente',
  isLoading = false,
}) => (
  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm overflow-hidden">
    {/* Header */}
    <div className="px-5 py-4 border-b border-neutral-50 flex items-center justify-between">
      <h3 className="text-sm font-bold text-neutral-800">{title}</h3>
      {items.length > 0 && (
        <span className="text-xs text-neutral-400">{items.length} eventos</span>
      )}
    </div>

    {/* Content */}
    {isLoading ? (
      <div className="p-5 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-neutral-100 shrink-0" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 bg-neutral-100 rounded w-3/4" />
              <div className="h-2.5 bg-neutral-50 rounded w-1/3" />
            </div>
          </div>
        ))}
      </div>
    ) : items.length === 0 ? (
      /* Empty state */
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <span className="text-4xl mb-3">📋</span>
        <p className="text-sm font-medium text-neutral-600">Sin actividad aún</p>
        <p className="text-xs text-neutral-400 mt-1">
          Tu actividad en la plataforma aparecerá aquí.
        </p>
      </div>
    ) : (
      <ul className="divide-y divide-neutral-50">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-neutral-50/60 transition-colors">
            {/* Icon */}
            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 mt-0.5 ${typeColor[item.type ?? 'info'] ?? 'bg-neutral-100 text-neutral-600'}`}>
              {item.icon}
            </span>
            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-neutral-700 leading-snug">{item.message}</p>
              <p className="text-xs text-neutral-400 mt-0.5">{item.timestamp}</p>
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
)

export default ActivityFeed
