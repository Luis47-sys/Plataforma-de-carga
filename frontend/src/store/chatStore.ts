import { create } from 'zustand'
import * as chatService from '@/services/chatService'
import type { ConversacionConDetalles, Mensaje, MensajeTipo } from '@/types'

interface ChatState {
  conversaciones:     ConversacionConDetalles[]
  activeConversacion: ConversacionConDetalles | null
  mensajes:           Mensaje[]
  unreadTotal:        number
  isLoading:          boolean
  isSending:          boolean
  error:              string | null
}

interface ChatActions {
  fetchConversaciones:     () => Promise<void>
  selectConversacion:      (id: string) => Promise<void>
  fetchMensajes:           (conversacionId: string) => Promise<void>
  sendMensaje:             (content: string, tipo?: MensajeTipo) => Promise<void>
  fetchUnreadCount:        () => Promise<void>
  clearActiveConversacion: () => void
  clearError:              () => void
}

export const useChatStore = create<ChatState & ChatActions>((set, get) => ({
  conversaciones:     [],
  activeConversacion: null,
  mensajes:           [],
  unreadTotal:        0,
  isLoading:          false,
  isSending:          false,
  error:              null,

  fetchConversaciones: async () => {
    try {
      const data = await chatService.getConversaciones()
      set({ conversaciones: data })
      void get().fetchUnreadCount()
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al cargar conversaciones',
      })
    }
  },

  selectConversacion: async (id: string) => {
    set({ isLoading: true, error: null })
    try {
      const { conversacion, mensajes } = await chatService.getMensajes(id)
      set({
        activeConversacion: conversacion,
        mensajes,
        isLoading: false,
      })
      // Refrescar lista de conversaciones para actualizar badges
      void get().fetchConversaciones()
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al abrir la conversación',
        isLoading: false,
      })
    }
  },

  fetchMensajes: async (conversacionId: string) => {
    try {
      const { conversacion, mensajes } = await chatService.getMensajes(conversacionId)
      set({ activeConversacion: conversacion, mensajes })
    } catch {
      // Ignorar errores silenciosos en refrescos en segundo plano
    }
  },

  sendMensaje: async (content: string, tipo: MensajeTipo = 'texto') => {
    const active = get().activeConversacion
    if (!active) return

    set({ isSending: true, error: null })
    try {
      const nuevoMensaje = await chatService.sendMensaje(active.id, content, tipo)
      
      // Agregar mensaje optimistamente al estado local
      set((state) => ({
        mensajes: [...state.mensajes, nuevoMensaje],
        isSending: false,
      }))

      // Refrescar conversación para actualizar el preview de último mensaje
      void get().fetchConversaciones()
    } catch (e) {
      set({
        error: e instanceof Error ? e.message : 'Error al enviar mensaje',
        isSending: false,
      })
      throw e
    }
  },

  fetchUnreadCount: async () => {
    try {
      const count = await chatService.getUnreadCount()
      set({ unreadTotal: count })
    } catch {
      // Silencioso
    }
  },

  clearActiveConversacion: () => set({ activeConversacion: null, mensajes: [] }),
  clearError:              () => set({ error: null }),
}))
