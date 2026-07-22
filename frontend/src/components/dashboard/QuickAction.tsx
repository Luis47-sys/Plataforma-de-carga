import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

interface QuickActionProps {
  icon:        React.ReactNode
  label:       string
  description: string
  href:        string
  locked?:     boolean
  colorClass?: string
}

const QuickAction: React.FC<QuickActionProps> = ({
  icon, label, description, href, locked = false, colorClass = 'text-brand-600 bg-brand-50',
}) => {
  const inner = (
    <div className={[
      'group relative flex items-start gap-4 p-5 rounded-2xl border-2 transition-all duration-200 select-none text-left w-full',
      locked
        ? 'border-neutral-100 bg-neutral-50/50 cursor-not-allowed opacity-60'
        : 'border-neutral-150 bg-white hover:border-brand-200 hover:shadow-md cursor-pointer',
    ].join(' ')}>
      {/* Icon wrapper */}
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 ${colorClass} ${!locked ? 'group-hover:scale-105' : ''}`}>
        {icon}
      </div>

      {/* Description text */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-neutral-800 tracking-tight leading-snug group-hover:text-brand-600 transition-colors">{label}</p>
          {locked && (
            <span className="text-[9px] font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-neutral-200 text-neutral-500 shrink-0 uppercase">
              Pronto
            </span>
          )}
        </div>
        <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">{description}</p>
      </div>

      {/* Right chevron arrow icon */}
      {!locked && (
        <ChevronRight className="w-4.5 h-4.5 text-neutral-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
      )}
    </div>
  )

  if (locked) return inner

  return (
    <Link to={href} onClick={(e) => { if (href === '#') e.preventDefault() }} className="no-underline block w-full">
      {inner}
    </Link>
  )
}

export default QuickAction
