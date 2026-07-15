/**
 * CargaYa — Mi Vehículo (Transportista)
 * Lista + registro + edición de vehículos.
 */
import React, { useEffect, useState } from 'react'
import { useVehiculoStore } from '@/store/vehiculoStore'
import VehiculoCard   from '@/components/transportista/VehiculoCard'
import VehiculoForm   from '@/components/transportista/VehiculoForm'
import { Alert, Button } from '@/components/common'
import type { Vehiculo, CreateVehiculoPayload, UpdateVehiculoPayload } from '@/types'

// Modal wrapper mínimo
const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title, onClose, children
}) => (
  <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 bg-black/50 backdrop-blur-sm overflow-y-auto"
    onClick={onClose}>
    <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6 space-y-5"
      onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-neutral-900">{title}</h2>
        <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 transition-colors">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>
      {children}
    </div>
  </div>
)

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 animate-pulse space-y-3">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-neutral-200 rounded-full" />
      <div className="space-y-1.5">
        <div className="h-4 bg-neutral-200 rounded w-36" />
        <div className="h-3 bg-neutral-100 rounded w-24" />
      </div>
    </div>
    <div className="h-px bg-neutral-50" />
    <div className="grid grid-cols-3 gap-3">
      {[1,2,3].map(i => <div key={i} className="h-8 bg-neutral-100 rounded" />)}
    </div>
  </div>
)

const MiVehiculoPage: React.FC = () => {
  const { vehiculos, isLoading, isSaving, isDeleting, error, fetchVehiculos, createVehiculo, updateVehiculo, deleteVehiculo, clearError } = useVehiculoStore()
  const [mode, setMode] = useState<'list' | 'new' | 'edit'  >('list')
  const [editing, setEditing] = useState<Vehiculo | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Vehiculo | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => { void fetchVehiculos() }, []) // eslint-disable-line

  const handleCreate = async (data: CreateVehiculoPayload) => {
    try { await createVehiculo(data); setMode('list') }
    catch { /* error visible en form */ }
  }

  const handleUpdate = async (data: CreateVehiculoPayload) => {
    if (!editing) return
    try { await updateVehiculo(editing.id, data as UpdateVehiculoPayload); setMode('list'); setEditing(null) }
    catch { /* error visible en form */ }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setLocalError(null)
    try { await deleteVehiculo(deleteTarget.id); setDeleteTarget(null) }
    catch (e) { setLocalError(e instanceof Error ? e.message : 'Error al eliminar vehículo') }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 font-display">Mi vehículo</h1>
          <p className="text-sm text-neutral-500 mt-0.5">{vehiculos.length} vehículo{vehiculos.length !== 1 ? 's' : ''} registrado{vehiculos.length !== 1 ? 's' : ''}</p>
        </div>
        <Button id="btn-nuevo-vehiculo" variant="primary" size="md" onClick={() => setMode('new')}>
          + Registrar vehículo
        </Button>
      </div>

      {(error || localError) && (
        <Alert variant="error" onClose={() => { clearError(); setLocalError(null) }}>
          {error ?? localError}
        </Alert>
      )}

      {/* Lista */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1,2].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : vehiculos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <span className="text-6xl">🚚</span>
          <h3 className="text-lg font-bold text-neutral-800 mt-4">Sin vehículos registrados</h3>
          <p className="text-sm text-neutral-500 mt-1">Registra tu primer vehículo para empezar a publicar rutas.</p>
          <div className="mt-5">
            <Button id="btn-primer-vehiculo" variant="primary" size="md" onClick={() => setMode('new')}>
              Registrar vehículo
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {vehiculos.map(v => (
            <VehiculoCard key={v.id} vehiculo={v}
              onEdit={v => { setEditing(v); setMode('edit') }}
              onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      {/* Modal: nuevo vehículo */}
      {mode === 'new' && (
        <Modal title="Registrar vehículo" onClose={() => setMode('list')}>
          <VehiculoForm
            onSubmit={handleCreate} isSaving={isSaving}
            serverError={error} onClearError={clearError} />
        </Modal>
      )}

      {/* Modal: editar vehículo */}
      {mode === 'edit' && editing && (
        <Modal title="Editar vehículo" onClose={() => { setMode('list'); setEditing(null) }}>
          <VehiculoForm
            initialData={{
              ...editing,
              color: editing.color ?? undefined,
            }}
            isEditing
            onSubmit={handleUpdate} isSaving={isSaving}
            serverError={error} onClearError={clearError} />
        </Modal>
      )}

      {/* Modal: confirmar eliminación */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-5"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100 mx-auto">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" className="text-red-600">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6M9 6V4h6v2"/>
              </svg>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-neutral-900">¿Eliminar vehículo?</h3>
              <p className="text-sm text-neutral-500 mt-1">
                <strong>{deleteTarget.marca} {deleteTarget.modelo}</strong> ({deleteTarget.placa}) será eliminado permanentemente.
              </p>
            </div>
            {localError && <p className="text-xs text-red-500 text-center">{localError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} disabled={isDeleting}
                className="flex-1 px-4 py-2.5 rounded-xl border border-neutral-200 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 transition-colors disabled:opacity-60">
                Cancelar
              </button>
              <button onClick={handleDeleteConfirm} disabled={isDeleting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-60">
                {isDeleting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : null}
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MiVehiculoPage
