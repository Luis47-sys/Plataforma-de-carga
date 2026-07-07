/**
 * CargaYa — StatCard
 *
 * Tarjeta de indicador KPI para dashboards.
 * Muestra: ícono, título, valor principal, subtítulo y tendencia.
 *
 * Variantes de color: green | blue | amber | red | purple | slate
 */

import React from 'react'

type CardVariant = 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'slate'
type Trend = 'up' | 'down' | 'neutral'

interface StatCardProps {
  title:      string
  value:      string | number
  subtitle?:  string
  icon:       React.ReactNode
  variant?:   CardVariant
  trend?:     Trend
  trendLabel?: string
  isLoading?: boolean
}

const variantStyles: Record<CardVariant, { bg: string; iconBg: string; iconText: string; accent: string }> = {
  green:  { bg: 'bg-white', iconBg: 'bg-green-50',  iconText: 'text-green-600',  accent: 'border-l-green-500' },
  blue:   { bg: 'bg-white', iconBg: 'bg-blue-50',   iconText: 'text-blue-600',   accent: 'border-l-blue-500' },
  amber:  { bg: 'bg-white', iconBg: 'bg-amber-50',  iconText: 'text-amber-600',  accent: 'border-l-amber-500' },
  red:    { bg: 'bg-white', iconBg: 'bg-red-50',    iconText: 'text-red-600',    accent: 'border-l-red-500' },
  purple: { bg: 'bg-white', iconBg: 'bg-purple-50', iconText: 'text-purple-600', accent: 'border-l-purple-500' },
  slate:  { bg: 'bg-white', iconBg: 'bg-neutral-100', iconText: 'text-neutral-600', accent: 'border-l-neutral-400' },
}

const trendConfig: Record<Trend, { icon: string; color: string }> = {
  up:      { icon: '↑', color: 'text-green-600' },
  down:    { icon: '↓', color: 'text-red-500' },
  neutral: { icon: '→', color: 'text-neutral-400' },
}

const StatCard: React.FC<StatCardProps> = ({
  title, value, subtitle, icon,
  variant = 'slate', trend, trendLabel, isLoading = false,
}) => {
  const s = variantStyles[variant]
  const t = trend ? trendConfig[trend] : null

  if (isLoading) {
    return (
      <div className={`${s.bg} rounded-2xl border border-neutral-100 border-l-4 ${s.accent} p-5 shadow-sm animate-pulse`}>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1">
            <div className="h-3 bg-neutral-200 rounded w-24" />
            <div className="h-7 bg-neutral-200 rounded w-16 mt-1" />
            <div className="h-3 bg-neutral-100 rounded w-32" />
          </div>
          <div className="w-11 h-11 rounded-xl bg-neutral-100 shrink-0" />
        </div>
      </div>
    )
  }

  return (
    <div
      className={`${s.bg} rounded-2xl border border-neutral-100 border-l-4 ${s.accent}
        p-5 shadow-sm hover:shadow-md transition-shadow duration-200 group`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider truncate">
            {title}
          </p>
          <p className="text-3xl font-bold text-neutral-900 mt-1 font-display leading-none">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-neutral-400 mt-1.5 truncate">{subtitle}</p>
          )}
          {t && trendLabel && (
            <p className={`text-xs font-semibold mt-2 flex items-center gap-1 ${t.color}`}>
              <span>{t.icon}</span>
              <span>{trendLabel}</span>
            </p>
          )}
        </div>

        {/* Icon */}
        <div className={`w-11 h-11 rounded-xl ${s.iconBg} ${s.iconText} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export default StatCard
