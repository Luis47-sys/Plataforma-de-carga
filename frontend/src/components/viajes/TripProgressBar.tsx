import React from 'react'
import type { ViajeEstado } from '@/types'

interface TripProgressBarProps {
  estado: ViajeEstado
}

interface StepConfig {
  key: ViajeEstado
  label: string
  icon: string
  color: string
}

const STEPS: StepConfig[] = [
  { key: 'disponible',  label: 'Disponible',  icon: '📦', color: 'emerald' },
  { key: 'asignada',    label: 'Asignada',    icon: '📋', color: 'blue'    },
  { key: 'en_transito', label: 'En tránsito',  icon: '🚛', color: 'amber'   },
  { key: 'completada',  label: 'Completada',   icon: '✅', color: 'emerald' },
]

export const TripProgressBar: React.FC<TripProgressBarProps> = ({ estado }) => {
  if (estado === 'cancelada') {
    return (
      <div className="bg-red-50 rounded-2xl p-4 border border-red-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">❌</span>
          <div>
            <h4 className="text-sm font-extrabold text-red-800">Viaje Cancelado</h4>
            <p className="text-xs text-red-600">Este viaje ha sido cancelado y no está en seguimiento activo.</p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 uppercase">
          Cancelada
        </span>
      </div>
    )
  }

  // Mapear índice actual de avance en los pasos
  const getStepIndex = (st: ViajeEstado): number => {
    switch (st) {
      case 'disponible':  return 0
      case 'asignada':    return 1
      case 'en_transito': return 2
      case 'completada':  return 3
      default: return 0
    }
  }

  const currentIndex = getStepIndex(estado)

  return (
    <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm p-6 space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold tracking-wider text-neutral-400 uppercase">
          Línea de Progreso del Viaje
        </span>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
          Estado actual: {STEPS[currentIndex]?.label}
        </span>
      </div>

      {/* Stepper visual */}
      <div className="relative flex items-center justify-between">
        {/* Connection line background */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-neutral-100 z-0" />

        {/* Active connection line progress */}
        <div
          className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-amber-500 z-0 transition-all duration-500"
          style={{ width: `${(currentIndex / (STEPS.length - 1)) * 100}%` }}
        />

        {STEPS.map((step, idx) => {
          const isCompleted = idx < currentIndex
          const isCurrent   = idx === currentIndex

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center">
              {/* Circle badge */}
              <div
                className={[
                  'w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-bold transition-all duration-300 shadow-sm',
                  isCurrent
                    ? 'ring-4 ring-emerald-100 bg-white border-2 border-emerald-500 scale-110 shadow-md'
                    : isCompleted
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white border-2 border-neutral-200 text-neutral-400',
                ].join(' ')}
              >
                {step.icon}
              </div>

              {/* Label */}
              <span
                className={[
                  'text-xs font-bold mt-2.5 transition-colors text-center',
                  isCurrent
                    ? 'text-neutral-900 font-extrabold'
                    : isCompleted
                    ? 'text-emerald-700 font-semibold'
                    : 'text-neutral-400 font-medium',
                ].join(' ')}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default TripProgressBar
