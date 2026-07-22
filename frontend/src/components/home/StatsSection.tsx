import React from 'react'
import { motion } from 'framer-motion'
import { Users, Building, Route, CheckCircle2 } from 'lucide-react'

const STATS = [
  {
    value: '+500',
    label: 'Transportistas',
    description: 'Conductores y flotas activas',
    icon: Users,
    color: 'text-brand-400',
  },
  {
    value: '+200',
    label: 'Empresas',
    description: 'Generadores de carga registrados',
    icon: Building,
    color: 'text-emerald-400',
  },
  {
    value: '+1500',
    label: 'Viajes realizados',
    description: 'Rutas completadas con éxito',
    icon: Route,
    color: 'text-teal-400',
  },
  {
    value: '95%',
    label: 'Entregas exitosas',
    description: 'Nivel de satisfacción y puntualidad',
    icon: CheckCircle2,
    color: 'text-cyan-400',
  },
]

export const StatsSection: React.FC = () => {
  return (
    <section className="py-20 bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white relative overflow-hidden">
      
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-brand-500/10 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs uppercase font-mono tracking-widest text-brand-400 font-bold bg-brand-500/10 border border-brand-500/20 px-3.5 py-1 rounded-full">
            Impacto Real
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Métricas que respaldan nuestra plataforma
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((stat, index) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.label}
                className="bg-neutral-900/80 border border-neutral-800 rounded-3xl p-6 text-center flex flex-col items-center justify-center hover:border-brand-500/40 transition-all duration-300 transform hover:-translate-y-1 shadow-lg"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.12 }}
              >
                <div className="w-12 h-12 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-center mb-4 text-brand-400">
                  <Icon className="w-6 h-6" />
                </div>

                <div className={`text-4xl sm:text-5xl font-black tracking-tight ${stat.color} mb-2`}>
                  {stat.value}
                </div>

                <div className="text-lg font-bold text-white mb-1">
                  {stat.label}
                </div>

                <div className="text-xs text-neutral-400">
                  {stat.description}
                </div>
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
