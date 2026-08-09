/**
 * CargaYa — Mis Ofertas (Transportista)
 *
 * Lista las postulaciones que el transportista ha enviado a cargas del
 * marketplace, con su estado (pendiente / aceptada / rechazada) y la
 * opción de cancelar las que siguen pendientes.
 */

import React, { useEffect, useState } from 'react'
import { usePostulacionStore } from '@/store/postulacionStore'
import { Alert, Button } from '@/components/common'
import type { PostulacionConCarga, PostulacionEstado } from '@/types'

const ESTADO_CONFIG: Record<PostulacionEstado, { label: string; bg: string; text: string }> = {
  pendiente: { label: 'Pendiente', bg: 'bg-amber-100',   text: 'text-amber-700' },
  aceptada:  { label: 'Aceptada',  bg: 'bg-emerald-100', text: 'text-emerald-700' },
  rechazada: { label: 'Rechazada', bg: 'bg-red-100',      text: 'text-red-700' },
}

const CardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 animate-pulse space-y-3">
    <div className="flex justify-between">
      <div className="h-4 bg-neutral-200 rounded w-48" />
      <div className="h-5 bg-neutral-100 rounded-full w-20" />
    </div>
    <div className="h-3 bg-neutral-100 rounded w-32" />
  </div>
)

const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
const fmtDate = (d: string) =>
  new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })

const MisOfertasPage: React.FC = () => {
  const { misPostulaciones, isLoading, error, fetchMisPostulaciones, cancelarPostulacionACarga, clearError } = usePostulacionStore()
  const [cancelTarget, setCancelTarget] = useState<PostulacionConCarga | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)

  useEffect(() => {
    void fetchMisPostulaciones()
  }, []) // eslint-disable-line

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return
    setIsCancelling(true)
    setCancelError(null)
    try {
      await cancelarPostulacionACarga(cancelTarget.carga_id)
      setCancelTarget(null)
    } catch (e) {
      setCancelError(e instanceof Error ? e.message : 'Error al cancelar la postulación.')
    } finally {
      setIsCancelling(false)
    }
  }

  const pendientes = misPostulaciones.filter((p) => p.estado === 'pendiente').length

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Mis ofertas</h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          {isLoading ? 'Cargando...' : `${misPostulaciones.length} postulaciones enviadas · ${pendientes} pendientes`}
        </p>
      </div>

      {error && <Alert variant="error" onClose={clearError}>{error}</Alert>}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : misPostulaciones.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <span className="text-6xl">📨</span>
          <h3 className="text-lg font-bold text-neutral-800 mt-4">Aún no has enviado postulaciones</h3>
          <p className="text-sm text-neutral-500 mt-1">
            Explora el Marketplace y postúlate a cargas de retorno para verlas aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {misPostulaciones.map((p) => {
            const estadoInfo = ESTADO_CONFIG[p.estado]
            return (
              <div key={p.id} className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-neutral-800">{p.origen} → {p.destino}</p>
                    <p className="text-xs text-neutral-400 mt-0.5">{p.empresa_nombre} · {p.tipo_mercancia}</p>
                  </div>
                  <span className={`shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full ${estadoInfo.bg} ${estadoInfo.text}`}>
                    {estadoInfo.label}
                  </span>
                </div>

                <div className="h-px bg-neutral-50" />

                <div className="flex items-center justify-between text-xs">
                  <div className="flex gap-4 text-neutral-500">
                    <span><strong className="text-neutral-700">{fmtCurrency.format(p.precio)}</strong></span>
                    <span>Recojo: {fmtDate(p.fecha_carga)}</span>
                  </div>
                  {p.estado === 'pendiente' && (
                    <button
                      onClick={() => setCancelTarget(p)}
                      className="text-red-600 font-bold hover:text-red-700 transition-colors"
                    >
                      Cancelar postulación
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal de confirmación de cancelación */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setCancelTarget(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <h3 className="text-lg font-bold text-neutral-900">¿Cancelar postulación?</h3>
              <p className="text-sm text-neutral-500 mt-1">
                Tu postulación para <strong>{cancelTarget.origen} → {cancelTarget.destino}</strong> será cancelada.
              </p>
            </div>
            {cancelError && <p className="text-xs text-red-500 text-center">{cancelError}</p>}
            <div className="flex gap-3">
              <Button variant="secondary" size="md" className="flex-1" onClick={() => setCancelTarget(null)} disabled={isCancelling}>
                Volver
              </Button>
              <Button variant="danger" size="md" className="flex-1" onClick={handleCancelConfirm} isLoading={isCancelling} disabled={isCancelling}>
                Sí, cancelar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MisOfertasPage
