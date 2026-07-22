import React from 'react'
import type { UserRole } from '@/types'
import { Building2, Truck, Check } from 'lucide-react'

interface RoleSelectorProps {
  selected: 'empresa' | 'transportista' | null
  onChange: (role: 'empresa' | 'transportista') => void
}

interface RoleOption {
  value: Exclude<UserRole, 'admin'>
  icon: React.ComponentType<any>
  title: string
  description: string
  features: string[]
}

const roles: RoleOption[] = [
  {
    value:       'empresa',
    icon:        Building2,
    title:       'Empresa / Generador de Carga',
    description: 'Necesito transportar mercadería a nivel nacional de forma eficiente.',
    features:    ['Publica tus cargas y requerimientos', 'Recibe postulaciones directas', 'Monitoreo GPS en tiempo real'],
  },
  {
    value:       'transportista',
    icon:        Truck,
    title:       'Transportista / Conductor',
    description: 'Tengo espacio disponible en mi ruta de retorno.',
    features:    ['Encuentra cargas de retorno', 'Incrementa rentabilidad por viaje', 'Facturación y cobros transparentes'],
  },
]

const RoleSelector: React.FC<RoleSelectorProps> = ({ selected, onChange }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full">
    {roles.map((role) => {
      const isSelected = selected === role.value
      const Icon = role.icon
      return (
        <button
          key={role.value}
          type="button"
          id={`role-${role.value}`}
          onClick={() => onChange(role.value)}
          className={[
            'relative flex flex-col items-start gap-4 rounded-2xl border-2 p-6 text-left outline-none',
            'transition-all duration-300 hover:shadow-lg focus:ring-4 focus:ring-brand-500/10 focus:ring-offset-1 cursor-pointer w-full',
            isSelected
              ? 'border-brand-500 bg-brand-50/40 shadow-md shadow-brand-500/5'
              : 'border-neutral-200 bg-white hover:border-brand-300',
          ].join(' ')}
          aria-pressed={isSelected}
        >
          {isSelected && (
            <span className="absolute top-4 right-4 w-6 h-6 rounded-full bg-brand-500 text-white flex items-center justify-center shadow-md animate-in zoom-in-50 duration-200">
              <Check className="w-4 h-4" />
            </span>
          )}

          <div className={[
            'p-3 rounded-2xl transition-colors',
            isSelected ? 'bg-brand-500/10 text-brand-600' : 'bg-neutral-50 text-neutral-500 border border-neutral-200/40',
          ].join(' ')}>
            <Icon className="w-8 h-8" />
          </div>

          <div>
            <p className={`font-extrabold text-base tracking-tight leading-snug ${isSelected ? 'text-brand-800' : 'text-neutral-800'}`}>
              {role.title}
            </p>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1 leading-relaxed">{role.description}</p>
          </div>

          <ul className="space-y-1.5 w-full border-t border-neutral-100 pt-4 mt-2">
            {role.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-xs text-neutral-600">
                <span className={`flex items-center justify-center w-4 h-4 rounded-full text-[10px] ${
                  isSelected ? 'bg-brand-500/10 text-brand-600' : 'bg-neutral-100 text-neutral-400'
                }`}>✓</span>
                <span className="font-medium">{f}</span>
              </li>
            ))}
          </ul>
        </button>
      )
    })}
  </div>
)

export default RoleSelector
