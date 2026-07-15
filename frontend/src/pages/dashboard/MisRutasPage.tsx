/**
 * CargaYa — Mis Rutas de Retorno (Transportista)
 * Lista de rutas disponibles con filtros y delete modal.
 */
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useRutaStore } from '@/store/rutaStore'
import { useVehiculoStore } from '@/store/vehiculoStore'
import RutaCard  from '@/components/transportista/RutaCard'
import { Alert, Button } from '@/components/common'
import type { RutaRetorno } from '@/types'
import { ROUTES } from '@/utils/constants'

const SkCard = () => (
  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 animate-pulse space-y-3">
    <div className="flex justify-between">
      <div className="space-y-1.5">
        <div className="h-4 bg-neutral-200 rounded w-52" />
        <div className="h-3 bg-neutral-100 rounded w-36" />
      </div>
      <div className="h-5 bg-neutral-100 rounded-full w-20" />
    </div>
    <div className="h-px bg-neutral-50" />
    <div className="grid grid-cols-2 gap-3">
      {[1,2].map(i => <div key={i} className="h-8 bg-neutral-100 rounded" />)}
    </div>
  </div>
)

const MisRutasPage: React.FC = () => {
  const { rutas, meta, isLoading, isDeleting, error, fetchRutas, deleteRuta, clearError } = useRutaStore()
  const { fetchVehiculos } = useVehiculoStore()
  const [deleteTarget, setDeleteTarget] = useState<RutaRetorno | null>(null)
  const [deleteError, setDeleteError]   = useState<string | null>(null)

  useEffect(() => {
    void fetchRutas({ estado: 'disponible' })
    void fetchVehiculos()
  }, []) // eslint-disable-line

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleteError(null)
    try { await deleteRuta(deleteTarget.id); setDeleteTarget(null) }
    catch (e) { setDeleteError(e instanceof Error ? e.message : 'Error al cancelar ruta') }
  }

  const handlePage = (p: number) => void fetchRutas({ estado: 'disponible', page: p })

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 font-display">Mis rutas</h1>
          <p className="text-sm text-neutral-500 mt-0.5">{meta.total} ruta{meta.total !== 1 ? 's' : ''} disponible{meta.total !== 1 ? 's' : ''}</p>
        </div>
        <Link to={ROUTES.DASHBOARD_RUTAS_NUEVA}>
          <Button id="btn-nueva-ruta" variant="primary" size="md">+ Nueva ruta</Button>
        </Link>
      </div>

      {error      && <Alert variant="error" onClose={clearError}>{error}</Alert>}
      {deleteError && <Alert variant="error" onClose={() => setDeleteError(null)}>{deleteError}</Alert>}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <SkCard key={i} />)}
        </div>
      ) : rutas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <span className="text-6xl">🗺️</span>
          <h3 className="text-lg font-bold text-neutral-800 mt-4">Sin rutas disponibles</h3>
          <p className="text-sm text-neutral-500 mt-1">Publica tu primera ruta de retorno y empieza a recibir cargas.</p>
          <div className="mt-5">
            <Link to={ROUTES.DASHBOARD_RUTAS_NUEVA}>
              <Button id="btn-primera-ruta" variant="primary" size="md">Publicar primera ruta</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rutas.map(r => <RutaCard key={r.id} ruta={r} onDelete={setDeleteTarget} />)}
        </div>
      )}

      {meta.totalPages > 1 && !isLoading && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button onClick={() => handlePage(meta.page - 1)} disabled={meta.page <= 1}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-sm text-neutral-600 hover:bg-neutral-50 disabled:opacity-40">
            ← Anterior
          </button>
          <span className="text-sm text-neutral-500 px-2">Página {meta.page} de {meta.totalPages}</span>
          <button onClick={() => handlePage(meta.page + 1)} disabled={meta.page >= meta.totalPages}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-sm text-neutral-600 hover:bg-neutral-50 disabled:opacity-40">
            Siguiente →
          </button>
        </div>
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-5"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100 mx-auto">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-red-600">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
              </svg>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-neutral-900">¿Cancelar esta ruta?</h3>
              <p className="text-sm text-neutral-500 mt-1">
                La ruta <strong>{deleteTarget.origen} → {deleteTarget.destino}</strong> pasará a estado <span className="text-red-600 font-semibold">cancelado</span>.
              </p>
            </div>
            {deleteError && <p className="text-xs text-red-500 text-center">{deleteError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-60">
                Volver
              </button>
              <button onClick={handleDeleteConfirm} disabled={isDeleting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60">
                {isDeleting && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                Cancelar ruta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MisRutasPage
