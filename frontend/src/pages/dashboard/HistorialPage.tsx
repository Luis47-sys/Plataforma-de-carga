/**
 * CargaYa — Historial (Transportista)
 * Muestra rutas completadas y canceladas.
 */
import React, { useEffect } from 'react'
import { useRutaStore } from '@/store/rutaStore'
import RutaCard  from '@/components/transportista/RutaCard'
import { Alert } from '@/components/common'

const SkCard = () => (
  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 animate-pulse space-y-3">
    <div className="flex justify-between">
      <div className="space-y-1.5">
        <div className="h-4 bg-neutral-200 rounded w-52" /><div className="h-3 bg-neutral-100 rounded w-36" />
      </div>
      <div className="h-5 bg-neutral-100 rounded-full w-20" />
    </div>
    <div className="h-px bg-neutral-50" />
    <div className="grid grid-cols-2 gap-3">{[1,2].map(i => <div key={i} className="h-8 bg-neutral-100 rounded" />)}</div>
  </div>
)

const HistorialPage: React.FC = () => {
  const { rutas, meta, isLoading, error, fetchRutas, clearError } = useRutaStore()

  useEffect(() => { void fetchRutas({ historial: true }) }, []) // eslint-disable-line

  const handlePage = (p: number) => void fetchRutas({ historial: true, page: p })

  // Rutas en historial son bloqueadas: onDelete no hace nada (botón disabled)
  const noOp = () => { /* locked */ }

  const completadas = rutas.filter(r => r.estado === 'completado').length
  const canceladas  = rutas.filter(r => r.estado === 'cancelado').length

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Historial de rutas</h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          {meta.total} ruta{meta.total !== 1 ? 's' : ''} en historial
          {meta.total > 0 && ` · ${completadas} completada${completadas !== 1 ? 's' : ''} · ${canceladas} cancelada${canceladas !== 1 ? 's' : ''}`}
        </p>
      </div>

      {error && <Alert variant="error" onClose={clearError}>{error}</Alert>}

      {/* Resumen KPI */}
      {meta.total > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total',       value: meta.total,    color: 'bg-neutral-100  text-neutral-700' },
            { label: 'Completadas', value: completadas,   color: 'bg-purple-100   text-purple-700'  },
            { label: 'Canceladas',  value: canceladas,    color: 'bg-red-100      text-red-600'     },
          ].map(k => (
            <div key={k.label} className={`rounded-2xl p-4 text-center ${k.color}`}>
              <p className="text-2xl font-black">{k.value}</p>
              <p className="text-xs font-semibold mt-0.5">{k.label}</p>
            </div>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <SkCard key={i} />)}
        </div>
      ) : rutas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <span className="text-6xl">📋</span>
          <h3 className="text-lg font-bold text-neutral-800 mt-4">Sin historial aún</h3>
          <p className="text-sm text-neutral-500 mt-1">
            Aquí aparecerán tus rutas completadas y canceladas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rutas.map(r => <RutaCard key={r.id} ruta={r} onDelete={noOp} />)}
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
    </div>
  )
}

export default HistorialPage
