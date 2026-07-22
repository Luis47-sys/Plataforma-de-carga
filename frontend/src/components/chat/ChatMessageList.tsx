import React, { useEffect, useRef } from 'react'
import type { Mensaje } from '@/types'
import { ShieldCheck, CheckCheck, Check } from 'lucide-react'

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
      className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-neutral-50 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] scrollbar-thin"
    >
      {mensajes.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-2 py-12">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-neutral-150 max-w-sm space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-600 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider font-display">Conversación Privada Cifrada</h4>
            <p className="text-[11px] text-neutral-500 leading-relaxed">
              Los mensajes en este canal están protegidos de forma segura y solo son visibles para ti y <strong>{partnerNombre}</strong>.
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
                <div className="flex justify-center my-4">
                  <span className="bg-white text-neutral-500 text-[9px] font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full shadow-sm border border-neutral-150">
                    {fmtDateHeader(msg.created_at)}
                  </span>
                </div>
              )}

              {/* Burbuja de mensaje */}
              <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} animate-in fade-in duration-200`}>
                <div
                  className={[
                    'max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm space-y-1 relative text-xs leading-relaxed',
                    isMine
                      ? 'bg-gradient-to-r from-brand-600 to-emerald-600 text-white rounded-br-none'
                      : 'bg-white text-neutral-800 border border-neutral-150 rounded-bl-none',
                  ].join(' ')}
                >
                  {/* Sender Name if received */}
                  {!isMine && (
                    <p className="text-[10px] font-extrabold text-brand-600 pb-0.5 font-display">
                      {partnerNombre}
                    </p>
                  )}

                  {/* Message Content */}
                  <p className="whitespace-pre-line break-words text-xs font-medium">
                    {msg.content}
                  </p>

                  {/* Message Meta */}
                  <div
                    className={[
                      'flex items-center justify-end gap-1.5 text-[9px] pt-1 font-bold',
                      isMine ? 'text-brand-200' : 'text-neutral-400',
                    ].join(' ')}
                  >
                    <span>{fmtTime(msg.created_at)}</span>
                    {isMine && (
                      <span className="shrink-0" title={msg.leido ? 'Leído' : 'Enviado'}>
                        {msg.leido ? <CheckCheck className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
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
