import React from 'react'
import { ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react'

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

const variantStyles: Record<CardVariant, { bg: string; iconBg: string; iconText: string; border: string }> = {
  green:  { bg: 'bg-white', iconBg: 'bg-emerald-500/10',  iconText: 'text-emerald-600',  border: 'border-l-emerald-500' },
  blue:   { bg: 'bg-white', iconBg: 'bg-blue-500/10',   iconText: 'text-blue-600',   border: 'border-l-blue-500' },
  amber:  { bg: 'bg-white', iconBg: 'bg-amber-500/10',  iconText: 'text-amber-600',  border: 'border-l-amber-500' },
  red:    { bg: 'bg-white', iconBg: 'bg-red-500/10',    iconText: 'text-red-600',    border: 'border-l-red-500' },
  purple: { bg: 'bg-white', iconBg: 'bg-purple-500/10', iconText: 'text-purple-600', border: 'border-l-purple-500' },
  slate:  { bg: 'bg-white', iconBg: 'bg-neutral-100', iconText: 'text-neutral-600', border: 'border-l-neutral-400' },
}

const trendConfig: Record<Trend, { icon: React.ComponentType<any>; color: string; bg: string }> = {
  up:      { icon: ArrowUpRight, color: 'text-emerald-700', bg: 'bg-emerald-50' },
  down:    { icon: ArrowDownRight, color: 'text-red-600', bg: 'bg-red-50' },
  neutral: { icon: TrendingUp, color: 'text-neutral-500', bg: 'bg-neutral-100' },
}

const StatCard: React.FC<StatCardProps> = ({
  title, value, subtitle, icon,
  variant = 'slate', trend, trendLabel, isLoading = false,
}) => {
  const s = variantStyles[variant]
  const t = trend ? trendConfig[trend] : null
  const TrendIcon = t?.icon

  if (isLoading) {
    return (
      <div className={`bg-white rounded-2xl border border-neutral-100 border-l-4 ${s.border} p-6 shadow-sm animate-pulse`}>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1">
            <div className="h-3 bg-neutral-200 rounded w-24" />
            <div className="h-7 bg-neutral-200 rounded w-16 mt-1" />
            <div className="h-3 bg-neutral-100 rounded w-32" />
          </div>
          <div className="w-12 h-12 rounded-xl bg-neutral-100 shrink-0" />
        </div>
      </div>
    )
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-neutral-150 border-l-4 ${s.border}
        p-6 shadow-sm hover:shadow-md hover:border-neutral-200 transition-all duration-200 group`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-neutral-400 uppercase tracking-wider truncate">
            {title}
          </p>
          <p className="text-3xl font-black text-neutral-900 mt-2 font-display leading-none tracking-tight">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-neutral-500 mt-2 font-medium truncate">{subtitle}</p>
          )}
          {t && TrendIcon && trendLabel && (
            <div className="mt-3.5 flex items-center">
              <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-bold ${t.bg} ${t.color}`}>
                <TrendIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{trendLabel}</span>
              </span>
            </div>
          )}
        </div>

        {/* Icon wrapper */}
        <div className={`w-12 h-12 rounded-xl ${s.iconBg} ${s.iconText} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200`}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export default StatCard
