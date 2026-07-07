/**
 * CargaYa — Nueva Carga (Empresa)
 *
 * Página de creación de carga.
 * Redirige a /dashboard/cargas al crear exitosamente.
 */

import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCargaStore } from '@/store/cargaStore'
import CargaForm          from '@/components/cargas/CargaForm'
import { ROUTES } from '@/utils/constants'
import type { CreateCargaPayload } from '@/types'

const NuevaCargaPage: React.FC = () => {
  const navigate                    = useNavigate()
  const { createCarga, isSaving, error, clearError } = useCargaStore()
  const [success, setSuccess]       = useState(false)

  const handleSubmit = async (data: CreateCargaPayload) => {
    try {
      await createCarga(data)
      setSuccess(true)
      // Redirigir después de un breve feedback
      setTimeout(() => navigate(ROUTES.DASHBOARD_CARGAS), 1200)
    } catch {
      // El error se muestra en el formulario vía serverError
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-neutral-500" aria-label="Breadcrumb">
        <Link to={ROUTES.DASHBOARD_CARGAS} className="hover:text-brand-600 transition-colors">
          Mis cargas
        </Link>
        <span>/</span>
        <span className="text-neutral-800 font-medium">Nueva carga</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Publicar nueva carga</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Completa los datos de tu mercancía. Los transportistas en ruta de retorno podrán verla pronto.
        </p>
      </div>

      {/* Feedback de éxito */}
      {success && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="text-sm font-bold text-green-800">¡Carga publicada exitosamente!</p>
            <p className="text-xs text-green-600 mt-0.5">Redirigiendo a Mis cargas...</p>
          </div>
        </div>
      )}

      {/* Formulario */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-6 sm:p-8">
        <CargaForm
          onSubmit={handleSubmit}
          isSaving={isSaving}
          serverError={error}
          onClearError={clearError}
        />
      </div>

      {/* Info box */}
      <div className="flex gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl">
        <span className="text-blue-500 shrink-0 mt-0.5">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </span>
        <div>
          <p className="text-xs font-semibold text-blue-800">¿Cómo funciona?</p>
          <p className="text-xs text-blue-600 mt-0.5 leading-relaxed">
            Tu carga quedará en estado <strong>Pendiente</strong> hasta que la actives.
            En el <strong>Sprint 5</strong>, los transportistas en ruta de retorno podrán
            verla en el Marketplace y enviarte ofertas.
          </p>
        </div>
      </div>
    </div>
  )
}

export default NuevaCargaPage
