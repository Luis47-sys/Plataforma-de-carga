import React, { useEffect, useRef } from 'react'
import type { Mensaje } from '@/types'

interface ChatMessageListProps {
  mensajes:       Mensaje[]
  currentUserId:  string
  partnerNombre:  string
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  mensajes,
  currentUserId,
  partnerNombre,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Scroll automático al fondo cuando se cargan o envían nuevos mensajes
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [mensajes])

  const fmtTime = (isoString: string) => {
    const d = new Date(isoString)
    return d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
  }

  const fmtDateHeader = (isoString: string) => {
    const d = new Date(isoString)
    return d.toLocaleDateString('es-PE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
  }

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#efeae2]/60 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]"
    >
      {mensajes.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-2 py-12">
          <div className="bg-white/95 backdrop-blur-sm p-4 rounded-3xl shadow-sm border border-neutral-200/60 max-w-sm space-y-2">
            <span className="text-3xl block">🔒</span>
            <h4 className="text-xs font-bold text-neutral-800">Conversación Privada Cifrada</h4>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Los mensajes en este chat están protegidos y son visibles únicamente para ti y <strong>{partnerNombre}</strong>.
            </p>
          </div>
        </div>
      ) : (
        mensajes.map((msg, index) => {
          const isMine = msg.sender_id === currentUserId
          const showDateHeader =
            index === 0 ||
            new Date(msg.created_at).toDateString() !== new Date(mensajes[index - 1]!.created_at).toDateString()

          return (
            <React.Fragment key={msg.id}>
              {/* Encabezado de fecha */}
              {showDateHeader && (
                <div className="flex justify-center my-3">
                  <span className="bg-white/90 backdrop-blur-sm text-neutral-500 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm border border-neutral-200/50">
                    {fmtDateHeader(msg.created_at)}
                  </span>
                </div>
              )}

              {/* Burbuja de mensaje (WhatsApp Web Style) */}
              <div className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={[
                    'max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm space-y-1 relative text-xs leading-relaxed',
                    isMine
                      ? 'bg-emerald-700 text-white rounded-br-none'
                      : 'bg-white text-neutral-900 border border-neutral-200/80 rounded-bl-none',
                  ].join(' ')}
                >
                  {/* Sender Name if received */}
                  {!isMine && (
                    <p className="text-[10px] font-extrabold text-emerald-600 pb-0.5">
                      {partnerNombre}
                    </p>
                  )}

                  {/* Message Content */}
                  <p className="whitespace-pre-line break-words text-xs font-normal">
                    {msg.content}
                  </p>

                  {/* Message Meta (Time + Ticks) */}
                  <div
                    className={[
                      'flex items-center justify-end gap-1.5 text-[9px] pt-1 font-semibold',
                      isMine ? 'text-emerald-200' : 'text-neutral-400',
                    ].join(' ')}
                  >
                    <span>{fmtTime(msg.created_at)}</span>
                    {isMine && (
                      <span className="text-[11px] font-bold" title={msg.leido ? 'Leído' : 'Enviado'}>
                        {msg.leido ? '✓✓' : '✓'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </React.Fragment>
          )
        })
      )}
    </div>
  )
}

export default ChatMessageList
