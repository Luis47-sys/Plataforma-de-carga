import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useRutaStore }     from '@/store/rutaStore'
import { useVehiculoStore } from '@/store/vehiculoStore'
import RutaForm from '@/components/transportista/RutaForm'
import { ROUTES } from '@/utils/constants'
import type { CreateRutaPayload } from '@/types'

const NuevaRutaPage: React.FC = () => {
  const navigate = useNavigate()
  const { createRuta, isSaving, error, clearError } = useRutaStore()
  const { vehiculos, fetchVehiculos } = useVehiculoStore()
  const [success, setSuccess] = useState(false)

  useEffect(() => { void fetchVehiculos() }, []) // eslint-disable-line

  const handleSubmit = async (data: CreateRutaPayload) => {
    try {
      await createRuta(data)
      setSuccess(true)
      setTimeout(() => navigate(ROUTES.DASHBOARD_RUTAS), 1200)
    } catch { /* error shown in form */ }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <nav className="flex items-center gap-2 text-sm text-neutral-500">
        <Link to={ROUTES.DASHBOARD_RUTAS} className="hover:text-emerald-600 transition-colors">Mis rutas</Link>
        <span>/</span>
        <span className="text-neutral-800 font-medium">Nueva ruta</span>
      </nav>

      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Publicar ruta de retorno</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Registra tu ruta de regreso. Las empresas podrán ofrecerte carga para ese trayecto.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="text-sm font-bold text-green-800">¡Ruta publicada exitosamente!</p>
            <p className="text-xs text-green-600 mt-0.5">Redirigiendo a Mis rutas...</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 sm:p-8">
        <RutaForm
          vehiculos={vehiculos}
          onSubmit={handleSubmit}
          isSaving={isSaving}
          serverError={error}
          onClearError={clearError}
        />
      </div>

      <div className="flex gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
        <span className="text-emerald-500 shrink-0 mt-0.5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </span>
        <div>
          <p className="text-xs font-semibold text-emerald-800">¿Cómo funciona?</p>
          <p className="text-xs text-emerald-700 mt-0.5 leading-relaxed">
            Al publicar tu ruta, quedará disponible para que las empresas con mercancía en ese trayecto
            puedan contactarte en el <strong>Sprint 6 (Marketplace)</strong>.
          </p>
        </div>
      </div>
    </div>
  )
}

export default NuevaRutaPage
