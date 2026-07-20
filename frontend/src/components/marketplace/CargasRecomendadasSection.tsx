import React from 'react'
import type { RecommendedCarga, RecommendationResponseMeta } from '@/types'
import { RECOMMENDATION } from '@/utils/constants'
import { Button } from '@/components/common'

interface CargasRecomendadasSectionProps {
  cargas: RecommendedCarga[]
  meta: RecommendationResponseMeta | null
  targetDestino: string
  radiusKm: number
  onRadiusChange: (radius: number) => void
  onSelectCarga: (carga: RecommendedCarga) => void
  isLoading?: boolean
}

const ArrowRightIcon = () => (
  <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
)

const SparklesIcon = () => (
  <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
)

const LocationPinIcon = () => (
  <svg className="w-3.5 h-3.5 text-blue-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
)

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
    new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
  const fmtKg = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} t` : `${n} kg`)

  const message =
    meta?.message ||
    `No encontramos cargas exactamente hacia ${targetDestino}, pero estas opciones podrían interesarte.`


  return (
    <section aria-label="Cargas recomendadas cerca de tu destino" className="space-y-6 pt-2">
      {/* Banner de Aviso Informativo cuando se muestran recomendaciones */}
      <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 rounded-3xl p-5 border border-amber-200/70 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-amber-100 rounded-2xl shrink-0">
            <SparklesIcon />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold tracking-wider text-amber-800 uppercase bg-amber-200/60 px-2 py-0.5 rounded-full">
                Sugerencias Geográficas
              </span>
              {meta?.engine && (
                <span className="text-[10px] text-neutral-400 font-mono">
                  Engine: {meta.engine}
                </span>
              )}
            </div>
            <h3 className="text-base font-extrabold text-neutral-900 font-display">
              Cargas recomendadas cerca de tu destino
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed max-w-2xl">
              {message}
            </p>
          </div>
        </div>

        {/* Radio Selector Configurable */}
        <div className="shrink-0 flex items-center gap-2 bg-white/80 backdrop-blur-sm p-1.5 rounded-2xl border border-amber-200/50 self-end sm:self-center">
          <span className="text-[11px] font-bold text-neutral-600 pl-2">Radio máx:</span>
          <select
            value={radiusKm}
            onChange={(e) => onRadiusChange(Number(e.target.value))}
            className="text-xs font-bold text-neutral-800 bg-neutral-50 rounded-xl px-2.5 py-1.5 border border-neutral-200 outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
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
        <div className="bg-white rounded-3xl border border-neutral-100 p-12 text-center shadow-sm space-y-3">
          <span className="text-4xl block">📍</span>
          <h4 className="text-base font-bold text-neutral-800">
            Sin cargas dentro de {radiusKm} km de {targetDestino}
          </h4>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Prueba a ampliar el radio máximo de búsqueda usando el selector superior.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cargas.map((carga) => (
            <article
              key={carga.id}
              className="bg-white rounded-3xl border border-neutral-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1 relative"
            >
              {/* Distance Tag Header (indicador de distancia aproximada) */}
              <div className="px-6 pt-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  {/* Distancia respecto al destino */}
                  {carga.distancia_km !== undefined ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-black text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                      <LocationPinIcon />
                      <span>• {carga.distancia_km} km de {targetDestino}</span>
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
                <div className="flex items-center gap-2 text-sm font-extrabold text-neutral-900 pt-1">
                  <span className="truncate max-w-[110px]" title={carga.origen}>
                    {carga.origen}
                  </span>
                  <ArrowRightIcon />
                  <span className="truncate max-w-[110px]" title={carga.destino}>
                    {carga.destino}
                  </span>
                </div>

                {/* Empresa */}
                <div className="flex items-center gap-1.5 text-xs text-neutral-500 bg-neutral-50 px-3 py-1.5 rounded-xl w-fit">
                  <span>🏢</span>
                  <span className="font-semibold truncate max-w-[180px]">
                    {carga.empresa_nombre}
                  </span>
                </div>
              </div>

              {/* Separador */}
              <div className="mx-6 h-px bg-neutral-50 my-3" />

              {/* Stats Grid */}
              <div className="px-6 pb-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="bg-neutral-50/60 p-2.5 rounded-2xl">
                    <p className="text-[10px] text-neutral-400 uppercase font-semibold">Precio</p>
                    <p className="text-xs font-black text-emerald-600 mt-0.5">
                      {fmtCurrency.format(carga.precio)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/60 p-2.5 rounded-2xl border-x border-neutral-50">
                    <p className="text-[10px] text-neutral-400 uppercase font-semibold">Peso</p>
                    <p className="text-xs font-black text-neutral-800 mt-0.5">
                      {fmtKg(carga.peso)}
                    </p>
                  </div>
                  <div className="bg-neutral-50/60 p-2.5 rounded-2xl">
                    <p className="text-[10px] text-neutral-400 uppercase font-semibold">Fecha</p>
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
                  className="w-full justify-center text-xs font-bold py-2.5 bg-neutral-50 hover:bg-emerald-500 hover:text-white transition-all duration-300 border-none"
                >
                  Ver detalle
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
