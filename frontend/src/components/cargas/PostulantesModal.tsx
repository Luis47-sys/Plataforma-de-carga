import React, { useEffect, useState } from 'react'
import { usePostulacionStore } from '@/store/postulacionStore'
import { Alert } from '@/components/common'
import type { Carga, PostulacionConTransportista } from '@/types'

interface PostulantesModalProps {
  carga:       Carga
  onClose:     () => void
  onAccepted:  () => void // Callback to refresh cargas list on success
}

const SkItem = () => (
  <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-2xl animate-pulse">
    <div className="space-y-2 flex-1">
      <div className="h-4 bg-neutral-200 rounded w-1/3" />
      <div className="h-3 bg-neutral-100 rounded w-1/2" />
    </div>
    <div className="h-9 bg-neutral-200 rounded-xl w-24" />
  </div>
)

const PostulantesModal: React.FC<PostulantesModalProps> = ({ carga, onClose, onAccepted }) => {
  const { postulacionesPorCarga, isLoading, error, fetchPostulacionesPorCarga, aceptarPostulacion, clearError } = usePostulacionStore()
  const [isAccepting, setIsAccepting] = useState<string | null>(null) // holds postulacion.id being accepted
  const [localError, setLocalError]   = useState<string | null>(null)

  const list = postulacionesPorCarga[carga.id] ?? []

  useEffect(() => {
    void fetchPostulacionesPorCarga(carga.id)
  }, [carga.id]) // eslint-disable-line

  const handleAccept = async (postulacionId: string) => {
    setIsAccepting(postulacionId)
    setLocalError(null)
    try {
      await aceptarPostulacion(postulacionId, carga.id)
      onAccepted()
      onClose()
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : 'Error al asignar el transportista')
    } finally {
      setIsAccepting(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl shadow-2xl w-full max-w-xl p-6 sm:p-8 space-y-6 border border-neutral-100 max-h-[85vh] flex flex-col justify-between"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4 shrink-0">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full uppercase">
              Asignación de Transportista
            </span>
            <h3 className="text-xl font-extrabold text-neutral-900 mt-1">Postulantes para esta Carga</h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {carga.origen} → {carga.destino} · {carga.tipo_mercancia}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Errors */}
        {(error || localError) && (
          <div className="shrink-0">
            <Alert variant="error" onClose={() => { clearError(); setLocalError(null) }}>
              {error ?? localError}
            </Alert>
          </div>
        )}

        {/* Content list */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-[200px]">
          {isLoading && list.length === 0 ? (
            <div className="space-y-3">
              {[1, 2].map(i => <SkItem key={i} />)}
            </div>
          ) : list.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <span className="text-5xl block">🚛</span>
              <h4 className="text-base font-bold text-neutral-700">Ningún transportista postulado</h4>
              <p className="text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
                Esta carga está activa en el marketplace. Las postulaciones de los transportistas aparecerán aquí en tiempo real.
              </p>
            </div>
          ) : (
            list.map((post: PostulacionConTransportista) => {
              const isCandidateResting = Boolean(post.is_descansando || post.transportista_estado === 'descansando')

              return (
                <div 
                  key={post.id} 
                  className={[
                    'flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border transition-all duration-200 gap-4',
                    isCandidateResting
                      ? 'bg-amber-50/40 border-amber-200/80'
                      : 'bg-neutral-50/30 border-neutral-100 hover:border-neutral-200 hover:shadow-sm'
                  ].join(' ')}
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-neutral-800 text-sm">{post.nombre_completo}</span>
                      <span className="text-[10px] text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full font-bold">
                        Lic. {post.licencia || '—'}
                      </span>
                      {isCandidateResting && (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span>🛌</span> En Descanso Obligatorio
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-neutral-500">
                      <p>🪪 DNI: <span className="font-semibold text-neutral-700">{post.dni}</span></p>
                      <p>📞 Tel: <span className="font-semibold text-neutral-700">{post.telefono || '—'}</span></p>
                      <p className="col-span-2">✉️ Email: <span className="font-semibold text-neutral-700">{post.email}</span></p>
                    </div>
                    {isCandidateResting && (
                      <p className="text-[10px] text-amber-800 font-medium pt-1">
                        ⚠️ Este transportista finalizó un viaje y está cumpliendo sus 8h de descanso obligatorio.
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 flex sm:justify-end">
                    {isCandidateResting ? (
                      <button
                        type="button"
                        disabled
                        className="w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs font-bold text-amber-900 bg-amber-200/80 border border-amber-300 cursor-not-allowed"
                      >
                        En Descanso
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAccept(post.id)}
                        disabled={isAccepting !== null}
                        className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 transition-colors disabled:opacity-50"
                      >
                        {isAccepting === post.id && (
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        )}
                        Seleccionar
                      </button>
                    )}
                  </div>
                </div>
              )
            })

          )}
        </div>

        {/* Footer info */}
        <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-100 shrink-0">
          <p className="text-[10px] text-neutral-500 leading-relaxed text-center">
            💡 Al seleccionar un transportista, la carga se marcará como <strong>Asignada</strong> y no se mostrará a otros transportistas en el marketplace.
          </p>
        </div>
      </div>
    </div>
  )
}

export default PostulantesModal
