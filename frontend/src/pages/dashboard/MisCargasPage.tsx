/**
 * CargaYa — Mis Cargas (Empresa)
 *
 * Lista paginada de cargas de la empresa autenticada.
 * Tabs de filtro por estado.
 * Botón "Nueva carga" en el header.
 * Estado vacío con CTA.
 */

import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCargaStore } from '@/store/cargaStore'
import CargaCard          from '@/components/cargas/CargaCard'
import DeleteConfirmModal  from '@/components/cargas/DeleteConfirmModal'
import { Alert, Button }  from '@/components/common'
import type { Carga, CargaEstado } from '@/types'
import { ROUTES } from '@/utils/constants'
import PostulantesModal from '@/components/cargas/PostulantesModal'

// ─── Tabs de filtro ───────────────────────────────────────────
interface Tab { label: string; value: CargaEstado | undefined }
const TABS: Tab[] = [
  { label: 'Todas',     value: undefined     },
  { label: 'Activas',   value: 'activa'      },
  { label: 'Pendientes',value: 'pendiente'   },
  { label: 'Canceladas',value: 'cancelada'   },
]

// ─── Skeleton card ────────────────────────────────────────────
const CargaCardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 animate-pulse space-y-3">
    <div className="flex justify-between">
      <div className="space-y-1.5">
        <div className="h-4 bg-neutral-200 rounded w-48" />
        <div className="h-3 bg-neutral-100 rounded w-28" />
      </div>
      <div className="h-5 bg-neutral-100 rounded-full w-20" />
    </div>
    <div className="h-px bg-neutral-50" />
    <div className="grid grid-cols-3 gap-3">
      {[1,2,3].map(i => <div key={i} className="h-8 bg-neutral-100 rounded" />)}
    </div>
  </div>
)

// ─── Página principal ─────────────────────────────────────────
const MisCargasPage: React.FC = () => {
  const {
    cargas, meta, isLoading, isDeleting, error,
    fetchCargas, deleteCarga, updateCarga, clearError,
  } = useCargaStore()

  const [activeTab,     setActiveTab]     = useState<CargaEstado | undefined>(undefined)
  const [cargaToDelete, setCargaToDelete] = useState<Carga | null>(null)
  const [cargaForPostulantes, setCargaForPostulantes] = useState<Carga | null>(null)
  const [deleteError,   setDeleteError]   = useState<string | null>(null)

  useEffect(() => {
    void fetchCargas({ estado: activeTab, page: 1 })
  }, [activeTab]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleTabChange = (tab: CargaEstado | undefined) => {
    setActiveTab(tab)
  }

  const handleActivate = async (carga: Carga) => {
    await updateCarga(carga.id, { estado: 'activa' })
  }

  const handleDeleteConfirm = async () => {
    if (!cargaToDelete) return
    setDeleteError(null)
    try {
      await deleteCarga(cargaToDelete.id)
      setCargaToDelete(null)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Error al cancelar la carga.')
    }
  }

  const handlePageChange = (newPage: number) => {
    void fetchCargas({ estado: activeTab, page: newPage })
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 font-display">Mis cargas</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            {meta.total} {meta.total === 1 ? 'carga publicada' : 'cargas publicadas'}
          </p>
        </div>
        <Link to={ROUTES.DASHBOARD_CARGAS_NUEVA}>
          <Button id="btn-nueva-carga" variant="primary" size="md">
            <span className="mr-1.5">+</span> Nueva carga
          </Button>
        </Link>
      </div>

      {/* Errores */}
      {error      && <Alert variant="error"   onClose={clearError}>{error}</Alert>}
      {deleteError && <Alert variant="error"   onClose={() => setDeleteError(null)}>{deleteError}</Alert>}

      {/* Tabs de filtro */}
      <div className="flex gap-1 bg-neutral-100 p-1 rounded-xl w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            id={`tab-${tab.label.toLowerCase()}`}
            onClick={() => handleTabChange(tab.value)}
            className={[
              'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150',
              activeTab === tab.value
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-700',
            ].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lista */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <CargaCardSkeleton key={i} />)}
        </div>
      ) : cargas.length === 0 ? (
        /* Estado vacío */
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <span className="text-6xl">📦</span>
          <h3 className="text-lg font-bold text-neutral-800 mt-4">No hay cargas aquí</h3>
          <p className="text-sm text-neutral-500 mt-1">
            {activeTab
              ? `No tienes cargas con estado "${activeTab}".`
              : 'Aún no has publicado ninguna carga.'}
          </p>
          {!activeTab && (
            <Link to={ROUTES.DASHBOARD_CARGAS_NUEVA} className="mt-5 inline-block">
              <Button id="btn-primera-carga" variant="primary" size="md">
                Publicar primera carga
              </Button>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cargas.map((carga) => (
            <CargaCard
              key={carga.id}
              carga={carga}
              onDelete={setCargaToDelete}
              onViewPostulantes={setCargaForPostulantes}
              onActivate={handleActivate}
            />
          ))}
        </div>
      )}

      {/* Paginación */}
      {meta.totalPages > 1 && !isLoading && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => handlePageChange(meta.page - 1)}
            disabled={meta.page <= 1}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-sm text-neutral-600
              hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Anterior
          </button>
          <span className="text-sm text-neutral-500 px-2">
            Página {meta.page} de {meta.totalPages}
          </span>
          <button
            onClick={() => handlePageChange(meta.page + 1)}
            disabled={meta.page >= meta.totalPages}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 text-sm text-neutral-600
              hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Siguiente →
          </button>
        </div>
      )}

      {/* Modal de confirmación */}
      <DeleteConfirmModal
        carga={cargaToDelete}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setCargaToDelete(null)}
      />

      {/* Modal de postulantes */}
      {cargaForPostulantes && (
        <PostulantesModal
          carga={cargaForPostulantes}
          onClose={() => setCargaForPostulantes(null)}
          onAccepted={() => {
            void fetchCargas({ estado: activeTab, page: meta.page })
          }}
        />
      )}
    </div>
  )
}

export default MisCargasPage
