import React, { useEffect, useState } from 'react'
import { useMarketplaceStore } from '@/store/marketplaceStore'
import { usePostulacionStore } from '@/store/postulacionStore'
import { useRecommendationStore } from '@/store/recommendationStore'
import { Alert, Button, Input, RouteMap } from '@/components/common'
import CargasRecomendadasSection from '@/components/marketplace/CargasRecomendadasSection'
import RestCountdownCard from '@/components/common/RestCountdownCard'
import { getDescansoInfo } from '@/services/perfilService'
import type { MarketplaceCarga, RecommendedCarga, DescansoInfo } from '@/types'




// Icon components for clean UI
const ArrowRightIcon = () => (
  <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
)

interface DetailModalProps {
  carga: MarketplaceCarga
  onClose: () => void
  hasApplied: boolean
  onApply: () => Promise<void>
  onCancel: () => Promise<void>
  isActionLoading: boolean
  actionError: string | null
  onClearActionError: () => void
  isResting?: boolean
  restingTimeStr?: string
}

const DetailModal: React.FC<DetailModalProps> = ({ 
  carga, onClose, hasApplied, onApply, onCancel, isActionLoading, actionError, onClearActionError,
  isResting, restingTimeStr
}) => {
  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
  const fmtDate = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
  const fmtKg = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(2)} t` : `${n} kg`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl p-6 sm:p-8 transform scale-100 transition-transform duration-200 border border-neutral-100 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Left Column: Details */}
        <div className="flex-1 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase">
                  Detalle de Carga Activa
                </span>
                <h3 className="text-xl font-extrabold text-neutral-900 mt-1">Detalles de Ruta</h3>
              </div>
            </div>

            {/* Route Info */}
            <div className="bg-neutral-50 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="w-0.5 h-6 bg-neutral-200 my-0.5" />
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                </div>
                <div className="space-y-2 flex-1">
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Origen</span>
                    <p className="font-extrabold text-neutral-900 text-sm">{carga.origen}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Destino</span>
                    <p className="font-extrabold text-neutral-900 text-sm">{carga.destino}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Peso Total</span>
                <p className="font-extrabold text-neutral-900 text-sm mt-0.5">{fmtKg(carga.peso)}</p>
              </div>
              <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Mercancía</span>
                <p className="font-extrabold text-neutral-900 text-sm mt-0.5 truncate">{carga.tipo_mercancia}</p>
              </div>
              <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100/80 col-span-2 sm:col-span-1">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Pago Ofrecido</span>
                <p className="font-black text-emerald-600 text-base mt-0.5">{fmtCurrency.format(carga.precio)}</p>
              </div>
            </div>

            {/* Dates & Company */}
            <div className="space-y-2 text-xs text-neutral-600 bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100">
              <div className="flex justify-between">
                <span className="text-neutral-400">Fecha de Carga:</span>
                <span className="font-bold text-neutral-800">{fmtDate(carga.fecha_carga)}</span>
              </div>
              {carga.empresa_nombre && (
                <div className="flex justify-between">
                  <span className="text-neutral-400">Empresa Solicitante:</span>
                  <span className="font-bold text-neutral-800">{carga.empresa_nombre}</span>
                </div>
              )}
              {carga.descripcion && (
                <div className="pt-2 border-t border-neutral-100">
                  <span className="text-neutral-400 block mb-1">Descripción / Instrucciones:</span>
                  <p className="text-neutral-700 italic bg-white p-2.5 rounded-xl border border-neutral-100 text-xs">
                    "{carga.descripcion}"
                  </p>
                </div>
              )}
            </div>

            {actionError && (
              <Alert variant="error" onClose={onClearActionError}>
                {actionError}
              </Alert>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-neutral-100 flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-600 text-sm font-semibold hover:bg-neutral-50 transition-colors"
            >
              Cerrar
            </button>
            {hasApplied ? (
              <button
                onClick={onCancel}
                disabled={isActionLoading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm font-semibold hover:bg-red-100 transition-colors disabled:opacity-60"
              >
                {isActionLoading && <span className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />}
                Cancelar Postulación
              </button>
            ) : isResting ? (
              <div className="flex-1 space-y-1">
                <button
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl bg-amber-100 text-amber-800 border border-amber-300 text-xs font-extrabold cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <span>🛌</span> No puedes postular en descanso obligatorio
                </button>
                <p className="text-[10px] text-amber-700 text-center font-medium">
                  Período de descanso obligatorio ({restingTimeStr ?? '8h'} restantes).
                </p>
              </div>
            ) : (
              <button
                onClick={onApply}
                disabled={isActionLoading}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-60"
              >
                {isActionLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                Postular
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Map */}
        <div className="flex-1 min-h-[350px] md:min-h-[480px] flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 md:border-none shrink-0 mb-3 md:mb-0">
            <h4 className="text-sm font-bold text-neutral-800 flex items-center gap-1.5">
              <span>🗺️</span> Ruta Vial y Mapa Interactivo
            </h4>
            {/* Close button inside map header for mobile */}
            <button onClick={onClose} className="p-1 rounded-full hover:bg-neutral-100 text-neutral-400 md:hidden">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="flex-1 h-full">
            <RouteMap origen={carga.origen} destino={carga.destino} />
          </div>
        </div>
      </div>
    </div>
  )
}


const SkCard = () => (
  <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm p-6 space-y-4 animate-pulse">
    <div className="flex justify-between">
      <div className="h-5 bg-neutral-200 rounded w-2/3" />
      <div className="h-5 bg-neutral-200 rounded w-1/4" />
    </div>
    <div className="h-4 bg-neutral-100 rounded w-1/2" />
    <div className="h-px bg-neutral-50" />
    <div className="grid grid-cols-3 gap-3">
      {[1, 2, 3].map(i => <div key={i} className="h-8 bg-neutral-100 rounded" />)}
    </div>
    <div className="h-10 bg-neutral-200 rounded-xl w-full" />
  </div>
)

const MarketplacePage: React.FC = () => {
  const { cargas, meta, filters, isLoading, error, fetchCargas, setFilters, resetFilters, clearError } = useMarketplaceStore()
  const { misPostulaciones, fetchMisPostulaciones, postularACarga, cancelarPostulacionACarga } = usePostulacionStore()
  const { 
    cargas: recommendedCargas, 
    meta: recommendationMeta, 
    radiusKm, 
    isLoading: isRecLoading, 
    fetchRecommendations, 
    setRadiusKm,
    clearRecommendations 
  } = useRecommendationStore()

  const [selectedCarga, setSelectedCarga] = useState<MarketplaceCarga | RecommendedCarga | null>(null)
  const [isActionLoading, setIsActionLoading] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [descansoInfo, setDescansoInfo] = useState<DescansoInfo | null>(null)

  // Local state for filters inputs to avoid querying on every keystroke
  const [localFilters, setLocalFilters] = useState({
    origen:         filters.origen ?? '',
    destino:        filters.destino ?? '',
    fecha_carga:    filters.fecha_carga ?? '',
    peso_max:       filters.peso_max !== undefined ? String(filters.peso_max) : '',
    tipo_mercancia: filters.tipo_mercancia ?? '',
    precio_min:     filters.precio_min !== undefined ? String(filters.precio_min) : '',
  })

  const loadDescanso = async () => {

    try {
      const info = await getDescansoInfo()
      setDescansoInfo(info)
    } catch {
      // Silencioso si no es transportista
    }
  }

  useEffect(() => {
    void fetchCargas()
    void fetchMisPostulaciones()
    void loadDescanso()
  }, []) // eslint-disable-line


  const handleApply = async () => {
    if (!selectedCarga) return
    setIsActionLoading(true)
    setActionError(null)
    try {
      await postularACarga(selectedCarga.id)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Error al registrar la postulación')
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!selectedCarga) return
    setIsActionLoading(true)
    setActionError(null)
    try {
      await cancelarPostulacionACarga(selectedCarga.id)
    } catch (e) {
      setActionError(e instanceof Error ? e.message : 'Error al cancelar la postulación')
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const parsedFilters = {
      origen:         localFilters.origen.trim() || undefined,
      destino:        localFilters.destino.trim() || undefined,
      fecha_carga:    localFilters.fecha_carga || undefined,
      peso_max:       localFilters.peso_max ? parseFloat(localFilters.peso_max) : undefined,
      tipo_mercancia: localFilters.tipo_mercancia.trim() || undefined,
      precio_min:     localFilters.precio_min ? parseFloat(localFilters.precio_min) : undefined,
      page:           1, // Reset page on query
    }
    setFilters(parsedFilters)
    void fetchCargas(parsedFilters)

    // Si se especificó un destino, consultar el motor de recomendaciones por geolocalización
    if (parsedFilters.destino) {
      void fetchRecommendations({
        destino:        parsedFilters.destino,
        origen:         parsedFilters.origen,
        tipo_mercancia: parsedFilters.tipo_mercancia,
        peso_max:       parsedFilters.peso_max,
        precio_min:     parsedFilters.precio_min,
        radius_km:      radiusKm,
      })
    } else {
      clearRecommendations()
    }
  }

  const handleReset = () => {
    const defaultVals = { origen: '', destino: '', fecha_carga: '', peso_max: '', tipo_mercancia: '', precio_min: '' }
    setLocalFilters(defaultVals)
    resetFilters()
    clearRecommendations()
    void fetchCargas({
      origen:         undefined,
      destino:        undefined,
      fecha_carga:    undefined,
      peso_max:       undefined,
      tipo_mercancia: undefined,
      precio_min:     undefined,
      page:           1,
    })
  }

  const handleRadiusChange = (newRadius: number) => {
    setRadiusKm(newRadius)
    if (localFilters.destino.trim()) {
      void fetchRecommendations({
        destino:        localFilters.destino.trim(),
        origen:         localFilters.origen.trim() || undefined,
        tipo_mercancia: localFilters.tipo_mercancia.trim() || undefined,
        peso_max:       localFilters.peso_max ? parseFloat(localFilters.peso_max) : undefined,
        precio_min:     localFilters.precio_min ? parseFloat(localFilters.precio_min) : undefined,
        radius_km:      newRadius,
      })
    }
  }

  const handlePage = (p: number) => {
    void fetchCargas({ page: p })
  }

  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
  const fmtDate = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
  const fmtKg = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`

  // Determinar si debemos mostrar la sección de cargas recomendadas
  const showRecommendationsSection =
    Boolean(localFilters.destino.trim()) &&
    recommendationMeta !== null &&
    (cargas.length === 0 || recommendationMeta.match_type === 'recommended')


  return (
    <div className="max-w-7xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8 py-2">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-neutral-900 font-display tracking-tight">Marketplace de Cargas</h1>
        <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed">
          Explora todas las cargas publicadas en tiempo real por empresas a nivel nacional. Utiliza los filtros para refinar tu búsqueda.
        </p>
      </div>

      {descansoInfo && (
        <RestCountdownCard descansoInfo={descansoInfo} onExpired={loadDescanso} />
      )}

      {error && <Alert variant="error" onClose={clearError}>{error}</Alert>}


      {/* Filters Card */}
      <form onSubmit={handleSearch} className="bg-white rounded-3xl border border-neutral-100 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-50 pb-3">
          <h2 className="text-sm font-bold text-neutral-800 flex items-center gap-2">
            <span className="text-emerald-500 font-semibold">🔍</span> Filtros de búsqueda
          </h2>
          <button 
            type="button" 
            onClick={handleReset}
            className="text-xs font-semibold text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            Limpiar filtros
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input 
            id="f-origen" 
            label="Ciudad Origen" 
            name="origen" 
            value={localFilters.origen}
            onChange={e => setLocalFilters(prev => ({ ...prev, origen: e.target.value }))}
            placeholder="Ej. Lima"
          />
          <Input 
            id="f-destino" 
            label="Ciudad Destino" 
            name="destino" 
            value={localFilters.destino}
            onChange={e => setLocalFilters(prev => ({ ...prev, destino: e.target.value }))}
            placeholder="Ej. Arequipa"
          />
          <Input 
            id="f-fecha" 
            label="Fecha Carga" 
            name="fecha_carga" 
            type="date"
            value={localFilters.fecha_carga}
            onChange={e => setLocalFilters(prev => ({ ...prev, fecha_carga: e.target.value }))}
          />
          <Input 
            id="f-peso" 
            label="Peso Máximo (kg)" 
            name="peso_max" 
            type="number"
            value={localFilters.peso_max}
            onChange={e => setLocalFilters(prev => ({ ...prev, peso_max: e.target.value }))}
            placeholder="Ej. 5000"
          />
          <Input 
            id="f-tipo" 
            label="Tipo de Carga" 
            name="tipo_mercancia" 
            value={localFilters.tipo_mercancia}
            onChange={e => setLocalFilters(prev => ({ ...prev, tipo_mercancia: e.target.value }))}
            placeholder="Ej. Materiales"
          />
          <Input 
            id="f-precio" 
            label="Precio Mínimo (S/.)" 
            name="precio_min" 
            type="number"
            value={localFilters.precio_min}
            onChange={e => setLocalFilters(prev => ({ ...prev, precio_min: e.target.value }))}
            placeholder="Ej. 1000"
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button 
            id="btn-search-marketplace" 
            type="submit" 
            variant="primary" 
            size="md"
            className="w-full sm:w-auto px-6 py-2.5 font-bold shadow-sm"
          >
            Buscar cargas
          </Button>
        </div>
      </form>

      {/* Cargas Grid / Recommendation Engine Display */}
      {isLoading || isRecLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <SkCard key={i} />)}
        </div>
      ) : showRecommendationsSection ? (
        <CargasRecomendadasSection
          cargas={recommendedCargas}
          meta={recommendationMeta}
          targetDestino={localFilters.destino.trim()}
          radiusKm={radiusKm}
          onRadiusChange={handleRadiusChange}
          onSelectCarga={setSelectedCarga}
          isLoading={isRecLoading}
        />
      ) : cargas.length === 0 ? (
        <div className="bg-white rounded-3xl border border-neutral-100 p-16 text-center shadow-sm space-y-4 max-w-xl mx-auto">
          <span className="text-6xl block">📦</span>
          <h3 className="text-xl font-bold text-neutral-800">No se encontraron cargas</h3>
          <p className="text-sm text-neutral-500 max-w-sm mx-auto leading-relaxed">
            No hay cargas activas que coincidan con los filtros ingresados. Intenta ingresar una ciudad de destino para ver recomendaciones cercanas.
          </p>
          <div className="pt-2">
            <Button id="btn-empty-reset" variant="secondary" size="md" onClick={handleReset}>
              Restablecer filtros
            </Button>
          </div>
        </div>
      ) : (

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cargas.map((carga) => (
              <article 
                key={carga.id} 
                className="bg-white rounded-3xl border border-neutral-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1"
              >
                <div className="p-6 space-y-4">
                  {/* Origin -> Destination Route */}
                  <div className="flex items-center gap-2 text-sm font-extrabold text-neutral-800">
                    <span className="truncate max-w-[110px]" title={carga.origen}>{carga.origen}</span>
                    <ArrowRightIcon />
                    <span className="truncate max-w-[110px]" title={carga.destino}>{carga.destino}</span>
                  </div>

                  {/* Company Info */}
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400 bg-neutral-50 px-3 py-1.5 rounded-xl w-fit">
                    <span>🏢</span>
                    <span className="font-semibold truncate max-w-[180px]">{carga.empresa_nombre}</span>
                  </div>

                  <div className="h-px bg-neutral-50" />

                  {/* Grid details */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-neutral-50/50 p-2.5 rounded-2xl">
                      <p className="text-[10px] text-neutral-400 uppercase font-semibold">Precio</p>
                      <p className="text-xs font-black text-emerald-600 mt-1">{fmtCurrency.format(carga.precio)}</p>
                    </div>
                    <div className="bg-neutral-50/50 p-2.5 rounded-2xl border-x border-neutral-50">
                      <p className="text-[10px] text-neutral-400 uppercase font-semibold">Peso</p>
                      <p className="text-xs font-black text-neutral-800 mt-1">{fmtKg(carga.peso)}</p>
                    </div>
                    <div className="bg-neutral-50/50 p-2.5 rounded-2xl">
                      <p className="text-[10px] text-neutral-400 uppercase font-semibold">Fecha</p>
                      <p className="text-xs font-black text-neutral-800 mt-1">{fmtDate(carga.fecha_carga)}</p>
                    </div>
                  </div>
                </div>

                {/* Card Button */}
                <div className="p-6 pt-0">
                  <Button 
                    id={`btn-detail-${carga.id}`}
                    onClick={() => setSelectedCarga(carga)}
                    variant="secondary"
                    size="md"
                    className="w-full justify-center text-xs font-bold py-2 bg-neutral-50 hover:bg-neutral-100 border-none group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300"
                  >
                    Ver Detalle
                  </Button>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button 
                onClick={() => handlePage(meta.page - 1)} 
                disabled={meta.page <= 1}
                className="px-3.5 py-2 rounded-xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
              >
                ← Anterior
              </button>
              <span className="text-sm font-bold text-neutral-500 px-3">
                Página {meta.page} de {meta.totalPages}
              </span>
              <button 
                onClick={() => handlePage(meta.page + 1)} 
                disabled={meta.page >= meta.totalPages}
                className="px-3.5 py-2 rounded-xl border border-neutral-200 text-sm font-semibold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
              >
                Siguiente →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Selected detail modal */}
      {selectedCarga && (
        <DetailModal 
          carga={selectedCarga} 
          onClose={() => {
            setSelectedCarga(null)
            setActionError(null)
          }}
          hasApplied={misPostulaciones.some(p => p.carga_id === selectedCarga.id && p.estado === 'pendiente')}
          onApply={handleApply}
          onCancel={handleCancel}
          isActionLoading={isActionLoading}
          actionError={actionError}
          onClearActionError={() => setActionError(null)}
          isResting={descansoInfo?.is_descansando}
          restingTimeStr={descansoInfo?.horas_restantes_formatted}
        />
      )}
    </div>
  )
}

export default MarketplacePage

