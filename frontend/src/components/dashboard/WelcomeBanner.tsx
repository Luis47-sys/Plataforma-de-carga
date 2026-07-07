/**
 * CargaYa — WelcomeBanner
 *
 * Banner de bienvenida personalizado por rol.
 * Muestra saludo, descripción motivacional y CTA según el rol del usuario.
 */

import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/common'
import type { UserRole } from '@/types'

interface RoleCopy {
  greeting:    string
  description: string
  cta:         string
  ctaHref:     string
  emoji:       string
  gradient:    string
}

const roleCopy: Record<UserRole, RoleCopy> = {
  empresa: {
    greeting:    'Tu plataforma de logística',
    description: 'Conecta tu mercancía con transportistas en ruta de retorno. Reduce costos y optimiza tu cadena de suministro.',
    cta:         'Publicar primera carga',
    ctaHref:     '#',
    emoji:       '🏭',
    gradient:    'from-blue-600 to-blue-800',
  },
  transportista: {
    greeting:    'Aprovecha tus viajes de retorno',
    description: 'Encuentra cargas compatibles con tu ruta de regreso y convierte los kilómetros vacíos en ingresos.',
    cta:         'Buscar cargas disponibles',
    ctaHref:     '#',
    emoji:       '🚛',
    gradient:    'from-brand-600 to-brand-800',
  },
  admin: {
    greeting:    'Panel de administración',
    description: 'Gestiona usuarios, monitorea la actividad de la plataforma y mantén el ecosistema de CargaYa funcionando.',
    cta:         'Ver estadísticas',
    ctaHref:     '#',
    emoji:       '⚙️',
    gradient:    'from-purple-600 to-purple-800',
  },
}

const WelcomeBanner: React.FC = () => {
  const { displayName, user } = useAuth()
  if (!user) return null

  const copy = roleCopy[user.role]

  // Hour-based greeting
  const hour = new Date().getHours()
  const timeGreeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${copy.gradient} p-6 sm:p-8 text-white shadow-lg`}>
      {/* Background decoration */}
      <div className="absolute top-0 right-0 text-[120px] leading-none opacity-10 select-none pointer-events-none pr-4 -mt-2">
        {copy.emoji}
      </div>
      <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-white/5" />
      <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/5" />

      {/* Content */}
      <div className="relative z-10 max-w-lg">
        <p className="text-white/70 text-sm font-medium">
          {timeGreeting}, <span className="text-white font-semibold">{displayName}</span> 👋
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold font-display mt-1 leading-tight">
          {copy.greeting}
        </h2>
        <p className="text-white/80 text-sm mt-2 leading-relaxed">
          {copy.description}
        </p>

        <div className="mt-5 flex items-center gap-3">
          <Link to={copy.ctaHref} onClick={(e) => e.preventDefault()}>
            <Button
              variant="secondary"
              size="sm"
              className="!bg-white !text-neutral-800 hover:!bg-neutral-100 shadow-md"
            >
              {copy.cta}
            </Button>
          </Link>
          <span className="text-white/50 text-xs">Disponible próximamente</span>
        </div>
      </div>
    </div>
  )
}

export default WelcomeBanner
