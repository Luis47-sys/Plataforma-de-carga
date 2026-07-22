import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/common'
import { ROUTES } from '@/utils/constants'
import type { UserRole } from '@/types'
import { ArrowRight, Sparkles } from 'lucide-react'

interface RoleCopy {
  greeting:    string
  description: string
  cta:         string
  ctaHref:     string
  emoji:       string
  gradient:    string
  accentText:  string
}

const roleCopy: Record<UserRole, RoleCopy> = {
  empresa: {
    greeting:    'Simplifica tu logística de transporte',
    description: 'Conecta tu mercancía con transportistas calificados en su ruta de retorno. Ahorra costos y automatiza tus envíos hoy.',
    cta:         'Publicar una Carga',
    ctaHref:     ROUTES.DASHBOARD_CARGAS_NUEVA,
    emoji:       '🏭',
    gradient:    'from-neutral-900 via-neutral-900 to-brand-950/40 border-neutral-800',
    accentText:  'text-brand-400',
  },
  transportista: {
    greeting:    'Monetiza tus viajes de retorno',
    description: 'Encuentra ofertas de fletes de regreso hacia tu destino y elimina los kilómetros vacíos aumentando tus ingresos por ruta.',
    cta:         'Buscar Cargas Disponibles',
    ctaHref:     ROUTES.DASHBOARD_MARKETPLACE,
    emoji:       '🚛',
    gradient:    'from-neutral-900 via-neutral-900 to-emerald-950/40 border-neutral-800',
    accentText:  'text-emerald-400',
  },
  admin: {
    greeting:    'Centro de Control Administrativo',
    description: 'Gestiona la actividad de la plataforma, consulta estadísticas analíticas y modera a los usuarios registrados.',
    cta:         'Ver Estadísticas Ejecutivas',
    ctaHref:     ROUTES.DASHBOARD_EJECUTIVO,
    emoji:       '⚙️',
    gradient:    'from-neutral-900 via-neutral-900 to-purple-950/40 border-neutral-800',
    accentText:  'text-purple-400',
  },
}

const WelcomeBanner: React.FC = () => {
  const { displayName, user } = useAuth()
  if (!user) return null

  const copy = roleCopy[user.role]
  const hour = new Date().getHours()
  const timeGreeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className={`relative overflow-hidden rounded-3xl border bg-gradient-to-r ${copy.gradient} p-6 sm:p-8 text-white shadow-xl`}>
      {/* Glow effect */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Decorative emoji watermarked background */}
      <div className="absolute top-0 right-0 text-[100px] sm:text-[140px] leading-none opacity-[0.06] select-none pointer-events-none pr-8 pt-2">
        {copy.emoji}
      </div>

      <div className="relative z-10 max-w-xl space-y-4">
        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md">
          <Sparkles className={`w-3.5 h-3.5 ${copy.accentText}`} />
          <span className="text-neutral-300">
            {timeGreeting}, <span className="text-white font-bold">{displayName}</span>
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold font-display leading-tight tracking-tight text-white">
          {copy.greeting}
        </h2>
        
        <p className="text-neutral-400 text-sm sm:text-base leading-relaxed">
          {copy.description}
        </p>

        <div className="pt-2 flex items-center gap-4">
          <Link to={copy.ctaHref}>
            <Button
              variant="primary"
              size="md"
              className="shadow-lg shadow-brand-500/10 font-bold"
              rightIcon={<ArrowRight className="w-4.5 h-4.5" />}
            >
              {copy.cta}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default WelcomeBanner
