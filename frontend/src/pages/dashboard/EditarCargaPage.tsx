/**
 * CargaYa — Editar Carga (Empresa)
 *
 * Carga el ID de la URL, obtiene los datos del servidor
 * y renderiza el formulario prellenado.
 */

import React, { useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useCargaStore }  from '@/store/cargaStore'
import CargaForm           from '@/components/cargas/CargaForm'
import { Alert }           from '@/components/common'
import { ROUTES } from '@/utils/constants'
import type { CreateCargaPayload } from '@/types'

const EditarCargaPage: React.FC = () => {
  const { id }                            = useParams<{ id: string }>()
  const navigate                          = useNavigate()
  const {
    selectedCarga, isLoading, isSaving,
    error, fetchCarga, updateCarga, clearSelected, clearError,
  } = useCargaStore()

  // Cargar datos de la carga al montar
  useEffect(() => {
    if (id) void fetchCarga(id)
    return () => clearSelected()
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (data: CreateCargaPayload) => {
    if (!id) return
    await updateCarga(id, data)
    navigate(ROUTES.DASHBOARD_CARGAS)
  }

  // ── Estado de carga inicial ──────────────────────────────────
  if (isLoading && !selectedCarga) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-6 bg-neutral-200 rounded w-40 animate-pulse" />
        <div className="h-8 bg-neutral-200 rounded w-64 animate-pulse" />
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-8 space-y-5 animate-pulse">
          {[1,2,3,4,5].map(i => <div key={i} className="h-10 bg-neutral-100 rounded-lg" />)}
        </div>
      </div>
    )
  }

  // ── Carga no encontrada ──────────────────────────────────────
  if (!isLoading && !selectedCarga) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-10 text-center">
          <span className="text-5xl">🔍</span>
          <h2 className="text-lg font-bold text-neutral-800 mt-4">Carga no encontrada</h2>
          <p className="text-sm text-neutral-500 mt-1">
            La carga no existe o no tienes permiso para editarla.
          </p>
          <Link to={ROUTES.DASHBOARD_CARGAS}
            className="mt-5 inline-block text-brand-600 hover:underline text-sm font-medium">
            ← Volver a Mis cargas
          </Link>
        </div>
      </div>
    )
  }

  // ── Carga con estado bloqueado ────────────────────────────────
  const isLocked = selectedCarga && ['cancelada', 'completada', 'en_transito'].includes(selectedCarga.estado)

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-neutral-500" aria-label="Breadcrumb">
        <Link to={ROUTES.DASHBOARD_CARGAS} className="hover:text-brand-600 transition-colors">
          Mis cargas
        </Link>
        <span>/</span>
        <span className="text-neutral-800 font-medium">Editar</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Editar carga</h1>
        <p className="text-sm text-neutral-500 mt-1">
          <strong>{selectedCarga?.origen}</strong> → <strong>{selectedCarga?.destino}</strong>
        </p>
      </div>

      {isLocked ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
          <span className="text-4xl">🔒</span>
          <h3 className="text-base font-bold text-amber-800 mt-3">No se puede editar</h3>
          <p className="text-sm text-amber-700 mt-1">
            Esta carga está en estado <strong>{selectedCarga?.estado}</strong> y no permite modificaciones.
          </p>
          <Link to={ROUTES.DASHBOARD_CARGAS}
            className="mt-4 inline-block text-brand-600 hover:underline text-sm font-medium">
            ← Volver a Mis cargas
          </Link>
        </div>
      ) : (
        <>
          {error && <Alert variant="error" onClose={clearError}>{error}</Alert>}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 sm:p-8">
            <CargaForm
              initialData={selectedCarga ? {
                origen:         selectedCarga.origen,
                destino:        selectedCarga.destino,
                peso:           selectedCarga.peso,
                tipo_mercancia: selectedCarga.tipo_mercancia,
                precio:         selectedCarga.precio,
                fecha_carga:    selectedCarga.fecha_carga,
                descripcion:    selectedCarga.descripcion ?? '',
                estado:         selectedCarga.estado,
              } : undefined}
              onSubmit={handleSubmit}
              isEditing
              isSaving={isSaving}
              serverError={error}
              onClearError={clearError}
            />
          </div>
        </>
      )}
    </div>
  )
}

export default EditarCargaPage
