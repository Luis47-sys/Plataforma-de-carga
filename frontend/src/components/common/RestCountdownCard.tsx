import React, { useEffect, useState } from 'react'
import type { DescansoInfo } from '@/types'

interface RestCountdownCardProps {
  descansoInfo: DescansoInfo
  onExpired?:   () => void
}

export const RestCountdownCard: React.FC<RestCountdownCardProps> = ({
  descansoInfo,
  onExpired,
}) => {
  const [timeLeftMs, setTimeLeftMs] = useState<number>(() => {
    if (!descansoInfo.descanso_fin_at) return 0
    return Math.max(0, new Date(descansoInfo.descanso_fin_at).getTime() - Date.now())
  })

  useEffect(() => {
    if (!descansoInfo.descanso_fin_at) return

    const timer = setInterval(() => {
      const remaining = new Date(descansoInfo.descanso_fin_at!).getTime() - Date.now()
      if (remaining <= 0) {
        setTimeLeftMs(0)
        clearInterval(timer)
        if (onExpired) onExpired()
      } else {
        setTimeLeftMs(remaining)
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [descansoInfo.descanso_fin_at]) // eslint-disable-line

  if (!descansoInfo.is_descansando || timeLeftMs <= 0) return null

  const totalSecs = Math.floor(timeLeftMs / 1000)
  const hours     = Math.floor(totalSecs / 3600)
  const minutes   = Math.floor((totalSecs % 3600) / 60)
  const seconds   = totalSecs % 60

  const hhFormatted = String(hours).padStart(2, '0')
  const mmFormatted = String(minutes).padStart(2, '0')
  const ssFormatted = String(seconds).padStart(2, '0')

  const horaDisponibleStr = descansoInfo.descanso_fin_at
    ? new Date(descansoInfo.descanso_fin_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
    : ''

  return (
    <div className="bg-amber-50/90 border border-amber-300 rounded-3xl p-5 shadow-sm space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-neutral-950 font-black flex items-center justify-center text-xl shadow-md shrink-0">
            🛌
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-amber-950 font-display">
                Período de Descanso Obligatorio
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-mono">
                8 Horas Normativas
              </span>
            </div>
            <p className="text-xs text-amber-800 font-medium mt-0.5">
              Disponible nuevamente a las <strong>{horaDisponibleStr} h</strong>. Durante este período no puedes postular a cargas ni recibir viajes.
            </p>
          </div>
        </div>

        {/* Countdown Box */}
        <div className="bg-amber-900 text-amber-100 px-4 py-2.5 rounded-2xl text-center shadow-inner shrink-0 space-y-0.5">
          <p className="text-[9px] uppercase font-bold text-amber-300 tracking-wider">
            Disponible nuevamente en:
          </p>
          <p className="text-lg font-black font-mono tracking-tight text-white">
            {hhFormatted} h {mmFormatted} min <span className="text-xs font-normal text-amber-300">{ssFormatted}s</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default RestCountdownCard
