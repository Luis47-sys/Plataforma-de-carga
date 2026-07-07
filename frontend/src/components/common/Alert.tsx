/**
 * CargaYa — Componente Alert
 *
 * Muestra mensajes de estado en formularios y páginas.
 * Variantes: success | error | warning | info
 */

import React from 'react'
import type { BaseProps } from '@/types'

type AlertVariant = 'success' | 'error' | 'warning' | 'info'

interface AlertProps extends BaseProps {
  variant?: AlertVariant
  title?: string
  children: React.ReactNode
  onClose?: () => void
}

const styles: Record<AlertVariant, { wrapper: string; icon: string }> = {
  success: {
    wrapper: 'bg-green-50 border-green-200 text-green-800',
    icon: '✅',
  },
  error: {
    wrapper: 'bg-red-50 border-red-200 text-red-800',
    icon: '⚠️',
  },
  warning: {
    wrapper: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: '⚠️',
  },
  info: {
    wrapper: 'bg-blue-50 border-blue-200 text-blue-800',
    icon: 'ℹ️',
  },
}

const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  onClose,
  className = '',
  testId,
}) => {
  const s = styles[variant]

  return (
    <div
      role="alert"
      data-testid={testId}
      className={[
        'flex gap-3 items-start rounded-lg border p-3.5 text-sm',
        s.wrapper,
        className,
      ].filter(Boolean).join(' ')}
    >
      <span className="shrink-0 mt-0.5" aria-hidden="true">{s.icon}</span>

      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold mb-0.5">{title}</p>}
        <div className="leading-relaxed">{children}</div>
      </div>

      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
          aria-label="Cerrar alerta"
        >
          ✕
        </button>
      )}
    </div>
  )
}

export default Alert
