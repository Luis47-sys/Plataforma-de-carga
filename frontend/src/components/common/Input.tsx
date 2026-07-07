/**
 * CargaYa — Componente Input reutilizable
 *
 * Extiende <input> nativo con:
 * - Label integrado
 * - Mensaje de error inline
 * - Ícono izquierdo/derecho opcionales
 * - Estado disabled y focus visual
 */

import React from 'react'
import type { BaseProps } from '@/types'

interface InputProps
  extends BaseProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftIcon, rightIcon, testId, className = '', id, ...rest }, ref) => {
    const inputId = id ?? `input-${label?.toLowerCase().replace(/\s+/g, '-')}`
    const hasError = Boolean(error)

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-neutral-700"
          >
            {label}
            {rest.required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3 text-neutral-400 pointer-events-none">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            data-testid={testId}
            className={[
              'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-neutral-900',
              'placeholder:text-neutral-400 outline-none transition-all duration-150',
              'disabled:bg-neutral-50 disabled:text-neutral-400 disabled:cursor-not-allowed',
              leftIcon  ? 'pl-9'  : '',
              rightIcon ? 'pr-9'  : '',
              hasError
                ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                : 'border-neutral-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-100',
              className,
            ].filter(Boolean).join(' ')}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...rest}
          />

          {rightIcon && (
            <span className="absolute right-3 text-neutral-400">
              {rightIcon}
            </span>
          )}
        </div>

        {hasError && (
          <p id={`${inputId}-error`} className="text-xs text-red-500 flex items-center gap-1">
            <span aria-hidden="true">⚠</span> {error}
          </p>
        )}
        {!hasError && hint && (
          <p id={`${inputId}-hint`} className="text-xs text-neutral-400">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
