import React, { useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useRutaStore }     from '@/store/rutaStore'
import { useVehiculoStore } from '@/store/vehiculoStore'
import RutaForm from '@/components/transportista/RutaForm'
import { Alert } from '@/components/common'
import { ROUTES } from '@/utils/constants'
import type { CreateRutaPayload } from '@/types'

const EditarRutaPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { selected, isLoading, isSaving, error, fetchRuta, updateRuta, clearSelected, clearError } = useRutaStore()
  const { vehiculos, fetchVehiculos } = useVehiculoStore()

  useEffect(() => {
    if (id) void fetchRuta(id)
    void fetchVehiculos()
    return () => clearSelected()
  }, [id]) // eslint-disable-line

  const handleSubmit = async (data: CreateRutaPayload) => {
    if (!id) return
    await updateRuta(id, data)
    navigate(ROUTES.DASHBOARD_RUTAS)
  }

  if (isLoading && !selected) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        {[1,2,3,4,5].map(i => (
          <div key={i} className="h-12 bg-neutral-100 rounded-xl animate-pulse" />
        ))}
      </div>
    )
  }

  if (!isLoading && !selected) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-neutral-100 shadow-sm p-10 text-center">
        <span className="text-5xl">🔍</span>
        <h2 className="text-lg font-bold text-neutral-800 mt-4">Ruta no encontrada</h2>
        <Link to={ROUTES.DASHBOARD_RUTAS} className="mt-4 inline-block text-emerald-600 hover:underline text-sm font-medium">
          ← Volver a Mis rutas
        </Link>
      </div>
    )
  }

  const isLocked = selected && ['completado', 'cancelado'].includes(selected.estado)

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <nav className="flex items-center gap-2 text-sm text-neutral-500">
        <Link to={ROUTES.DASHBOARD_RUTAS} className="hover:text-emerald-600 transition-colors">Mis rutas</Link>
        <span>/</span>
        <span className="text-neutral-800 font-medium">Editar</span>
      </nav>

      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Editar ruta</h1>
        {selected && (
          <p className="text-sm text-neutral-500 mt-1">
            <strong>{selected.origen}</strong> → <strong>{selected.destino}</strong>
          </p>
        )}
      </div>

      {isLocked ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center">
          <span className="text-4xl">🔒</span>
          <h3 className="text-base font-bold text-amber-800 mt-3">Ruta bloqueada</h3>
          <p className="text-sm text-amber-700 mt-1">
            Esta ruta está en estado <strong>{selected?.estado}</strong> y no puede editarse.
          </p>
          <Link to={ROUTES.DASHBOARD_RUTAS} className="mt-4 inline-block text-emerald-600 hover:underline text-sm font-medium">
            ← Volver a Mis rutas
          </Link>
        </div>
      ) : (
        <>
          {error && <Alert variant="error" onClose={clearError}>{error}</Alert>}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 sm:p-8">
            <RutaForm
              initialData={selected ? {
                origen:                  selected.origen,
                destino:                 selected.destino,
                fecha_salida:            selected.fecha_salida,
                fecha_llegada_est:       selected.fecha_llegada_est ?? '',
                capacidad_disponible_kg: selected.capacidad_disponible_kg,
                precio_por_kg:           selected.precio_por_kg,
                descripcion:             selected.descripcion ?? '',
                vehiculo_id:             selected.vehiculo_id ?? '',
              } : undefined}
              vehiculos={vehiculos}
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

export default EditarRutaPage
