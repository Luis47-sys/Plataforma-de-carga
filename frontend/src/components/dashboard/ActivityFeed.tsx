import React from 'react'
import { Calendar } from 'lucide-react'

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
  success: 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20',
  info:    'bg-blue-500/10 text-blue-600 border border-blue-500/20',
  warning: 'bg-amber-500/10 text-amber-600 border border-amber-500/20',
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({
  items,
  title = 'Actividad reciente',
  isLoading = false,
}) => (
  <div className="bg-white rounded-3xl border border-neutral-150 shadow-sm overflow-hidden w-full">
    {/* Header */}
    <div className="px-6 py-4.5 border-b border-neutral-100 flex items-center justify-between">
      <h3 className="text-sm font-bold text-neutral-800 tracking-tight uppercase font-display">{title}</h3>
      {items.length > 0 && (
        <span className="text-xs font-bold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-md">
          {items.length} {items.length === 1 ? 'evento' : 'eventos'}
        </span>
      )}
    </div>

    {/* Content */}
    {isLoading ? (
      <div className="p-6 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 animate-pulse">
            <div className="w-9 h-9 rounded-xl bg-neutral-100 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-neutral-100 rounded w-3/4" />
              <div className="h-2 bg-neutral-50 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    ) : items.length === 0 ? (
      /* Empty state */
      <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-neutral-50 border border-neutral-200/50 flex items-center justify-center text-neutral-400 mb-4">
          <Calendar className="w-6 h-6" />
        </div>
        <p className="text-sm font-bold text-neutral-800">Sin actividad aún</p>
        <p className="text-xs text-neutral-400 mt-1 max-w-[240px]">
          Tu historial operativo y notificaciones se mostrarán en esta lista.
        </p>
      </div>
    ) : (
      <ul className="divide-y divide-neutral-100">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-4 px-6 py-4 hover:bg-neutral-50/50 transition-colors">
            {/* Icon */}
            <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 mt-0.5 shadow-sm ${
              typeColor[item.type ?? 'info'] ?? 'bg-neutral-50 text-neutral-600 border border-neutral-200/40'
            }`}>
              {item.icon}
            </span>
            {/* Content */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-neutral-700 leading-normal">{item.message}</p>
              <p className="text-xs text-neutral-400 mt-1 font-semibold">{item.timestamp}</p>
            </div>
          </li>
        ))}
      </ul>
    )}
  </div>
)

export default ActivityFeed
