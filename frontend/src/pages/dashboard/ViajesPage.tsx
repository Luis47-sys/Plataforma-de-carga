import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useViajeStore } from '@/store/viajeStore'
import { useAuthStore } from '@/store/authStore'
import { Alert, Button } from '@/components/common'
import type { ViajeConDetalles, ViajeEstado } from '@/types'
import { 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Calendar, 
  Building2, 
  User, 
  Navigation, 
  Truck 
} from 'lucide-react'

const renderEstadoBadge = (estado: ViajeEstado) => {
  switch (estado) {
    case 'disponible':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
          <Truck className="w-3.5 h-3.5" />
          Disponible
        </span>
      )
    case 'asignada':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
          <Clock className="w-3.5 h-3.5" />
          Asignada
        </span>
      )
    case 'en_transito':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20 animate-pulse">
          <Navigation className="w-3.5 h-3.5" />
          En tránsito
        </span>
      )
    case 'completada':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completada
        </span>
      )
    case 'cancelada':
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-600 border border-red-500/20">
          <XCircle className="w-3.5 h-3.5" />
          Cancelada
        </span>
      )
  }
}

export const ViajesPage: React.FC = () => {
  const navigate = useNavigate()
  const user     = useAuthStore((state) => state.user)
  const isEmpresa = user?.role === 'empresa'

  const {
    viajesActivos,
    historialViajes,
    isLoading,
    error,
    fetchMisViajesActivos,
    fetchHistorialViajes,
    clearError,
  } = useViajeStore()

  const [activeTab, setActiveTab] = useState<'activos' | 'historial'>('activos')

  useEffect(() => {
    if (activeTab === 'activos') {
      void fetchMisViajesActivos()
    } else {
      void fetchHistorialViajes()
    }
  }, [activeTab]) // eslint-disable-line

  const currentList = activeTab === 'activos' ? viajesActivos : historialViajes
  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
  const fmtKg       = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`)
  const fmtDate     = (d: string) =>
    new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="max-w-7xl mx-auto space-y-8 py-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 font-display tracking-tight">
            Gestión y Seguimiento de Viajes
          </h1>
          <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">
            {isEmpresa
              ? 'Monitorea el estado y recorrido en mapa de las cargas asignadas a transportistas.'
              : 'Gestiona tus viajes asignados, actualiza el estado de ruta y consulta el historial.'}
          </p>
        </div>

        {/* Tabs Activos / Historial */}
        <div className="flex bg-neutral-100 p-1.5 rounded-2xl shrink-0 self-start sm:self-center">
          <button
            onClick={() => setActiveTab('activos')}
            className={[
              'px-4.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5',
              activeTab === 'activos'
                ? 'bg-white text-neutral-900 shadow-md'
                : 'text-neutral-500 hover:text-neutral-800',
            ].join(' ')}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Viajes Activos ({viajesActivos.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('historial')}
            className={[
              'px-4.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5',
              activeTab === 'historial'
                ? 'bg-white text-neutral-900 shadow-md'
                : 'text-neutral-500 hover:text-neutral-800',
            ].join(' ')}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Historial ({historialViajes.length})</span>
          </button>
        </div>
      </div>

      {error && <Alert variant="error" onClose={clearError} className="rounded-2xl">{error}</Alert>}

      {/* Lista / Grid de Viajes */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-3xl border border-neutral-100 p-6 space-y-4 animate-pulse">
              <div className="h-5 bg-neutral-200 rounded w-2/3" />
              <div className="h-4 bg-neutral-100 rounded w-1/3" />
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="h-8 bg-neutral-100 rounded" />
                <div className="h-8 bg-neutral-100 rounded" />
                <div className="h-8 bg-neutral-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : currentList.length === 0 ? (
        <div className="bg-white rounded-3xl border border-neutral-150 p-16 text-center shadow-sm space-y-4 max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-neutral-50 border border-neutral-200/45 flex items-center justify-center text-neutral-400 mx-auto">
            <Truck className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-neutral-800">
            {activeTab === 'activos' ? 'No tienes viajes activos' : 'Historial vacío'}
          </h3>
          <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
            {activeTab === 'activos'
              ? 'Los viajes asignados y en tránsito aparecerán en esta sección.'
              : 'Los viajes completados o cancelados se archivarán aquí automáticamente.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentList.map((viaje: ViajeConDetalles) => (
            <article
              key={viaje.id}
              className="bg-white rounded-3xl border border-neutral-150 shadow-sm hover:shadow-xl hover:border-neutral-250 transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1"
            >
              <div className="p-6 space-y-4.5">
                {/* Header Badge */}
                <div className="flex items-center justify-between gap-2">
                  {renderEstadoBadge(viaje.estado)}
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    {viaje.tipo_mercancia}
                  </span>
                </div>

                {/* Ruta Origen -> Destino */}
                <div className="flex items-center gap-3 text-sm font-extrabold text-neutral-900 pt-1 font-display">
                  <span className="truncate max-w-[110px]" title={viaje.origen}>
                    {viaje.origen}
                  </span>
                  <ArrowRight className="w-4 h-4 text-brand-500 shrink-0" />
                  <span className="truncate max-w-[110px]" title={viaje.destino}>
                    {viaje.destino}
                  </span>
                </div>

                {/* Partner info */}
                <div className="flex items-center gap-2 text-xs text-neutral-550 bg-neutral-50 px-3.5 py-2 rounded-2xl border border-neutral-100 w-fit">
                  {isEmpresa ? (
                    <User className="w-4 h-4 text-neutral-400 shrink-0" />
                  ) : (
                    <Building2 className="w-4 h-4 text-neutral-400 shrink-0" />
                  )}
                  <span className="font-bold text-neutral-800 truncate max-w-[160px]">
                    {isEmpresa ? viaje.transportista_nombre : viaje.empresa_nombre}
                  </span>
                </div>

                <div className="h-px bg-neutral-100" />

                {/* Grid details */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Tarifa</p>
                    <p className="text-xs font-black text-emerald-600 mt-0.5">
                      {fmtCurrency.format(viaje.precio)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Peso</p>
                    <p className="text-xs font-black text-neutral-850 mt-0.5">
                      {fmtKg(viaje.peso)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Recojo</p>
                    <p className="text-xs font-black text-neutral-850 mt-0.5">
                      {fmtDate(viaje.fecha_carga)}
                    </p>
                  </div>
                </div>

                {(viaje.iniciado_at || viaje.completado_at) && (
                  <div className="grid grid-cols-2 gap-2.5 text-center">
                    <div className="bg-blue-50/60 p-2.5 rounded-2xl border border-blue-100/80">
                      <p className="text-[9px] font-bold text-blue-500 uppercase tracking-wider">Salió</p>
                      <p className="text-[11px] font-black text-blue-800 mt-0.5">
                        {viaje.iniciado_at ? fmtDate(viaje.iniciado_at) : '—'}
                      </p>
                    </div>
                    <div className="bg-emerald-50/60 p-2.5 rounded-2xl border border-emerald-100/80">
                      <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider">Llegó</p>
                      <p className="text-[11px] font-black text-emerald-800 mt-0.5">
                        {viaje.completado_at ? fmtDate(viaje.completado_at) : '—'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Botón Ver Seguimiento */}
              <div className="p-6 pt-0">
                <Button
                  id={`btn-viaje-detail-${viaje.id}`}
                  onClick={() => navigate(`/dashboard/viajes/${viaje.id}`)}
                  variant="primary"
                  size="md"
                  className="w-full justify-center text-xs font-bold py-2.5 bg-neutral-900 hover:bg-brand-500 hover:text-white transition-all duration-350 shadow-none cursor-pointer"
                >
                  Ver Seguimiento y Mapa
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default ViajesPage
