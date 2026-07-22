import React from 'react'
import type { BaseProps } from '@/types'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends BaseProps, React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-brand-600 to-emerald-600 text-white hover:from-brand-500 hover:to-emerald-500 active:scale-98 shadow-md shadow-brand-500/10 hover:shadow-lg hover:shadow-brand-500/20 ring-1 ring-brand-500/10',
  secondary:
    'border border-neutral-200 text-neutral-700 hover:bg-neutral-50 active:scale-98 bg-white hover:border-neutral-300 shadow-sm',
  ghost:
    'text-neutral-600 hover:bg-neutral-50 active:scale-98 hover:text-neutral-900',
  danger:
    'bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-500 hover:to-rose-500 active:scale-98 shadow-md shadow-red-500/10 hover:shadow-lg hover:shadow-red-500/20 ring-1 ring-red-500/10',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs font-semibold gap-1.5 rounded-xl',
  md: 'h-11 px-5 text-sm font-semibold gap-2 rounded-xl',
  lg: 'h-13 px-7 text-base font-bold gap-2.5 rounded-2xl',
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      className = '',
      testId,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        data-testid={testId}
        className={[
          'inline-flex items-center justify-center transition-all duration-200 ease-out select-none',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100',
          variantStyles[variant],
          sizeStyles[size],
          fullWidth ? 'w-full' : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {isLoading && (
          <svg
            className="animate-spin h-4 w-4 shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}

        {!isLoading && leftIcon && (
          <span className="shrink-0 transition-transform group-hover:scale-105" aria-hidden="true">
            {leftIcon}
          </span>
        )}

        <span>{children}</span>

        {!isLoading && rightIcon && (
          <span className="shrink-0 transition-transform group-hover:scale-105" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
