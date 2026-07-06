/**
 * CargaYa — Página de inicio (placeholder Sprint 1)
 *
 * Esta página es un placeholder que confirma que el stack
 * (React + TypeScript + Vite + Tailwind) está funcionando.
 *
 * El contenido real de la landing page se desarrollará
 * en el sprint correspondiente.
 */

import React from 'react'
import { PageWrapper } from '@/components/layout'
import { Button } from '@/components/common'
import { ENV } from '@/utils/constants'
import { formatCurrency } from '@/utils/helpers'

const HomePage: React.FC = () => {
  return (
    <PageWrapper title="Inicio">
      {/* Hero placeholder */}
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">

        {/* Logo badge */}
        <div className="inline-flex items-center gap-2 bg-brand-50 border border-brand-200 rounded-full px-4 py-1.5">
          <span className="text-brand-600 text-sm font-semibold">
            🚛 {ENV.APP_NAME} — v{ENV.APP_VERSION}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-bold text-neutral-900 leading-tight max-w-2xl">
          Conectamos cargas con{' '}
          <span className="text-brand-600">viajes de retorno</span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg text-neutral-500 max-w-xl leading-relaxed">
          Plataforma que elimina los viajes vacíos de retorno,
          generando ahorro para empresas y más ingresos para transportistas.
        </p>

        {/* Example: helpers working */}
        <p className="text-sm text-neutral-400">
          Ahorro promedio por viaje:{' '}
          <span className="font-semibold text-brand-600">
            {formatCurrency(350)}
          </span>
        </p>

        {/* Buttons (no lógica — Sprint 2+) */}
        <div className="flex flex-wrap gap-3 justify-center">
          <Button size="lg" variant="primary" testId="btn-empresa">
            Soy Empresa
          </Button>
          <Button size="lg" variant="secondary" testId="btn-transportista">
            Soy Transportista
          </Button>
        </div>

        {/* Sprint status indicator */}
        <div className="mt-8 p-4 bg-neutral-100 rounded-xl text-left max-w-sm w-full">
          <p className="text-xs font-mono text-neutral-500 mb-2">Estado del stack:</p>
          <ul className="space-y-1 text-xs text-neutral-600">
            <li>✅ React 19 + TypeScript</li>
            <li>✅ Vite 6 + Hot Module Replacement</li>
            <li>✅ Tailwind CSS v4</li>
            <li>✅ React Router v7 (configurado)</li>
            <li>✅ Axios (cliente HTTP listo)</li>
            <li>✅ Zustand (store preparado)</li>
            <li>🔜 Autenticación (Sprint 2)</li>
            <li>🔜 Backend API (Sprint 2)</li>
          </ul>
        </div>
      </div>
    </PageWrapper>
  )
}

export default HomePage
