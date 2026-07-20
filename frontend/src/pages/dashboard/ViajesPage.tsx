import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useViajeStore } from '@/store/viajeStore'
import { useAuthStore } from '@/store/authStore'
import { Alert, Button } from '@/components/common'
import type { ViajeConDetalles, ViajeEstado } from '@/types'

const ArrowRightIcon = () => (
  <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
)

const renderEstadoBadge = (estado: ViajeEstado) => {
  switch (estado) {
    case 'disponible':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">📦 Disponible</span>
    case 'asignada':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">📋 Asignada</span>
    case 'en_transito':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">🚛 En tránsito</span>
    case 'completada':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">✅ Completada</span>
    case 'cancelada':
      return <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-100">❌ Cancelada</span>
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
    new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 py-2">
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
              'px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200',
              activeTab === 'activos'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800',
            ].join(' ')}
          >
            🚚 Viajes Activos ({viajesActivos.length})
          </button>
          <button
            onClick={() => setActiveTab('historial')}
            className={[
              'px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200',
              activeTab === 'historial'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800',
            ].join(' ')}
          >
            📋 Historial ({historialViajes.length})
          </button>
        </div>
      </div>

      {error && <Alert variant="error" onClose={clearError}>{error}</Alert>}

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
        <div className="bg-white rounded-3xl border border-neutral-100 p-16 text-center shadow-sm space-y-3 max-w-lg mx-auto">
          <span className="text-5xl block">🚛</span>
          <h3 className="text-lg font-bold text-neutral-800">
            {activeTab === 'activos' ? 'No tienes viajes activos' : 'Historial vacío'}
          </h3>
          <p className="text-xs text-neutral-500 max-w-xs mx-auto">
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
              className="bg-white rounded-3xl border border-neutral-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1"
            >
              <div className="p-6 space-y-4">
                {/* Header Badge */}
                <div className="flex items-center justify-between gap-2">
                  {renderEstadoBadge(viaje.estado)}
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    {viaje.tipo_mercancia}
                  </span>
                </div>

                {/* Ruta Origen -> Destino */}
                <div className="flex items-center gap-2 text-sm font-extrabold text-neutral-900 pt-1">
                  <span className="truncate max-w-[110px]" title={viaje.origen}>
                    {viaje.origen}
                  </span>
                  <ArrowRightIcon />
                  <span className="truncate max-w-[110px]" title={viaje.destino}>
                    {viaje.destino}
                  </span>
                </div>

                {/* Partner info */}
                <div className="flex items-center gap-1.5 text-xs text-neutral-500 bg-neutral-50 px-3 py-1.5 rounded-xl w-fit">
                  <span>{isEmpresa ? '👤 Transportista:' : '🏢 Empresa:'}</span>
                  <span className="font-bold text-neutral-800 truncate max-w-[160px]">
                    {isEmpresa ? viaje.transportista_nombre : viaje.empresa_nombre}
                  </span>
                </div>

                <div className="h-px bg-neutral-50" />

                {/* Grid details */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-neutral-50/60 p-2.5 rounded-2xl">
                    <p className="text-[10px] text-neutral-400 uppercase font-semibold">Pago</p>
                    <p className="text-xs font-black text-emerald-600 mt-0.5">
                      {fmtCurrency.format(viaje.precio)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/60 p-2.5 rounded-2xl border-x border-neutral-50">
                    <p className="text-[10px] text-neutral-400 uppercase font-semibold">Peso</p>
                    <p className="text-xs font-black text-neutral-800 mt-0.5">
                      {fmtKg(viaje.peso)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/60 p-2.5 rounded-2xl">
                    <p className="text-[10px] text-neutral-400 uppercase font-semibold">Fecha</p>
                    <p className="text-xs font-black text-neutral-800 mt-0.5">
                      {fmtDate(viaje.fecha_carga)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Botón Ver Seguimiento */}
              <div className="p-6 pt-0">
                <Button
                  id={`btn-viaje-detail-${viaje.id}`}
                  onClick={() => navigate(`/dashboard/viajes/${viaje.id}`)}
                  variant="primary"
                  size="md"
                  className="w-full justify-center text-xs font-bold py-2.5 bg-neutral-900 hover:bg-emerald-600 transition-colors shadow-sm"
                >
                  Ver Seguimiento y Mapa →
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
