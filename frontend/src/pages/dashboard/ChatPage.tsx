import React, { useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useChatStore } from '@/store/chatStore'
import { useAuthStore } from '@/store/authStore'
import ChatSidebar from '@/components/chat/ChatSidebar'
import ChatMessageList from '@/components/chat/ChatMessageList'
import ChatMessageInput from '@/components/chat/ChatMessageInput'
import { Alert } from '@/components/common'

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

  // 1. Cargar lista de conversaciones al montar
  useEffect(() => {
    void fetchConversaciones()
  }, []) // eslint-disable-line

  // 2. Seleccionar conversación por URL param o primera de la lista
  useEffect(() => {
    if (conversacionId) {
      void selectConversacion(conversacionId)
    } else if (conversaciones.length > 0 && !activeConversacion) {
      void selectConversacion(conversaciones[0]!.id)
    }
  }, [conversacionId, conversaciones]) // eslint-disable-line

  // 3. Polling en segundo plano cada 3 segundos para actualización automática de la conversación activa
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
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-2 h-[calc(100vh-5rem)] flex flex-col">
      {error && (
        <div className="mb-2">
          <Alert variant="error" onClose={clearError}>{error}</Alert>
        </div>
      )}

      {/* Main WhatsApp Web Layout Container */}
      <div className="bg-white rounded-3xl border border-neutral-200 shadow-xl flex-1 flex overflow-hidden">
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
              <div className="px-6 py-3.5 border-b border-neutral-200 bg-neutral-50/90 flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={[
                      'w-10 h-10 rounded-full flex items-center justify-center text-base font-black shadow-sm shrink-0 border',
                      activeConversacion.partner_role === 'empresa'
                        ? 'bg-blue-100 text-blue-800 border-blue-200'
                        : 'bg-amber-100 text-amber-800 border-amber-200',
                    ].join(' ')}
                  >
                    {activeConversacion.partner_role === 'empresa' ? '🏢' : '🚚'}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-neutral-900 truncate">
                      {activeConversacion.partner_nombre}
                    </h3>
                    <p className="text-xs font-semibold text-emerald-700 truncate">
                      📍 {activeConversacion.origen} → {activeConversacion.destino} · ({activeConversacion.tipo_mercancia})
                    </p>
                  </div>
                </div>

                {/* Acciones y Estado del Viaje */}
                <div className="flex items-center gap-3 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white border border-neutral-200 text-neutral-700 shadow-sm uppercase">
                    Estado: {activeConversacion.viaje_estado ?? activeConversacion.carga_estado}
                  </span>

                  {activeConversacion.viaje_id && (
                    <button
                      onClick={() => navigate(`/dashboard/viajes/${activeConversacion.viaje_id}`)}
                      className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors border border-emerald-200 flex items-center gap-1"
                    >
                      <span>🗺️</span>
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
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-neutral-50/50 space-y-4">
              <div className="w-20 h-20 bg-emerald-100/70 rounded-full flex items-center justify-center text-4xl shadow-inner">
                💬
              </div>
              <div className="max-w-md space-y-1.5">
                <h3 className="text-xl font-extrabold text-neutral-900 font-display">
                  CargaYa Chat Privado
                </h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Selecciona una conversación del panel izquierdo para comunicarte de forma directa y segura con la empresa o transportista.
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
