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
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-neutral-500 font-display select-none"
          >
            {label}
            {rest.required && <span className="text-rose-500 ml-1">*</span>}
          </label>
        )}

        <div className="relative flex items-center w-full group">
          {leftIcon && (
            <span className="absolute left-3.5 text-neutral-400 group-focus-within:text-brand-500 transition-colors pointer-events-none">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            data-testid={testId}
            className={[
              'w-full rounded-xl border bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition-all duration-200',
              'placeholder:text-neutral-400',
              'disabled:bg-neutral-50 disabled:text-neutral-400 disabled:cursor-not-allowed',
              leftIcon  ? 'pl-10'  : '',
              rightIcon ? 'pr-10'  : '',
              hasError
                ? 'border-red-300 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                : 'border-neutral-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 hover:border-neutral-300',
              className,
            ].filter(Boolean).join(' ')}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...rest}
          />

          {rightIcon && (
            <span className="absolute right-3.5 text-neutral-400 hover:text-neutral-600 transition-colors flex items-center">
              {rightIcon}
            </span>
          )}
        </div>

        {hasError && (
          <p id={`${inputId}-error`} className="text-xs text-rose-500 flex items-center gap-1 font-medium animate-in fade-in slide-in-from-top-1 duration-150">
            <span aria-hidden="true">⚠</span> {error}
          </p>
        )}
        {!hasError && hint && (
          <p id={`${inputId}-hint`} className="text-xs text-neutral-400 leading-normal">
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
