import React, { useState } from 'react'
import type { ConversacionConDetalles } from '@/types'

interface ChatSidebarProps {
  conversaciones:     ConversacionConDetalles[]
  activeConversacion: ConversacionConDetalles | null
  onSelect:           (id: string) => void
  isLoading?:         boolean
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversaciones,
  activeConversacion,
  onSelect,
  isLoading = false,
}) => {
  const [filterText, setFilterText] = useState('')

  const filtered = conversaciones.filter((c) => {
    const query = filterText.toLowerCase()
    return (
      c.partner_nombre.toLowerCase().includes(query) ||
      c.origen.toLowerCase().includes(query) ||
      c.destino.toLowerCase().includes(query) ||
      c.tipo_mercancia.toLowerCase().includes(query)
    )
  })

  const fmtTime = (isoString: string | null) => {
    if (!isoString) return ''
    const d = new Date(isoString)
    const now = new Date()
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
    }
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' })
  }

  return (
    <aside className="w-full md:w-80 lg:w-96 bg-white border-r border-neutral-200 flex flex-col h-full shrink-0">
      {/* Header Sidebar (WhatsApp Web style) */}
      <div className="p-4 border-b border-neutral-100 bg-neutral-50/80 space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-neutral-900 font-display flex items-center gap-2">
            <span>💬</span> Mensajes
          </h2>
          <span className="text-xs font-bold text-neutral-400 font-mono">
            WhatsApp Web UI
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Buscar por chat, ciudad o empresa..."
            className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white rounded-xl border border-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-neutral-400"
          />
          <svg
            className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-neutral-50">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 animate-pulse">
                <div className="w-12 h-12 bg-neutral-200 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-4 bg-neutral-200 rounded w-1/2" />
                  <div className="h-3 bg-neutral-100 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <span className="text-3xl block">💬</span>
            <p className="text-xs font-bold text-neutral-500">No hay conversaciones</p>
            <p className="text-[10px] text-neutral-400">
              Las conversaciones privadas se activan automáticamente al asignar una carga.
            </p>
          </div>
        ) : (
          filtered.map((conv) => {
            const isActive = activeConversacion?.id === conv.id
            const isFinished =
              conv.viaje_estado === 'completada' ||
              conv.viaje_estado === 'cancelada' ||
              conv.carga_estado === 'completada' ||
              conv.carga_estado === 'cancelada'

            return (
              <button
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={[
                  'w-full text-left p-4 flex items-start gap-3.5 transition-colors relative group',
                  isActive
                    ? 'bg-emerald-50/70 border-l-4 border-emerald-500'
                    : 'hover:bg-neutral-50',
                ].join(' ')}
              >
                {/* Avatar Icon */}
                <div className="relative shrink-0">
                  <div
                    className={[
                      'w-12 h-12 rounded-full flex items-center justify-center text-lg font-black shadow-sm border',
                      conv.partner_role === 'empresa'
                        ? 'bg-blue-100 text-blue-800 border-blue-200'
                        : 'bg-amber-100 text-amber-800 border-amber-200',
                    ].join(' ')}
                  >
                    {conv.partner_role === 'empresa' ? '🏢' : '🚚'}
                  </div>
                  {/* Status Indicator */}
                  {isFinished && (
                    <span className="absolute -bottom-0.5 -right-0.5 text-[10px] bg-neutral-200 text-neutral-600 rounded-full px-1 py-0.2 border border-white font-bold" title="Solo lectura">
                      🔒
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="text-xs font-extrabold text-neutral-900 truncate">
                      {conv.partner_nombre}
                    </h3>
                    <span className="text-[10px] font-semibold text-neutral-400 shrink-0">
                      {fmtTime(conv.ultimo_mensaje_at)}
                    </span>
                  </div>

                  {/* Route Badge */}
                  <p className="text-[10px] font-bold text-emerald-700 mt-0.5 truncate">
                    📍 {conv.origen} → {conv.destino}
                  </p>

                  {/* Last message preview */}
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs text-neutral-500 truncate font-normal">
                      {conv.ultimo_mensaje || 'Sin mensajes en la conversación.'}
                    </p>

                    {/* Unread badge */}
                    {conv.unread_count > 0 && (
                      <span className="bg-emerald-500 text-white text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center shrink-0 shadow-sm">
                        {conv.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}

export default ChatSidebar
