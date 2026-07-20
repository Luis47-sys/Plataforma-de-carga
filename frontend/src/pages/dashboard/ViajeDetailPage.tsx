import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useViajeStore } from '@/store/viajeStore'
import { useAuthStore } from '@/store/authStore'
import TripProgressBar from '@/components/viajes/TripProgressBar'
import LiveTrackingMap from '@/components/viajes/LiveTrackingMap'
import { Alert, Button } from '@/components/common'
import type { ViajeEstado } from '@/types'

export const ViajeDetailPage: React.FC = () => {
  const { id }     = useParams<{ id: string }>()
  const navigate = useNavigate()
  const user     = useAuthStore((state) => state.user)
  const isTransportista = user?.role === 'transportista'
  const isEmpresa       = user?.role === 'empresa'

  const {
    selectedViaje,
    isLoading,
    isUpdating,
    error,
    fetchViajeById,
    updateEstado,
    clearError,
  } = useViajeStore()

  const [localActionError, setLocalActionError] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      void fetchViajeById(id)
    }
  }, [id]) // eslint-disable-line

  const handleStateTransition = async (nextState: ViajeEstado) => {
    if (!id) return
    setLocalActionError(null)
    try {
      await updateEstado(id, nextState)
    } catch (err) {
      setLocalActionError(err instanceof Error ? err.message : 'Error al actualizar estado')
    }
  }

  if (isLoading || !selectedViaje) {
    return (
      <div className="max-w-7xl mx-auto p-8 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto" />
        <p className="text-sm font-bold text-neutral-500">Cargando seguimiento de viaje...</p>
      </div>
    )
  }

  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
  const fmtKg       = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`)
  const fmtDate     = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })

  const isAssignedCarrier = isTransportista && selectedViaje.transportista_id === user?.id

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 py-2">
      {/* Back Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/dashboard/viajes')}
          className="inline-flex items-center gap-2 text-xs font-extrabold text-neutral-600 hover:text-neutral-900 transition-colors bg-white px-3.5 py-2 rounded-xl border border-neutral-200 shadow-sm"
        >
          ← Volver a Mis Viajes
        </button>
        <span className="text-xs font-bold text-neutral-400 font-mono">
          ID Viaje: {selectedViaje.id.substring(0, 8)}...
        </span>
      </div>

      {(error || localActionError) && (
        <Alert variant="error" onClose={() => { clearError(); setLocalActionError(null) }}>
          {error ?? localActionError}
        </Alert>
      )}

      {/* 1. Línea de Progreso Visual */}
      <TripProgressBar estado={selectedViaje.estado} />

      {/* Grid Principal: Info Izquierda | Mapa Derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Izquierda: Info & Acciones (5 Cols) */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Tarjeta de Ruta Principal */}
            <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-50 pb-3">
                <span className="text-[10px] font-extrabold tracking-wider text-neutral-400 uppercase">
                  Detalles Logísticos
                </span>
                <span className="text-xs font-bold text-neutral-600 bg-neutral-100 px-2.5 py-1 rounded-full">
                  {selectedViaje.tipo_mercancia}
                </span>
              </div>

              {/* Origen -> Destino */}
              <div className="bg-neutral-50 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="w-0.5 h-8 bg-neutral-200" />
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <p className="text-[10px] uppercase font-bold text-neutral-400">Origen</p>
                      <p className="text-sm font-bold text-neutral-800">{selectedViaje.origen}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-neutral-400">Destino</p>
                      <p className="text-sm font-bold text-neutral-800">{selectedViaje.destino}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-neutral-50/60 p-2.5 rounded-2xl">
                  <p className="text-[10px] text-neutral-400 uppercase font-semibold">Precio</p>
                  <p className="text-xs font-black text-emerald-600 mt-0.5">
                    {fmtCurrency.format(selectedViaje.precio)}
                  </p>
                </div>
                <div className="bg-neutral-50/60 p-2.5 rounded-2xl border-x border-neutral-50">
                  <p className="text-[10px] text-neutral-400 uppercase font-semibold">Peso</p>
                  <p className="text-xs font-black text-neutral-800 mt-0.5">
                    {fmtKg(selectedViaje.peso)}
                  </p>
                </div>
                <div className="bg-neutral-50/60 p-2.5 rounded-2xl">
                  <p className="text-[10px] text-neutral-400 uppercase font-semibold">Fecha</p>
                  <p className="text-xs font-black text-neutral-800 mt-0.5">
                    {fmtDate(selectedViaje.fecha_carga)}
                  </p>
                </div>
              </div>
            </div>

            {/* Tarjeta de Contacto Empresa / Transportista */}
            <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm p-6 space-y-3">
              <h4 className="text-xs font-extrabold tracking-wider text-neutral-400 uppercase">
                Contactos del Viaje
              </h4>
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50">
                  <div className="space-y-0.5">
                    <p className="text-[10px] text-neutral-400 uppercase font-bold">Empresa Solicitante</p>
                    <p className="text-xs font-bold text-neutral-800">{selectedViaje.empresa_nombre}</p>
                  </div>
                  <span className="text-xs text-neutral-400">{selectedViaje.empresa_email}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-neutral-50">
                  <div className="space-y-0.5">
                    <p className="text-[10px] text-neutral-400 uppercase font-bold">Transportista Asignado</p>
                    <p className="text-xs font-bold text-neutral-800">{selectedViaje.transportista_nombre}</p>
                    <p className="text-[10px] text-neutral-400">Lic. {selectedViaje.transportista_licencia || '—'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-neutral-700">{selectedViaje.transportista_telefono || '—'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Panel de Control de Acciones (EXCLUSIVO TRANSPORTISTA ASIGNADO) */}
          <div className="pt-2">
            {isAssignedCarrier ? (
              <div className="bg-neutral-900 rounded-3xl p-6 text-white space-y-4 shadow-xl">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <span>🎮</span> Panel de Control del Transportista
                  </h4>
                  <span className="text-[10px] bg-white/10 text-neutral-300 px-2 py-0.5 rounded-full uppercase font-mono">
                    Acceso Autorizado
                  </span>
                </div>

                {selectedViaje.estado === 'asignada' && (
                  <Button
                    id="btn-iniciar-recorrido"
                    onClick={() => handleStateTransition('en_transito')}
                    disabled={isUpdating}
                    variant="primary"
                    size="md"
                    className="w-full justify-center py-3 bg-amber-500 hover:bg-amber-600 text-neutral-950 font-black shadow-lg"
                  >
                    {isUpdating ? 'Actualizando...' : '🚛 Iniciar Recorrido (En tránsito)'}
                  </Button>
                )}

                {selectedViaje.estado === 'en_transito' && (
                  <Button
                    id="btn-marcar-entregado"
                    onClick={() => handleStateTransition('completada')}
                    disabled={isUpdating}
                    variant="primary"
                    size="md"
                    className="w-full justify-center py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-black shadow-lg"
                  >
                    {isUpdating ? 'Actualizando...' : '✅ Marcar Carga Entregada (Completar)'}
                  </Button>
                )}

                {selectedViaje.estado === 'completada' && (
                  <div className="p-3 bg-emerald-500/20 rounded-2xl border border-emerald-500/30 text-center text-xs font-bold text-emerald-300">
                    🎉 Este viaje fue completado y archivado exitosamente.
                  </div>
                )}
              </div>
            ) : isEmpresa ? (
              <div className="bg-blue-50/80 border border-blue-200/60 rounded-3xl p-5 text-blue-900 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-base">👁️</span>
                  <h5 className="text-xs font-bold">Modo Seguimiento de Empresa</h5>
                </div>
                <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
                  Estás observando el mapa y la ubicación del transportista en vivo. Solo el transportista asignado tiene permisos para cambiar de estado.
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Derecha: Mapa Interactivo de Tracking (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col h-[520px] lg:h-auto">
          <div className="flex-1 h-full">
            <LiveTrackingMap
              origen={selectedViaje.origen}
              destino={selectedViaje.destino}
              estado={selectedViaje.estado}
              latitudActual={selectedViaje.latitud_actual}
              longitudActual={selectedViaje.longitud_actual}
            />
          </div>
        </div>

      </div>
    </div>
  )
}

export default ViajeDetailPage
