/**
 * CargaYa — PageWrapper
 *
 * Layout base que envuelve todas las páginas de la aplicación.
 * Provee:
 * - Estructura semántica HTML5 (main)
 * - Padding consistente
 * - Ancho máximo del contenido
 * - Slot para título de página (SEO-friendly)
 *
 * Uso:
 *   <PageWrapper title="Dashboard">
 *     <MiContenido />
 *   </PageWrapper>
 */

import React, { useEffect } from 'react'
import type { BaseProps } from '@/types'
import { ENV } from '@/utils/constants'

// ─── Types ────────────────────────────────────────────────────
interface PageWrapperProps extends BaseProps {
  /** Título de la página (actualiza <title> en el navegador) */
  title?: string
  /** Ancho máximo del contenido */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  children: React.ReactNode
}

// ─── Style maps ───────────────────────────────────────────────
const maxWidthStyles: Record<NonNullable<PageWrapperProps['maxWidth']>, string> = {
  sm:   'max-w-xl',
  md:   'max-w-3xl',
  lg:   'max-w-5xl',
  xl:   'max-w-6xl',
  '2xl': 'max-w-7xl',
  full: 'max-w-full',
}

// ─── Component ────────────────────────────────────────────────
const PageWrapper: React.FC<PageWrapperProps> = ({
  title,
  maxWidth = '2xl',
  children,
  className = '',
  testId,
}) => {
  // Actualiza el título del documento (accesibilidad + SEO)
  useEffect(() => {
    document.title = title ? `${title} — ${ENV.APP_NAME}` : ENV.APP_NAME
  }, [title])

  return (
    <main
      data-testid={testId ?? 'page-wrapper'}
      className={[
        'min-h-[calc(100vh-4rem)]',
        'px-4 sm:px-6 lg:px-8',
        'py-6 lg:py-8',
        'mx-auto w-full',
        maxWidthStyles[maxWidth],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </main>
  )
}

export default PageWrapper
