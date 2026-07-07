/**
 * CargaYa — QuickAction
 *
 * Botón de acción rápida para el dashboard.
 * Soporta estado disabled con badge "Próximamente".
 */

import React from 'react'
import { Link } from 'react-router-dom'

interface QuickActionProps {
  icon:        React.ReactNode
  label:       string
  description: string
  href:        string
  locked?:     boolean
  colorClass?: string   // e.g. "text-blue-600 bg-blue-50"
}

const QuickAction: React.FC<QuickActionProps> = ({
  icon, label, description, href, locked = false, colorClass = 'text-brand-600 bg-brand-50',
}) => {
  const inner = (
    <div className={[
      'group relative flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200',
      locked
        ? 'border-neutral-100 bg-neutral-50/50 cursor-not-allowed opacity-60'
        : 'border-neutral-100 bg-white hover:border-brand-200 hover:shadow-md cursor-pointer',
    ].join(' ')}>
      {/* Icon */}
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorClass} ${!locked ? 'group-hover:scale-110 transition-transform duration-200' : ''}`}>
        {icon}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-neutral-800 truncate">{label}</p>
          {locked && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-neutral-200 text-neutral-500 shrink-0">
              PRONTO
            </span>
          )}
        </div>
        <p className="text-xs text-neutral-500 mt-0.5 leading-snug">{description}</p>
      </div>

      {/* Arrow */}
      {!locked && (
        <svg className="w-4 h-4 text-neutral-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
        </svg>
      )}
    </div>
  )

  if (locked) return inner

  return (
    <Link to={href} onClick={(e) => { if (href === '#') e.preventDefault() }} className="no-underline block">
      {inner}
    </Link>
  )
}

export default QuickAction
