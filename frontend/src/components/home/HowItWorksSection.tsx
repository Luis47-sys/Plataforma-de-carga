import React from 'react'
import { motion } from 'framer-motion'
import { FilePlus2, Eye, CheckCircle2, Navigation } from 'lucide-react'

const STEPS = [
  {
    step: 'Paso 1',
    title: 'La empresa publica una carga',
    description: 'Ingresa los detalles logísticos, origen, destino, tipo de mercancía y el precio ofrecido en la plataforma.',
    icon: FilePlus2,
    badgeColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },
  {
    step: 'Paso 2',
    title: 'Los transportistas cercanos visualizan la carga',
    description: 'El marketplace inteligente sugiere y notifica la carga a los transportistas en ruta de retorno.',
    icon: Eye,
    badgeColor: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },
  {
    step: 'Paso 3',
    title: 'La empresa selecciona el mejor transportista',
    description: 'La empresa evalúa las postulaciones recibidas y asigna la carga al transportista ideal con un clic.',
    icon: CheckCircle2,
    badgeColor: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
  },
  {
    step: 'Paso 4',
    title: 'Se realiza el seguimiento del viaje hasta la entrega',
    description: 'Monitoreo GPS en tiempo real, chat directo de comunicación y confirmación digital al completar la ruta.',
    icon: Navigation,
    badgeColor: 'bg-brand-500/10 text-brand-600 border-brand-500/20',
  },
]

export const HowItWorksSection: React.FC = () => {
  return (
    <section className="py-24 bg-neutral-900 text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-brand-400 font-bold bg-brand-500/10 border border-brand-500/20 px-3.5 py-1 rounded-full">
            Flujo Operativo Simple
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            ¿Cómo funciona?
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg leading-relaxed">
            Conectamos generadores de carga y transportistas en cuatro sencillos pasos automatizados.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          
          {/* Connector Line (Desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-brand-500/0 via-brand-500/40 to-brand-500/0 -translate-y-8 z-0" />

          {STEPS.map((item, index) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.step}
                className="relative z-10 bg-neutral-950/80 border border-neutral-800 rounded-3xl p-6 flex flex-col justify-between hover:border-brand-500/50 transition-all duration-300 transform hover:-translate-y-1 shadow-lg"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${item.badgeColor}`}>
                      {item.step}
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-brand-400 shadow-inner">
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3 leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-sm text-neutral-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-900 flex items-center text-xs font-semibold text-brand-400">
                  <span>Paso automatizado</span>
                </div>
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
