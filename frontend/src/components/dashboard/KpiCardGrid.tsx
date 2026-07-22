import React from 'react'
import type { DashboardKpis } from '@/types'
import { 
  DollarSign, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Truck, 
  Building2, 
  Package, 
  PartyPopper, 
  Clock, 
  FileText,
  Bed
} from 'lucide-react'

interface KpiCardGridProps {
  kpis: DashboardKpis
}

export const KpiCardGrid: React.FC<KpiCardGridProps> = ({ kpis }) => {
  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

  const cards = [
    {
      label: 'Total Ingresos',
      val: fmtCurrency.format(kpis.total_ingresos),
      icon: DollarSign,
      bg: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
      badge: 'Facturado',
    },
    {
      label: 'Viajes Activos',
      val: kpis.viajes_activos,
      icon: Activity,
      bg: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      badge: 'En Ruta',
    },
    {
      label: 'Viajes Completados',
      val: kpis.viajes_completados,
      icon: CheckCircle2,
      bg: 'bg-emerald-500/10 text-emerald-650 border-emerald-500/20',
      badge: 'Exitosos',
    },
    {
      label: 'Viajes Cancelados',
      val: kpis.viajes_cancelados,
      icon: XCircle,
      bg: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
      badge: 'Anulados',
    },
    {
      label: 'Transportistas Activos',
      val: kpis.transportistas_activos,
      icon: Truck,
      bg: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
      badge: 'Conductores',
    },
    {
      label: 'Empresas Activas',
      val: kpis.empresas_activas,
      icon: Building2,
      bg: 'bg-indigo-500/10 text-indigo-650 border-indigo-500/20',
      badge: 'Clientes',
    },
    {
      label: 'Cargas Publicadas',
      val: kpis.cargas_publicadas,
      icon: Package,
      bg: 'bg-purple-500/10 text-purple-650 border-purple-500/20',
      badge: 'Oferta Total',
    },
    {
      label: 'Cargas Entregadas',
      val: kpis.cargas_completadas,
      icon: PartyPopper,
      bg: 'bg-teal-500/10 text-teal-650 border-teal-500/20',
      badge: 'Finalizadas',
    },
    {
      label: 'Cargas Pendientes',
      val: kpis.cargas_pendientes,
      icon: Clock,
      bg: 'bg-orange-500/10 text-orange-750 border-orange-500/20',
      badge: 'Disponibles',
    },
    {
      label: 'Total Postulaciones',
      val: kpis.total_postulaciones,
      icon: FileText,
      bg: 'bg-sky-500/10 text-sky-650 border-sky-500/20',
      badge: 'Ofertas',
    },
    {
      label: 'En descanso obligatorio',
      val: kpis.transportistas_descansando ?? 0,
      icon: Bed,
      bg: 'bg-amber-500/15 text-amber-800 border-amber-500/25',
      badge: '8h Normativo',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-5">
      {cards.map((card, i) => {
        const Icon = card.icon
        return (
          <div
            key={i}
            className="p-5 rounded-3xl border border-neutral-150 bg-white hover:border-neutral-250 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between">
              <span className={`p-2.5 rounded-2xl ${card.bg} group-hover:scale-105 transition-transform duration-200 shrink-0`}>
                <Icon className="w-5 h-5" />
              </span>
              <span className="text-[9px] uppercase font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-neutral-50 border border-neutral-200/60 text-neutral-500">
                {card.badge}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">{card.label}</p>
              <p className="text-xl sm:text-2xl font-black font-display tracking-tight text-neutral-900 mt-1">
                {card.val}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default KpiCardGrid
