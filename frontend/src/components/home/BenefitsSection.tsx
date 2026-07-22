import React from 'react'
import { motion } from 'framer-motion'
import { Building2, Truck, CheckCircle } from 'lucide-react'

const EMPRESA_BENEFITS = [
  'Reducen costos logísticos significativamente.',
  'Encuentran transportistas cerca rápidamente.',
  'Seguimiento GPS de la carga en tiempo real.',
  'Comunicación directa mediante chat privado.',
  'Mayor eficiencia en la cadena de suministros.',
]

const TRANSPORTISTA_BENEFITS = [
  'Generan ingresos garantizados en viajes de retorno.',
  'Menos kilómetros vacíos recorridos sin carga.',
  'Más oportunidades laborales constantes en todo el país.',
  'Planificación inteligente de rutas de regreso.',
  'Mayor rentabilidad por cada unidad de transporte.',
]

export const BenefitsSection: React.FC = () => {
  return (
    <section className="py-24 bg-neutral-50 text-neutral-900 border-b border-neutral-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs uppercase font-mono tracking-widest text-brand-700 font-bold bg-brand-100 border border-brand-200 px-3.5 py-1 rounded-full">
            Valor Ganar-Ganar
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900">
            Beneficios diseñados para ambos lados
          </h2>
          <p className="text-neutral-600 text-base sm:text-lg">
            Aportamos soluciones directas para empresas generadoras de carga y profesionales del transporte.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Column 1: Empresas */}
          <motion.div
            className="bg-white rounded-3xl p-8 sm:p-10 border border-neutral-200/80 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full pointer-events-none" />

            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-sm">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider font-mono">Para Generadores</span>
                <h3 className="text-2xl font-bold text-neutral-900">EMPRESAS</h3>
              </div>
            </div>

            <ul className="space-y-4">
              {EMPRESA_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-neutral-700 font-medium">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-base">{benefit}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 2: Transportistas */}
          <motion.div
            className="bg-neutral-950 text-white rounded-3xl p-8 sm:p-10 border border-neutral-800 shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-bl-full pointer-events-none" />

            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold shadow-sm border border-brand-500/30">
                <Truck className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold text-brand-400 uppercase tracking-wider font-mono">Para Conductores & Flotas</span>
                <h3 className="text-2xl font-bold text-white">TRANSPORTISTAS</h3>
              </div>
            </div>

            <ul className="space-y-4">
              {TRANSPORTISTA_BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-neutral-200 font-medium">
                  <CheckCircle className="w-5 h-5 text-brand-400 shrink-0 mt-0.5" />
                  <span className="text-base">{benefit}</span>
                </li>
              ))}
            </ul>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
