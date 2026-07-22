import React from 'react'
import { motion } from 'framer-motion'
import { 
  Store, 
  Map, 
  MapPin, 
  Radio, 
  MessageSquare, 
  Zap, 
  BarChart3, 
  Moon, 
  LockKeyhole 
} from 'lucide-react'

const FEATURES = [
  {
    title: 'Marketplace Inteligente',
    description: 'Catálogo dinámico de cargas activas filtradas por origen, destino, tipo de mercancía y precio.',
    icon: Store,
    badge: 'Core',
  },
  {
    title: 'Mapa Interactivo',
    description: 'Visualización clara de rutas de transporte y puntos logísticos clave a nivel nacional.',
    icon: Map,
    badge: 'Visual',
  },
  {
    title: 'Geolocalización',
    description: 'Motor de recomendación basado en la proximidad entre unidades de transporte y cargas.',
    icon: MapPin,
    badge: 'GPS',
  },
  {
    title: 'Seguimiento GPS',
    description: 'Monitoreo de ubicación en tiempo real durante todo el recorrido del viaje hasta la entrega.',
    icon: Radio,
    badge: 'En Vivo',
  },
  {
    title: 'Chat Privado',
    description: 'Canal de mensajería seguro e integrado entre la empresa y el transportista asignado.',
    icon: MessageSquare,
    badge: 'Directo',
  },
  {
    title: 'Asignación Automática',
    description: 'Gestión ágil de postulaciones y contratación directa con notificaciones automáticas.',
    icon: Zap,
    badge: 'Rápido',
  },
  {
    title: 'Dashboard Ejecutivo',
    description: 'Panel de control con tarjetas KPI, gráficos estadísticos y rankings de rendimiento.',
    icon: BarChart3,
    badge: 'Métricas',
  },
  {
    title: 'Descanso Obligatorio',
    description: 'Período regulatorio automático de 8 horas post-viaje para seguridad del conductor.',
    icon: Moon,
    badge: 'Seguridad',
  },
  {
    title: 'Seguridad con JWT',
    description: 'Autenticación encriptada con tokens de acceso, rotación y revocación en memoria.',
    icon: LockKeyhole,
    badge: 'Seguro',
  },
]

export const FeaturesSection: React.FC = () => {
  return (
    <section className="py-24 bg-white text-neutral-900 border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs uppercase font-mono tracking-widest text-brand-600 font-bold bg-brand-50 border border-brand-200 px-3.5 py-1 rounded-full">
            Plataforma Completa
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900">
            Características Principales
          </h2>
          <p className="text-neutral-600 text-base sm:text-lg">
            Tecnología desarrollada para resolver todos los requerimientos de la logística de transporte.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feat, index) => {
            const Icon = feat.icon
            return (
              <motion.div
                key={feat.title}
                className="group bg-neutral-50 hover:bg-neutral-900 border border-neutral-200/80 hover:border-neutral-800 rounded-3xl p-6 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl"
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-brand-500/10 group-hover:bg-brand-500/20 text-brand-600 group-hover:text-brand-400 flex items-center justify-center transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-md bg-neutral-200/60 group-hover:bg-neutral-800 text-neutral-700 group-hover:text-neutral-300 transition-colors">
                    {feat.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-neutral-900 group-hover:text-white transition-colors mb-2">
                  {feat.title}
                </h3>

                <p className="text-sm text-neutral-600 group-hover:text-neutral-400 leading-relaxed transition-colors">
                  {feat.description}
                </p>
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
