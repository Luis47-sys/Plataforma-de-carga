/**
 * CargaYa — Store global (Zustand)
 *
 * Archivo de inicialización del estado global.
 * En Sprint 1 solo exporta tipos y estructura base.
 *
 * Stores que se agregarán por sprint:
 * - authStore   (Sprint 2) — sesión del usuario
 * - cargaStore  (Sprint 3) — listado de cargas
 * - rutaStore   (Sprint 4) — rutas de transportistas
 * - uiStore     (Sprint 5) — estado de la UI (modals, etc.)
 */

import { create } from 'zustand'

// ─── UI Store base ────────────────────────────────────────────
// Maneja estado de UI global (notificaciones, modals, etc.)
interface UIState {
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),
}))

/**
 * Stores adicionales se crearán en archivos separados:
 * - store/authStore.ts    (Sprint 2)
 * - store/cargaStore.ts   (Sprint 3)
 * - store/rutaStore.ts    (Sprint 4)
 */
