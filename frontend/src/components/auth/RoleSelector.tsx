/**
 * CargaYa — Selector de Rol para Registro
 *
 * Muestra dos tarjetas visuales para elegir el tipo de cuenta:
 * Empresa | Transportista
 *
 * Diseño premium con ícono grande, descripción y estado seleccionado.
 */

import React from 'react'
import type { UserRole } from '@/types'

interface RoleSelectorProps {
  selected: 'empresa' | 'transportista' | null
  onChange: (role: 'empresa' | 'transportista') => void
}

interface RoleOption {
  value: Exclude<UserRole, 'admin'>
  icon: string
  title: string
  description: string
  features: string[]
}

const roles: RoleOption[] = [
  {
    value:       'empresa',
    icon:        '🏭',
    title:       'Empresa',
    description: 'Necesito transportar mercancía',
    features:    ['Publica cargas disponibles', 'Recibe ofertas de transportistas', 'Gestiona tus envíos'],
  },
  {
    value:       'transportista',
    icon:        '🚛',
    title:       'Transportista',
    description: 'Tengo espacio disponible en mi retorno',
    features:    ['Encuentra cargas en tu ruta', 'Aprovecha viajes de retorno', 'Genera ingresos extra'],
  },
]

const RoleSelector: React.FC<RoleSelectorProps> = ({ selected, onChange }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {roles.map((role) => {
      const isSelected = selected === role.value
      return (
        <button
          key={role.value}
          type="button"
          id={`role-${role.value}`}
          onClick={() => onChange(role.value)}
          className={[
            'relative flex flex-col items-start gap-3 rounded-xl border-2 p-5 text-left',
            'transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2',
            isSelected
              ? 'border-brand-500 bg-brand-50 shadow-md'
              : 'border-neutral-200 bg-white hover:border-brand-300',
          ].join(' ')}
          aria-pressed={isSelected}
        >
          {/* Check indicator */}
          {isSelected && (
            <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs font-bold">
              ✓
            </span>
          )}

          {/* Icon */}
          <span className="text-4xl">{role.icon}</span>

          {/* Title + description */}
          <div>
            <p className={`font-semibold text-base ${isSelected ? 'text-brand-700' : 'text-neutral-800'}`}>
              {role.title}
            </p>
            <p className="text-sm text-neutral-500 mt-0.5">{role.description}</p>
          </div>

          {/* Features */}
          <ul className="space-y-1 w-full">
            {role.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-xs text-neutral-500">
                <span className={isSelected ? 'text-brand-500' : 'text-neutral-300'}>✔</span>
                {f}
              </li>
            ))}
          </ul>
        </button>
      )
    })}
  </div>
)

export default RoleSelector
