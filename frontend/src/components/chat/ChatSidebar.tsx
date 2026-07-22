import React, { useState } from 'react'
import type { ConversacionConDetalles } from '@/types'
import { Search, MessageSquare, Lock, Building2, Truck } from 'lucide-react'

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
    <aside className="w-full md:w-80 lg:w-96 bg-white border-r border-neutral-150 flex flex-col h-full shrink-0">
      {/* Header Sidebar */}
      <div className="p-4 border-b border-neutral-100 bg-neutral-50/50 space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-neutral-800 font-display flex items-center gap-2 tracking-tight uppercase">
            <MessageSquare className="w-4.5 h-4.5 text-brand-500" />
            <span>Mensajes</span>
          </h2>
          <span className="text-[10px] font-bold text-neutral-450 bg-neutral-200/50 border border-neutral-200/30 px-2 py-0.5 rounded-md uppercase font-mono">
            Chat en vivo
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Buscar por chat, ciudad o empresa..."
            className="w-full pl-9 pr-4 py-2.5 text-xs font-semibold bg-white rounded-xl border border-neutral-200 focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all placeholder:text-neutral-400"
          />
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-neutral-100 scrollbar-thin">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3.5 animate-pulse">
                <div className="w-11 h-11 bg-neutral-100 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 bg-neutral-100 rounded w-1/2" />
                  <div className="h-2.5 bg-neutral-50 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center space-y-3 mt-4">
            <div className="w-12 h-12 rounded-2xl bg-neutral-50 flex items-center justify-center border border-neutral-200/40 mx-auto text-neutral-400">
              <MessageSquare className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-neutral-800">No hay conversaciones</p>
            <p className="text-[10px] text-neutral-450 leading-relaxed max-w-[200px] mx-auto">
              Las conversaciones de chat se inician automáticamente al postular o asignar un viaje.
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
                  'w-full text-left p-4.5 flex items-start gap-4 transition-colors relative group cursor-pointer border-l-4 border-transparent',
                  isActive
                    ? 'bg-brand-500/5 !border-brand-500'
                    : 'hover:bg-neutral-50/50',
                ].join(' ')}
              >
                {/* Avatar Icon */}
                <div className="relative shrink-0">
                  <div
                    className={[
                      'w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm border shrink-0',
                      conv.partner_role === 'empresa'
                        ? 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
                    ].join(' ')}
                  >
                    {conv.partner_role === 'empresa' ? <Building2 className="w-5 h-5" /> : <Truck className="w-5 h-5" />}
                  </div>
                  {/* Status Indicator */}
                  {isFinished && (
                    <span className="absolute -bottom-1 -right-1 text-[9px] bg-neutral-200 text-neutral-700 rounded-lg p-0.5 border border-white font-bold" title="Solo lectura">
                      <Lock className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <h3 className="text-xs font-bold text-neutral-800 truncate font-display">
                      {conv.partner_nombre}
                    </h3>
                    <span className="text-[9px] font-bold text-neutral-400 shrink-0">
                      {fmtTime(conv.ultimo_mensaje_at)}
                    </span>
                  </div>

                  {/* Route Badge */}
                  <p className="text-[10px] font-bold text-brand-600 truncate">
                    {conv.origen} → {conv.destino}
                  </p>

                  {/* Last message preview */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <p className="text-xs text-neutral-500 truncate font-medium">
                      {conv.ultimo_mensaje || 'Sin mensajes en la conversación.'}
                    </p>

                    {/* Unread badge */}
                    {conv.unread_count > 0 && (
                      <span className="bg-brand-500 text-white text-[9px] font-extrabold rounded-full w-4.5 h-4.5 flex items-center justify-center shrink-0 shadow-sm shadow-brand-500/20">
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
