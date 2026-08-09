import React, { useEffect, useState } from 'react'
import { useMarketplaceStore } from '@/store/marketplaceStore'
import { usePostulacionStore } from '@/store/postulacionStore'
import { useRecommendationStore } from '@/store/recommendationStore'
import { Alert, Button, Input, RouteMap } from '@/components/common'
import CargasRecomendadasSection from '@/components/marketplace/CargasRecomendadasSection'
import RestCountdownCard from '@/components/common/RestCountdownCard'
import { getDescansoInfo } from '@/services/perfilService'
import type { MarketplaceCarga, RecommendedCarga, DescansoInfo } from '@/types'
import { 
  ArrowRight, 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  BadgeDollarSign, 
  Scale, 
  Box, 
  Building2, 
  X
} from 'lucide-react'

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
    new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
  const fmtKg = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(2)} t` : `${n} kg`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl p-6 sm:p-8 transform scale-100 transition-all border border-neutral-100 flex flex-col md:flex-row gap-6 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Left Column: Details */}
        <div className="flex-1 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase border border-emerald-200/30">
                  Detalle de Carga Activa
                </span>
                <h3 className="text-xl font-extrabold text-neutral-900 mt-1">Detalles de Ruta</h3>
              </div>
            </div>

            {/* Route Info */}
            <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4.5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center mt-1">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                  <span className="w-0.5 h-10 bg-neutral-200 my-1" />
                  <span className="w-3 h-3 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                </div>
                <div className="space-y-3 flex-1">
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Origen</span>
                    <p className="font-extrabold text-neutral-800 text-sm mt-0.5">{carga.origen}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Destino</span>
                    <p className="font-extrabold text-neutral-800 text-sm mt-0.5">{carga.destino}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100/80">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Peso Total</span>
                <p className="font-extrabold text-neutral-950 text-sm mt-1">{fmtKg(carga.peso)}</p>
              </div>
              <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100/80">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Mercancía</span>
                <p className="font-extrabold text-neutral-950 text-sm mt-1 truncate">{carga.tipo_mercancia}</p>
              </div>
              <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-100/80 col-span-2 sm:col-span-1">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">Pago Ofrecido</span>
                <p className="font-black text-emerald-700 text-base mt-1">{fmtCurrency.format(carga.precio)}</p>
              </div>
            </div>

            {/* Dates & Company */}
            <div className="space-y-2.5 text-xs text-neutral-600 bg-neutral-50/50 p-4 rounded-2xl border border-neutral-100">
              <div className="flex justify-between">
                <span className="text-neutral-400 font-semibold">Fecha de Recojo:</span>
                <span className="font-bold text-neutral-800">{fmtDate(carga.fecha_carga)}</span>
              </div>
              {carga.empresa_nombre && (
                <div className="flex justify-between">
                  <span className="text-neutral-400 font-semibold">Empresa Solicitante:</span>
                  <span className="font-bold text-neutral-800">{carga.empresa_nombre}</span>
                </div>
              )}
              {carga.descripcion && (
                <div className="pt-3 border-t border-neutral-100">
                  <span className="text-neutral-450 font-bold block mb-1">Instrucciones Especiales:</span>
                  <p className="text-neutral-700 italic bg-white p-3 rounded-xl border border-neutral-100 text-xs leading-relaxed">
                    "{carga.descripcion}"
                  </p>
                </div>
              )}
            </div>

            {actionError && (
              <Alert variant="error" onClose={onClearActionError} className="rounded-xl">
                {actionError}
              </Alert>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-neutral-100 flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-neutral-200 text-neutral-600 text-sm font-bold hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              Cerrar
            </button>
            {hasApplied ? (
              <button
                onClick={onCancel}
                disabled={isActionLoading}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm font-bold hover:bg-red-100 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isActionLoading && <span className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />}
                Cancelar Postulación
              </button>
            ) : isResting ? (
              <div className="flex-1 space-y-1.5">
                <button
                  disabled
                  className="w-full px-5 py-3 rounded-xl bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <span>🛌</span> No puedes postular en descanso obligatorio
                </button>
                <p className="text-[10px] text-amber-700 text-center font-bold">
                  Período de descanso de 8h obligatorio ({restingTimeStr ?? '8h'} restantes).
                </p>
              </div>
            ) : (
              <button
                onClick={onApply}
                disabled={isActionLoading}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 transition-colors disabled:opacity-60 cursor-pointer shadow-md shadow-emerald-500/10"
              >
                {isActionLoading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                Postular a Carga
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Map */}
        <div className="flex-1 min-h-[350px] md:min-h-[480px] flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-100 md:border-none shrink-0 mb-3 md:mb-0">
            <h4 className="text-sm font-bold text-neutral-800 flex items-center gap-2 font-display">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>Ruta Vial y Mapa Interactivo</span>
            </h4>
            <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-neutral-100 text-neutral-400 md:hidden cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 h-full rounded-2xl overflow-hidden border border-neutral-150 shadow-inner">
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
      // Ignorar si no es transportista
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
      page:           1,
    }
    setFilters(parsedFilters)
    void fetchCargas(parsedFilters)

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
    new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
  const fmtKg = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`

  const showRecommendationsSection =
    Boolean(localFilters.destino.trim()) &&
    recommendationMeta !== null &&
    (cargas.length === 0 || recommendationMeta.match_type === 'recommended')

  return (
    <div className="max-w-7xl mx-auto space-y-8 py-2">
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

      {error && <Alert variant="error" onClose={clearError} className="rounded-2xl">{error}</Alert>}

      {/* Filters Card */}
      <form onSubmit={handleSearch} className="bg-white rounded-3xl border border-neutral-150 shadow-sm p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3.5">
          <h2 className="text-sm font-bold text-neutral-800 flex items-center gap-2 font-display uppercase tracking-wider">
            <Filter className="w-4 h-4 text-emerald-500" />
            <span>Filtros de búsqueda</span>
          </h2>
          <button 
            type="button" 
            onClick={handleReset}
            className="text-xs font-bold text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <Input 
            id="f-origen" 
            label="Ciudad Origen" 
            name="origen" 
            value={localFilters.origen}
            onChange={e => setLocalFilters(prev => ({ ...prev, origen: e.target.value }))}
            placeholder="Ej. Lima"
            leftIcon={<MapPin className="w-4 h-4" />}
          />
          <Input 
            id="f-destino" 
            label="Ciudad Destino" 
            name="destino" 
            value={localFilters.destino}
            onChange={e => setLocalFilters(prev => ({ ...prev, destino: e.target.value }))}
            placeholder="Ej. Arequipa"
            leftIcon={<MapPin className="w-4 h-4" />}
          />
          <Input 
            id="f-fecha" 
            label="Fecha Carga" 
            name="fecha_carga" 
            type="date"
            value={localFilters.fecha_carga}
            onChange={e => setLocalFilters(prev => ({ ...prev, fecha_carga: e.target.value }))}
            leftIcon={<Calendar className="w-4 h-4" />}
          />
          <Input 
            id="f-peso" 
            label="Peso Máximo (kg)" 
            name="peso_max" 
            type="number"
            value={localFilters.peso_max}
            onChange={e => setLocalFilters(prev => ({ ...prev, peso_max: e.target.value }))}
            placeholder="Ej. 5000"
            leftIcon={<Scale className="w-4 h-4" />}
          />
          <Input 
            id="f-tipo" 
            label="Tipo de Carga" 
            name="tipo_mercancia" 
            value={localFilters.tipo_mercancia}
            onChange={e => setLocalFilters(prev => ({ ...prev, tipo_mercancia: e.target.value }))}
            placeholder="Ej. Materiales"
            leftIcon={<Box className="w-4 h-4" />}
          />
          <Input 
            id="f-precio" 
            label="Precio Mínimo (S/.)" 
            name="precio_min" 
            type="number"
            value={localFilters.precio_min}
            onChange={e => setLocalFilters(prev => ({ ...prev, precio_min: e.target.value }))}
            placeholder="Ej. 1000"
            leftIcon={<BadgeDollarSign className="w-4 h-4" />}
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button 
            id="btn-search-marketplace" 
            type="submit" 
            variant="primary" 
            size="md"
            className="w-full sm:w-auto px-6 py-2.5 font-bold shadow-lg shadow-brand-500/10"
            rightIcon={<Search className="w-4.5 h-4.5" />}
          >
            Buscar cargas
          </Button>
        </div>
      </form>

      {/* Grid List */}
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
        <div className="bg-white rounded-3xl border border-neutral-150 p-16 text-center shadow-sm space-y-4 max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-3xl bg-neutral-50 flex items-center justify-center text-neutral-450 border border-neutral-200/40 mx-auto">
            <Box className="w-7 h-7" />
          </div>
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
                className="bg-white rounded-3xl border border-neutral-150 shadow-sm hover:shadow-xl hover:border-neutral-250 transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1"
              >
                <div className="p-6 space-y-4.5">
                  
                  {/* Origin -> Destination Route */}
                  <div className="flex items-center gap-3 text-sm font-extrabold text-neutral-800">
                    <span className="truncate max-w-[110px] font-display" title={carga.origen}>{carga.origen}</span>
                    <ArrowRight className="w-4 h-4 text-brand-500 shrink-0" />
                    <span className="truncate max-w-[110px] font-display" title={carga.destino}>{carga.destino}</span>
                  </div>

                  {/* Company Info */}
                  <div className="flex items-center gap-2 text-xs text-neutral-500 bg-neutral-50 px-3.5 py-2 rounded-2xl border border-neutral-100 w-fit">
                    <Building2 className="w-4.5 h-4.5 text-neutral-400 shrink-0" />
                    <span className="font-bold truncate max-w-[180px]">{carga.empresa_nombre}</span>
                  </div>

                  <div className="h-px bg-neutral-100" />

                  {/* Grid details */}
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Tarifa</p>
                      <p className="text-xs font-black text-emerald-600 mt-1">{fmtCurrency.format(carga.precio)}</p>
                    </div>
                    <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Peso</p>
                      <p className="text-xs font-black text-neutral-850 mt-1">{fmtKg(carga.peso)}</p>
                    </div>
                    <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Fecha</p>
                      <p className="text-xs font-black text-neutral-850 mt-1">{fmtDate(carga.fecha_carga)}</p>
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
                    className="w-full justify-center text-xs font-bold py-2 bg-neutral-50 hover:bg-neutral-100 border-none group-hover:bg-brand-500 group-hover:text-white transition-all duration-300 shadow-none cursor-pointer"
                  >
                    Ver Detalle & Postular
                  </Button>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3.5 pt-6">
              <button 
                onClick={() => handlePage(meta.page - 1)} 
                disabled={meta.page <= 1}
                className="px-4 py-2.5 rounded-xl border border-neutral-200 text-sm font-bold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
              >
                ← Anterior
              </button>
              <span className="text-sm font-bold text-neutral-500 px-3">
                Página {meta.page} de {meta.totalPages}
              </span>
              <button 
                onClick={() => handlePage(meta.page + 1)} 
                disabled={meta.page >= meta.totalPages}
                className="px-4 py-2.5 rounded-xl border border-neutral-200 text-sm font-bold text-neutral-600 hover:bg-neutral-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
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
