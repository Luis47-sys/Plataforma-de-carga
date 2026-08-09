import React from 'react'
import type { RecommendedCarga, RecommendationResponseMeta } from '@/types'
import { RECOMMENDATION } from '@/utils/constants'
import { Button } from '@/components/common'
import { Sparkles, MapPin, ArrowRight, Building2 } from 'lucide-react'

interface CargasRecomendadasSectionProps {
  cargas: RecommendedCarga[]
  meta: RecommendationResponseMeta | null
  targetDestino: string
  radiusKm: number
  onRadiusChange: (radius: number) => void
  onSelectCarga: (carga: RecommendedCarga) => void
  isLoading?: boolean
}

export const CargasRecomendadasSection: React.FC<CargasRecomendadasSectionProps> = ({
  cargas,
  meta,
  targetDestino,
  radiusKm,
  onRadiusChange,
  onSelectCarga,
  isLoading = false,
}) => {
  const fmtCurrency = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })
  const fmtDate = (d: string) =>
    new Date(d.slice(0, 10) + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
  const fmtKg = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`)

  const message =
    meta?.message ||
    `No encontramos cargas exactamente hacia ${targetDestino}, pero estas opciones podrían interesarte.`

  return (
    <section aria-label="Cargas recomendadas cerca de tu destino" className="space-y-6 pt-2 w-full">
      {/* Banner de Aviso Informativo */}
      <div className="bg-gradient-to-r from-amber-500/5 via-orange-500/5 to-amber-500/5 rounded-3xl p-5 border border-amber-500/10 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-600 rounded-2xl shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-extrabold tracking-wider text-amber-700 uppercase bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                Sugerencias Geográficas
              </span>
              {meta?.engine && (
                <span className="text-[10px] text-neutral-450 font-mono">
                  Engine: {meta.engine}
                </span>
              )}
            </div>
            <h3 className="text-base font-extrabold text-neutral-900 font-display">
              Cargas recomendadas cerca de tu destino
            </h3>
            <p className="text-xs text-neutral-500 leading-relaxed max-w-2xl">
              {message}
            </p>
          </div>
        </div>

        {/* Radio Selector Configurable */}
        <div className="shrink-0 flex items-center gap-2 bg-white p-2 rounded-2xl border border-neutral-200/50 self-end sm:self-center shadow-sm">
          <span className="text-[11px] font-bold text-neutral-600 pl-2">Radio máx:</span>
          <select
            value={radiusKm}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
            className="text-xs font-bold text-neutral-800 bg-neutral-50 rounded-xl px-2.5 py-1.5 border border-neutral-200 outline-none cursor-pointer"
          >
            {RECOMMENDATION.AVAILABLE_RADIUSES.map((r) => (
              <option key={r} value={r}>
                {r} km
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lista de Tarjetas Recomendadas */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl border border-neutral-100 p-6 space-y-4 animate-pulse"
            >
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
      ) : cargas.length === 0 ? (
        <div className="bg-white rounded-3xl border border-neutral-150 p-12 text-center shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-400 mx-auto border border-neutral-200/40">
            <MapPin className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-neutral-800">
            Sin cargas dentro de {radiusKm} km de {targetDestino}
          </h4>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto leading-relaxed">
            Prueba a ampliar el radio máximo de búsqueda usando el selector superior.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cargas.map((carga) => (
            <article
              key={carga.id}
              className="bg-white rounded-3xl border border-neutral-150 shadow-sm hover:shadow-xl hover:border-neutral-250 transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1 relative"
            >
              {/* Distance Tag Header */}
              <div className="px-6 pt-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  {carga.distancia_km !== undefined ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 shadow-sm">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{carga.distancia_km} km de {targetDestino}</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                      Coincidencia Directa
                    </span>
                  )}

                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    {carga.tipo_mercancia}
                  </span>
                </div>

                {/* Ruta Origen -> Destino */}
                <div className="flex items-center gap-3 text-sm font-extrabold text-neutral-900 pt-1 font-display">
                  <span className="truncate max-w-[110px]" title={carga.origen}>
                    {carga.origen}
                  </span>
                  <ArrowRight className="w-4 h-4 text-brand-500 shrink-0" />
                  <span className="truncate max-w-[110px]" title={carga.destino}>
                    {carga.destino}
                  </span>
                </div>

                {/* Empresa */}
                <div className="flex items-center gap-2 text-xs text-neutral-550 bg-neutral-50 px-3.5 py-2 rounded-2xl border border-neutral-100 w-fit">
                  <Building2 className="w-4.5 h-4.5 text-neutral-400" />
                  <span className="font-bold truncate max-w-[180px]">
                    {carga.empresa_nombre}
                  </span>
                </div>
              </div>

              {/* Separador */}
              <div className="mx-6 h-px bg-neutral-100 my-4.5" />

              {/* Stats Grid */}
              <div className="px-6 pb-4">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Tarifa</p>
                    <p className="text-xs font-black text-emerald-600 mt-0.5">
                      {fmtCurrency.format(carga.precio)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Peso</p>
                    <p className="text-xs font-black text-neutral-800 mt-0.5">
                      {fmtKg(carga.peso)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-100/50">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Fecha</p>
                    <p className="text-xs font-black text-neutral-800 mt-0.5">
                      {fmtDate(carga.fecha_carga)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Botón Ver Detalle */}
              <div className="p-6 pt-0">
                <Button
                  id={`btn-rec-detail-${carga.id}`}
                  onClick={() => onSelectCarga(carga)}
                  variant="secondary"
                  size="md"
                  className="w-full justify-center text-xs font-bold py-2 bg-neutral-50 hover:bg-brand-500 hover:text-white transition-all duration-300 border-none cursor-pointer"
                >
                  Ver Detalle & Postular
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default CargasRecomendadasSection
