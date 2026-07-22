import React, { useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useChatStore } from '@/store/chatStore'
import { useAuthStore } from '@/store/authStore'
import ChatSidebar from '@/components/chat/ChatSidebar'
import ChatMessageList from '@/components/chat/ChatMessageList'
import ChatMessageInput from '@/components/chat/ChatMessageInput'
import { Alert } from '@/components/common'
import { Building2, Truck, Navigation, MessageSquare } from 'lucide-react'

export const ChatPage: React.FC = () => {
  const { conversacionId } = useParams<{ conversacionId?: string }>()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)

  const {
    conversaciones,
    activeConversacion,
    mensajes,
    isLoading,
    isSending,
    error,
    fetchConversaciones,
    selectConversacion,
    fetchMensajes,
    sendMensaje,
    clearError,
  } = useChatStore()

  const pollingTimerRef = useRef<number | null>(null)

  useEffect(() => {
    void fetchConversaciones()
  }, []) // eslint-disable-line

  useEffect(() => {
    if (conversacionId) {
      void selectConversacion(conversacionId)
    } else if (conversaciones.length > 0 && !activeConversacion) {
      void selectConversacion(conversaciones[0]!.id)
    }
  }, [conversacionId, conversaciones]) // eslint-disable-line

  useEffect(() => {
    if (activeConversacion) {
      pollingTimerRef.current = window.setInterval(() => {
        void fetchMensajes(activeConversacion.id)
      }, 3000)
    }

    return () => {
      if (pollingTimerRef.current) clearInterval(pollingTimerRef.current)
    }
  }, [activeConversacion?.id]) // eslint-disable-line

  const handleSelectChat = (id: string) => {
    navigate(`/dashboard/chat/${id}`)
    void selectConversacion(id)
  }

  const isReadOnly =
    activeConversacion?.viaje_estado === 'completada' ||
    activeConversacion?.viaje_estado === 'cancelada' ||
    activeConversacion?.carga_estado === 'completada' ||
    activeConversacion?.carga_estado === 'cancelada'

  return (
    <div className="max-w-7xl mx-auto py-2 h-[calc(100vh-6.5rem)] flex flex-col">
      {error && (
        <div className="mb-3">
          <Alert variant="error" onClose={clearError} className="rounded-2xl">{error}</Alert>
        </div>
      )}

      {/* Main WhatsApp Web Layout Container */}
      <div className="bg-white rounded-3xl border border-neutral-150 shadow-lg flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <ChatSidebar
          conversaciones={conversaciones}
          activeConversacion={activeConversacion}
          onSelect={handleSelectChat}
          isLoading={isLoading && conversaciones.length === 0}
        />

        {/* Right Main Chat Window */}
        <main className="flex-1 flex flex-col bg-white h-full overflow-hidden">
          {activeConversacion ? (
            <>
              {/* Header Conversación Activa */}
              <div className="px-6 py-3.5 border-b border-neutral-150 bg-neutral-50/60 flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={[
                      'w-10 h-10 rounded-xl flex items-center justify-center text-base font-black shadow-sm shrink-0 border',
                      activeConversacion.partner_role === 'empresa'
                        ? 'bg-blue-500/10 text-blue-600 border-blue-500/20'
                        : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
                    ].join(' ')}
                  >
                    {activeConversacion.partner_role === 'empresa' ? (
                      <Building2 className="w-5 h-5" />
                    ) : (
                      <Truck className="w-5 h-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-neutral-800 truncate font-display">
                      {activeConversacion.partner_nombre}
                    </h3>
                    <p className="text-[10px] font-bold text-neutral-500 truncate flex items-center gap-1 mt-0.5">
                      <span>{activeConversacion.origen}</span>
                      <span>→</span>
                      <span>{activeConversacion.destino}</span>
                      <span className="text-neutral-400">({activeConversacion.tipo_mercancia})</span>
                    </p>
                  </div>
                </div>

                {/* Acciones y Estado del Viaje */}
                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-bold bg-white border border-neutral-250 text-neutral-600 shadow-sm uppercase tracking-wider">
                    {activeConversacion.viaje_estado ?? activeConversacion.carga_estado}
                  </span>

                  {activeConversacion.viaje_id && (
                    <button
                      onClick={() => navigate(`/dashboard/viajes/${activeConversacion.viaje_id}`)}
                      className="text-xs font-bold text-brand-600 bg-brand-500/10 hover:bg-brand-500/15 px-3.5 py-2 rounded-xl transition-all border border-brand-500/20 flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Ver Seguimiento</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Historial de Mensajes */}
              <ChatMessageList
                mensajes={mensajes}
                currentUserId={user?.id ?? ''}
                partnerNombre={activeConversacion.partner_nombre}
              />

              {/* Input Footer */}
              <ChatMessageInput
                onSend={(content) => sendMensaje(content, 'texto')}
                isSending={isSending}
                isReadOnly={isReadOnly}
              />
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-neutral-50/30 space-y-4">
              <div className="w-16 h-16 bg-brand-500/10 border border-brand-500/20 rounded-3xl flex items-center justify-center text-brand-600 shadow-inner">
                <MessageSquare className="w-7 h-7" />
              </div>
              <div className="max-w-md space-y-2">
                <h3 className="text-lg font-bold text-neutral-850 font-display uppercase tracking-wider">
                  CargaYa Chat Corporativo
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed max-w-[280px] mx-auto">
                  Selecciona una conversación activa de la barra lateral para iniciar la coordinación segura de tu flete.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default ChatPage
