/**
 * CargaYa — Reset central de stores de dominio
 *
 * Los stores de Zustand viven en memoria durante toda la sesión del tab
 * del navegador — no se destruyen al desmontar componentes. Si un usuario
 * cierra sesión y otro inicia sesión en la misma pestaña sin recargar la
 * página, sin este reset seguirían viéndose cargas, chats, postulaciones,
 * etc. del usuario anterior hasta que cada fetch individual sobreescriba
 * el estado (y si algún fetch falla, ese dato viejo se queda pegado).
 *
 * Se llama al cerrar sesión y antes de fijar el nuevo usuario en login/registro.
 */

import { useCargaStore } from './cargaStore'
import { useChatStore } from './chatStore'
import { useNotificacionStore } from './notificacionStore'
import { usePostulacionStore } from './postulacionStore'
import { useViajeStore } from './viajeStore'
import { useRutaStore } from './rutaStore'
import { useVehiculoStore } from './vehiculoStore'
import { useMarketplaceStore } from './marketplaceStore'
import { useDashboardEjecutivoStore } from './dashboardEjecutivoStore'
import { useRecommendationStore } from './recommendationStore'

const DEFAULT_META = { page: 1, limit: 10, total: 0, totalPages: 0 }

const DEFAULT_MARKETPLACE_FILTERS = {
  origen:         '',
  destino:        '',
  fecha_carga:    '',
  peso_max:       undefined,
  tipo_mercancia: '',
  precio_min:     undefined,
  page:           1,
  limit:          10,
}

export const resetAllStores = (): void => {
  useCargaStore.setState({
    cargas: [], selectedCarga: null, meta: DEFAULT_META,
    isLoading: false, isSaving: false, isDeleting: false, error: null, activeFilter: undefined,
  })

  useChatStore.setState({
    conversaciones: [], activeConversacion: null, mensajes: [], unreadTotal: 0,
    isLoading: false, isSending: false, error: null,
  })

  useNotificacionStore.setState({ items: [], unreadCount: 0, isLoading: false })

  usePostulacionStore.setState({
    misPostulaciones: [], postulacionesPorCarga: {}, isLoading: false, error: null,
  })

  useViajeStore.setState({
    viajesActivos: [], historialViajes: [], selectedViaje: null,
    isLoading: false, isUpdating: false, error: null,
  })

  useRutaStore.setState({
    rutas: [], selected: null, meta: DEFAULT_META,
    isLoading: false, isSaving: false, isDeleting: false, error: null, activeFilter: undefined,
  })

  useVehiculoStore.setState({
    vehiculos: [], selected: null, isLoading: false, isSaving: false, isDeleting: false, error: null,
  })

  useMarketplaceStore.setState({
    cargas: [], meta: DEFAULT_META, selected: null, isLoading: false, error: null,
    filters: DEFAULT_MARKETPLACE_FILTERS,
  })

  useDashboardEjecutivoStore.setState({ periodo: 'todos', data: null, isLoading: false, error: null })

  useRecommendationStore.setState({ cargas: [], meta: null, radiusKm: 100, isLoading: false, error: null })
}
