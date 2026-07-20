import React from 'react'
import type { DashboardKpis } from '@/types'

interface KpiCardGridProps {
  kpis: DashboardKpis
}

export const KpiCardGrid: React.FC<KpiCardGridProps> = ({ kpis }) => {
  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

  const cards = [
    {
      label: 'Total Ingresos',
      val: fmtCurrency.format(kpis.total_ingresos),
      icon: '💰',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badge: 'Facturado',
    },
    {
      label: 'Viajes Activos',
      val: kpis.viajes_activos,
      icon: '🚛',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      badge: 'En Ruta',
    },
    {
      label: 'Viajes Completados',
      val: kpis.viajes_completados,
      icon: '✅',
      bg: 'bg-emerald-50 text-emerald-800 border-emerald-300',
      badge: 'Exitosos',
    },
    {
      label: 'Viajes Cancelados',
      val: kpis.viajes_cancelados,
      icon: '❌',
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      badge: 'Anulados',
    },
    {
      label: 'Transportistas Activos',
      val: kpis.transportistas_activos,
      icon: '🚚',
      bg: 'bg-amber-50 text-amber-800 border-amber-200',
      badge: 'Conductores',
    },
    {
      label: 'Empresas Activas',
      val: kpis.empresas_activas,
      icon: '🏢',
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      badge: 'Clientes',
    },
    {
      label: 'Cargas Publicadas',
      val: kpis.cargas_publicadas,
      icon: '📦',
      bg: 'bg-purple-50 text-purple-700 border-purple-200',
      badge: 'Oferta Total',
    },
    {
      label: 'Cargas Entregadas',
      val: kpis.cargas_completadas,
      icon: '🎉',
      bg: 'bg-teal-50 text-teal-800 border-teal-200',
      badge: 'Finalizadas',
    },
    {
      label: 'Cargas Pendientes',
      val: kpis.cargas_pendientes,
      icon: '⏳',
      bg: 'bg-orange-50 text-orange-800 border-orange-200',
      badge: 'Disponibles',
    },
    {
      label: 'Total Postulaciones',
      val: kpis.total_postulaciones,
      icon: '📋',
      bg: 'bg-sky-50 text-sky-800 border-sky-200',
      badge: 'Ofertas',
    },
    {
      label: 'Transportistas Descansando',
      val: kpis.transportistas_descansando ?? 0,
      icon: '🛌',
      bg: 'bg-amber-100/80 text-amber-900 border-amber-300',
      badge: '8h Normativas',
    },
  ]


  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {cards.map((card, i) => (
        <div
          key={i}
          className={`p-4 rounded-3xl border ${card.bg} shadow-sm hover:shadow-md transition-all space-y-2 flex flex-col justify-between`}
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl">{card.icon}</span>
            <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-white/80 border border-current/20">
              {card.badge}
            </span>
          </div>
          <div>
            <p className="text-[11px] font-bold opacity-80 uppercase tracking-wider">{card.label}</p>
            <p className="text-xl sm:text-2xl font-black font-display tracking-tight mt-0.5">
              {card.val}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default KpiCardGrid
