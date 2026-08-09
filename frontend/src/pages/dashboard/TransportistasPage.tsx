/**
 * CargaYa — Transportistas (Empresa)
 *
 * Directorio de transportistas activos en la plataforma, para que la
 * empresa conozca quién opera antes de publicar o revisar postulaciones,
 * y pueda iniciar una conversación de chat con cualquiera de ellos.
 */

import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageSquare, X, Star } from 'lucide-react'
import * as transportistaDirectorioService from '@/services/transportistaDirectorioService'
import type { TransportistaDirectorioItem } from '@/services/transportistaDirectorioService'
import * as cargaService from '@/services/cargaService'
import * as chatService from '@/services/chatService'
import { Alert, Button } from '@/components/common'
import { ROUTES } from '@/utils/constants'
import type { Carga } from '@/types'

const ESTADO_CONFIG: Record<TransportistaDirectorioItem['estado'], { label: string; bg: string; text: string }> = {
  disponible:        { label: 'Disponible',        bg: 'bg-emerald-100', text: 'text-emerald-700' },
  asignado:          { label: 'Asignado',          bg: 'bg-blue-100',    text: 'text-blue-700' },
  en_transito:       { label: 'En tránsito',        bg: 'bg-amber-100',   text: 'text-amber-700' },
  descansando:       { label: 'En descanso',        bg: 'bg-neutral-200', text: 'text-neutral-600' },
  fuera_de_servicio: { label: 'Fuera de servicio',  bg: 'bg-red-100',     text: 'text-red-700' },
}

const CardSkeleton = () => (
  <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 animate-pulse space-y-3">
    <div className="flex justify-between">
      <div className="space-y-1.5">
        <div className="h-4 bg-neutral-200 rounded w-40" />
        <div className="h-3 bg-neutral-100 rounded w-24" />
      </div>
      <div className="h-5 bg-neutral-100 rounded-full w-20" />
    </div>
  </div>
)

// ─── Modal: elegir carga y contactar ───────────────────────────
interface ContactModalProps {
  transportista: TransportistaDirectorioItem
  onClose: () => void
}

const ContactModal: React.FC<ContactModalProps> = ({ transportista, onClose }) => {
  const navigate = useNavigate()
  const [cargas, setCargas]       = useState<Carga[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string>('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError]         = useState<string | null>(null)

  useEffect(() => {
    cargaService.getCargas({ limit: 50 })
      .then(({ cargas }) => {
        const disponibles = cargas.filter((c) => !['cancelada', 'completada'].includes(c.estado))
        setCargas(disponibles)
        if (disponibles.length > 0) setSelectedId(disponibles[0]!.id)
      })
      .catch(() => setError('No se pudieron cargar tus cargas.'))
      .finally(() => setIsLoading(false))
  }, [])

  const handleContact = async () => {
    if (!selectedId) return
    setIsSending(true)
    setError(null)
    try {
      const conversacion = await chatService.crearConversacion(selectedId, transportista.user_id)
      navigate(`${ROUTES.DASHBOARD_CHAT}/${conversacion.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al iniciar la conversación.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 space-y-5 border border-neutral-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-neutral-900 font-display">Contactar a {transportista.nombre_completo}</h3>
            <p className="text-xs text-neutral-500 mt-1">Elige sobre qué carga quieres conversar.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && <Alert variant="error" onClose={() => setError(null)}>{error}</Alert>}

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2].map((i) => <div key={i} className="h-11 bg-neutral-100 rounded-xl animate-pulse" />)}
          </div>
        ) : cargas.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-neutral-500">
              No tienes cargas activas para conversar. Publica una carga primero.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {cargas.map((c) => (
              <label
                key={c.id}
                className={[
                  'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors',
                  selectedId === c.id ? 'border-brand-500 bg-brand-50/50' : 'border-neutral-150 hover:bg-neutral-50',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="carga"
                  checked={selectedId === c.id}
                  onChange={() => setSelectedId(c.id)}
                  className="accent-brand-600"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-neutral-800 truncate">{c.origen} → {c.destino}</p>
                  <p className="text-xs text-neutral-400">{c.tipo_mercancia} · {c.estado}</p>
                </div>
              </label>
            ))}
          </div>
        )}

        <Button
          id="btn-contactar-confirmar"
          variant="primary"
          size="md"
          fullWidth
          isLoading={isSending}
          disabled={isSending || cargas.length === 0}
          onClick={handleContact}
        >
          Iniciar conversación
        </Button>
      </div>
    </div>
  )
}

// ─── Página principal ───────────────────────────────────────────
const TransportistasPage: React.FC = () => {
  const [transportistas, setTransportistas] = useState<TransportistaDirectorioItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [contactTarget, setContactTarget] = useState<TransportistaDirectorioItem | null>(null)

  useEffect(() => {
    setIsLoading(true)
    transportistaDirectorioService.getTransportistas()
      .then(setTransportistas)
      .catch((e) => setError(e instanceof Error ? e.message : 'Error al cargar los transportistas'))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      <div>
        <h1 className="text-2xl font-bold text-neutral-900 font-display">Transportistas</h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          {isLoading ? 'Cargando...' : `${transportistas.length} transportistas registrados en la plataforma`}
        </p>
      </div>

      {error && <Alert variant="error" onClose={() => setError(null)}>{error}</Alert>}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : transportistas.length === 0 ? (
        <div className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-12 text-center">
          <span className="text-6xl">🚚</span>
          <h3 className="text-lg font-bold text-neutral-800 mt-4">Aún no hay transportistas registrados</h3>
          <p className="text-sm text-neutral-500 mt-1">
            Cuando se registren transportistas en la plataforma, aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {transportistas.map((t) => {
            const estadoInfo = ESTADO_CONFIG[t.estado]
            return (
              <div key={t.user_id} className="bg-white rounded-2xl border border-neutral-100 shadow-sm p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center text-sm font-bold shrink-0">
                      {t.nombre_completo.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-neutral-800 truncate">{t.nombre_completo}</p>
                      <p className="text-xs text-neutral-400 truncate">{t.ciudad || 'Ciudad no especificada'}</p>
                      {t.calificacion_total > 0 ? (
                        <div className="flex items-center gap-1 mt-0.5">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          <span className="text-xs font-bold text-neutral-700">{t.calificacion_promedio}</span>
                          <span className="text-[10px] text-neutral-400">({t.calificacion_total})</span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-neutral-350 italic">Sin calificaciones aún</span>
                      )}
                    </div>
                  </div>
                  <span className={`shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full ${estadoInfo.bg} ${estadoInfo.text}`}>
                    {estadoInfo.label}
                  </span>
                </div>

                <div className="h-px bg-neutral-50" />

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-neutral-400">Teléfono</p>
                    <p className="text-neutral-700 font-medium mt-0.5">{t.telefono || 'No especificado'}</p>
                  </div>
                  <div>
                    <p className="text-neutral-400">Licencia</p>
                    <p className="text-neutral-700 font-medium mt-0.5">{t.licencia || 'No especificado'}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-neutral-400">Vehículo</p>
                    <p className="text-neutral-700 font-medium mt-0.5">
                      {t.vehiculo_tipo
                        ? `${t.vehiculo_tipo} — ${t.vehiculo_placa} (${t.vehiculo_capacidad_kg} kg)`
                        : 'Sin vehículo registrado'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setContactTarget(t)}
                  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-brand-200 text-brand-600 text-xs font-bold hover:bg-brand-50 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Contactar
                </button>
              </div>
            )
          })}
        </div>
      )}

      {contactTarget && (
        <ContactModal transportista={contactTarget} onClose={() => setContactTarget(null)} />
      )}
    </div>
  )
}

export default TransportistasPage
