import { create } from 'zustand'
import * as notificacionService from '@/services/notificacionService'
import type { NotificacionItem } from '@/types'

interface NotificacionState {
  items:       NotificacionItem[]
  unreadCount: number
  isLoading:   boolean
}

interface NotificacionActions {
  fetchNotificaciones: () => Promise<void>
}

export const useNotificacionStore = create<NotificacionState & NotificacionActions>((set) => ({
  items:       [],
  unreadCount: 0,
  isLoading:   false,

  fetchNotificaciones: async () => {
    set({ isLoading: true })
    try {
      const { items, unreadCount } = await notificacionService.getNotificaciones()
      set({ items, unreadCount, isLoading: false })
    } catch {
      // Silencioso — no interrumpir la UI por un fallo de polling
      set({ isLoading: false })
    }
  },
}))
