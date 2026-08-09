import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useViajeStore } from '@/store/viajeStore'
import { useAuthStore } from '@/store/authStore'
import TripProgressBar from '@/components/viajes/TripProgressBar'
import LiveTrackingMap from '@/components/viajes/LiveTrackingMap'
import { Alert, Button, StarRating } from '@/components/common'
import * as calificacionService from '@/services/calificacionService'
import type { Calificacion } from '@/services/calificacionService'
import type { ViajeEstado } from '@/types'
import {
  ArrowLeft,
  Building2,
  User,
  Phone,
  Navigation,
  CheckCircle2,
  Eye,
  Map
} from 'lucide-react'

// ─── Tarjeta: calificar al transportista (empresa, viaje completado) ──
const CalificarViajeCard: React.FC<{ viajeId: string }> = ({ viajeId }) => {
  const [calificacion, setCalificacion] = useState<Calificacion | null | undefined>(undefined)
  const [puntuacion, setPuntuacion] = useState(0)
  const [comentario, setComentario] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    calificacionService.getByViaje(viajeId).then(setCalificacion).catch(() => setCalificacion(null))
  }, [viajeId])

  const handleSubmit = async () => {
    if (puntuacion < 1) {
      setError('Selecciona al menos una estrella.')
      return
    }
    setIsSaving(true)
    setError(null)
    try {
      const nueva = await calificacionService.crearCalificacion(viajeId, puntuacion, comentario.trim() || undefined)
      setCalificacion(nueva)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al registrar la calificación.')
    } finally {
      setIsSaving(false)
    }
  }

  if (calificacion === undefined) return null

  return (
    <div className="bg-white rounded-3xl border border-neutral-150 shadow-sm p-6 space-y-3">
      <h4 className="text-xs font-bold tracking-wider text-neutral-400 uppercase font-display">
        Calificación al transportista
      </h4>
      {calificacion ? (
        <div className="space-y-2">
          <StarRating value={calificacion.puntuacion} readOnly />
          {calificacion.comentario && (
            <p className="text-xs text-neutral-500 italic bg-neutral-50 p-3 rounded-xl border border-neutral-100">
              "{calificacion.comentario}"
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {error && <Alert variant="error" onClose={() => setError(null)}>{error}</Alert>}
          <StarRating value={puntuacion} onChange={setPuntuacion} size={24} />
          <textarea
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Comentario opcional sobre el servicio..."
            rows={2}
            maxLength={500}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900 bg-white outline-none resize-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <Button id="btn-calificar" size="sm" isLoading={isSaving} disabled={isSaving} onClick={handleSubmit}>
            Enviar calificación
          </Button>
        </div>
      )}
    </div>
  )
}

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
      <div className="max-w-7xl mx-auto p-16 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-250 border-t-emerald-600 rounded-full animate-spin mx-auto" />
        <p className="text-sm font-bold text-neutral-500">Cargando seguimiento de viaje...</p>
      </div>
    )
  }

  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
  const fmtKg       = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`)
  const fmtDate     = (d: string) =>
    new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
  const fmtDateTime = (d: string) =>
    new Date(d).toLocaleString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

  const isAssignedCarrier = isTransportista && selectedViaje.transportista_id === user?.id

  return (
    <div className="max-w-7xl mx-auto space-y-6 py-2">
      {/* Back Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/dashboard/viajes')}
          className="inline-flex items-center gap-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 transition-colors bg-white px-3.5 py-2.5 rounded-xl border border-neutral-200 shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Mis Viajes</span>
        </button>
        <span className="text-[10px] font-bold text-neutral-450 bg-neutral-100 px-2.5 py-1.5 rounded-xl font-mono">
          ID: {selectedViaje.id.substring(0, 8)}
        </span>
      </div>

      {(error || localActionError) && (
        <Alert variant="error" onClose={() => { clearError(); setLocalActionError(null) }} className="rounded-2xl">
          {error ?? localActionError}
        </Alert>
      )}

      {/* 1. Línea de Progreso Visual */}
      <div className="bg-white rounded-3xl border border-neutral-150 p-6 shadow-sm">
        <TripProgressBar estado={selectedViaje.estado} />
      </div>

      {/* Grid Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Izquierda: Info & Acciones (5 Cols) */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            
            {/* Tarjeta de Ruta Principal */}
            <div className="bg-white rounded-3xl border border-neutral-150 shadow-sm p-6 space-y-4.5">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <span className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase font-display">
                  Detalles del Envío
                </span>
                <span className="text-xs font-bold text-neutral-600 bg-neutral-100 px-3 py-1 rounded-full border border-neutral-200/40">
                  {selectedViaje.tipo_mercancia}
                </span>
              </div>

              {/* Origen -> Destino */}
              <div className="bg-neutral-50 rounded-2xl p-4.5 space-y-3.5 border border-neutral-100">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center mt-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                    <span className="w-0.5 h-10 bg-neutral-200 my-1" />
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <p className="text-[9px] uppercase font-extrabold tracking-wider text-neutral-400">Origen</p>
                      <p className="text-sm font-bold text-neutral-800 mt-0.5">{selectedViaje.origen}</p>
                    </div>
                    <div>
                      <p className="text-[9px] uppercase font-extrabold tracking-wider text-neutral-400">Destino</p>
                      <p className="text-sm font-bold text-neutral-800 mt-0.5">{selectedViaje.destino}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                  <p className="text-[10px] font-bold text-neutral-450 uppercase tracking-wider">Tarifa</p>
                  <p className="text-xs font-black text-emerald-600 mt-1">
                    {fmtCurrency.format(selectedViaje.precio)}
                  </p>
                </div>
                <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                  <p className="text-[10px] font-bold text-neutral-450 uppercase tracking-wider">Peso</p>
                  <p className="text-xs font-black text-neutral-850 mt-1">
                    {fmtKg(selectedViaje.peso)}
                  </p>
                </div>
                <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                  <p className="text-[10px] font-bold text-neutral-450 uppercase tracking-wider">Recojo Prog.</p>
                  <p className="text-xs font-black text-neutral-850 mt-1">
                    {fmtDate(selectedViaje.fecha_carga)}
                  </p>
                </div>
              </div>

              {/* Fechas reales de salida y llegada */}
              {(selectedViaje.iniciado_at || selectedViaje.completado_at) && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-blue-50/60 p-3 rounded-2xl border border-blue-100/80">
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">🚛 Salió</p>
                    <p className="text-xs font-black text-blue-800 mt-1">
                      {selectedViaje.iniciado_at ? fmtDateTime(selectedViaje.iniciado_at) : 'Aún no sale'}
                    </p>
                  </div>
                  <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100/80">
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">🏁 Llegó</p>
                    <p className="text-xs font-black text-emerald-800 mt-1">
                      {selectedViaje.completado_at ? fmtDateTime(selectedViaje.completado_at) : 'En camino'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Tarjeta de Contactos */}
            <div className="bg-white rounded-3xl border border-neutral-150 shadow-sm p-6 space-y-4">
              <h4 className="text-xs font-bold tracking-wider text-neutral-400 uppercase font-display">
                Contactos de Coordinación
              </h4>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-neutral-50 border border-neutral-100">
                  <div className="p-2 rounded-xl bg-white border border-neutral-200/60 shadow-sm text-neutral-500 shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] text-neutral-400 uppercase font-extrabold tracking-wider">Empresa Solicitante</p>
                    <p className="text-xs font-bold text-neutral-800 truncate mt-0.5">{selectedViaje.empresa_nombre}</p>
                    <p className="text-[10px] text-neutral-450 truncate">{selectedViaje.empresa_email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-neutral-50 border border-neutral-100">
                  <div className="p-2 rounded-xl bg-white border border-neutral-200/60 shadow-sm text-neutral-500 shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[9px] text-neutral-400 uppercase font-extrabold tracking-wider">Transportista Asignado</p>
                    <p className="text-xs font-bold text-neutral-800 truncate mt-0.5">{selectedViaje.transportista_nombre}</p>
                    <p className="text-[10px] text-neutral-450 mt-0.5">Lic. {selectedViaje.transportista_licencia || '—'}</p>
                  </div>
                  {selectedViaje.transportista_telefono && (
                    <a
                      href={`tel:${selectedViaje.transportista_telefono}`}
                      className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all duration-200 shrink-0 cursor-pointer"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {isEmpresa && selectedViaje.estado === 'completada' && (
              <CalificarViajeCard viajeId={selectedViaje.id} />
            )}
          </div>

          {/* Panel de Control de Acciones */}
          <div className="pt-2">
            {isAssignedCarrier ? (
              <div className="bg-neutral-950 border border-neutral-800 rounded-3xl p-6 text-white space-y-4 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 blur-[50px] rounded-full pointer-events-none" />
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold flex items-center gap-2 font-display">
                    <Navigation className="w-4 h-4 text-brand-400" />
                    <span>Actualizar Estado del Viaje</span>
                  </h4>
                  <span className="text-[9px] bg-white/10 text-neutral-300 border border-white/5 px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider">
                    Conductor
                  </span>
                </div>

                {selectedViaje.estado === 'asignada' && (
                  <Button
                    id="btn-iniciar-recorrido"
                    onClick={() => handleStateTransition('en_transito')}
                    disabled={isUpdating}
                    variant="primary"
                    size="md"
                    className="w-full justify-center py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold shadow-lg shadow-brand-500/15 cursor-pointer"
                  >
                    {isUpdating ? 'Actualizando...' : '🚛 Iniciar Ruta (En tránsito)'}
                  </Button>
                )}

                {selectedViaje.estado === 'en_transito' && (
                  <Button
                    id="btn-marcar-entregado"
                    onClick={() => handleStateTransition('completada')}
                    disabled={isUpdating}
                    variant="primary"
                    size="md"
                    className="w-full justify-center py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg shadow-emerald-500/15 cursor-pointer"
                  >
                    {isUpdating ? 'Actualizando...' : '✅ Marcar Entrega Exitosa'}
                  </Button>
                )}

                {selectedViaje.estado === 'completada' && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center text-xs font-bold text-emerald-400 flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Este viaje ha sido entregado correctamente.</span>
                  </div>
                )}
              </div>
            ) : isEmpresa ? (
              <div className="bg-blue-500/5 border border-blue-500/10 rounded-3xl p-5 text-blue-900 space-y-2">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-500" />
                  <h5 className="text-xs font-bold text-blue-800">Modo de Monitoreo en Vivo</h5>
                </div>
                <p className="text-[11px] text-neutral-500 leading-relaxed font-semibold">
                  Estás visualizando la telemetría GPS y la ubicación del flete en tiempo real. Los cambios de estado son administrados por el conductor asignado.
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Derecha: Mapa tracking */}
        <div className="lg:col-span-7 flex flex-col h-[520px] lg:h-auto">
          <div className="bg-white rounded-3xl border border-neutral-150 p-3 shadow-sm h-full flex flex-col">
            <div className="flex items-center gap-2 px-3 py-2 border-b border-neutral-100 mb-3 text-neutral-700 font-bold text-xs">
              <Map className="w-4.5 h-4.5 text-neutral-400" />
              <span>Mapa de Telemetría GPS en Vivo</span>
            </div>
            <div className="flex-1 h-full rounded-2xl overflow-hidden border border-neutral-100">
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
    </div>
  )
}

export default ViajeDetailPage
