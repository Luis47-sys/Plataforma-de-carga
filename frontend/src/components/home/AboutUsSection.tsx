import React from 'react'
import { motion } from 'framer-motion'
import { Target, TrendingUp, ShieldAlert, Award } from 'lucide-react'

export const AboutUsSection: React.FC = () => {
  return (
    <section className="py-20 bg-white text-neutral-900 border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column Text */}
          <motion.div 
            className="lg:col-span-6 space-y-6"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-brand-50 border border-brand-200 text-brand-700 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
              <Target className="w-3.5 h-3.5" />
              Nuestra Misión
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
              ¿Quiénes somos?
            </h2>

            <p className="text-lg text-neutral-600 leading-relaxed font-normal">
              CargaYa es una plataforma tecnológica diseñada para conectar empresas que necesitan transportar mercancías con transportistas que realizan viajes de retorno.
            </p>

            <p className="text-base text-neutral-500 leading-relaxed">
              Nuestro objetivo es reducir los viajes vacíos, optimizar la logística nacional y generar beneficios sostenibles para ambas partes a través de la digitalización inteligente de la oferta y demanda de fletes.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-600 shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-neutral-900">Optimización de Rutas</h4>
                  <p className="text-xs text-neutral-500 mt-0.5">Aprovechamiento al 100% de la capacidad de transporte nacional.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-600 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-neutral-900">Impacto Sostenible</h4>
                  <p className="text-xs text-neutral-500 mt-0.5">Reducción significativa de la huella de carbono por km vacíos.</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column Illustration Card */}
          <motion.div 
            className="lg:col-span-6"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative rounded-3xl bg-gradient-to-tr from-brand-900 via-neutral-900 to-neutral-950 p-8 text-white shadow-xl overflow-hidden">
              <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-brand-500/20 blur-3xl rounded-full" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                  <span className="text-xs uppercase font-mono text-brand-400 tracking-wider">El Problema de la Logística Tradicional</span>
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-800/60 border border-neutral-700/50">
                    <span className="text-sm text-neutral-300">Viajes tradicionales de retorno vacíos</span>
                    <span className="text-sm font-bold text-red-400">40% Pérdida</span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-brand-500/20 border border-brand-500/40">
                    <span className="text-sm font-medium text-white">Viajes optimizados con CargaYa</span>
                    <span className="text-sm font-bold text-emerald-400">100% Eficiencia</span>
                  </div>
                </div>

                <div className="pt-2 text-xs text-neutral-400 leading-relaxed border-t border-neutral-800">
                  Transformamos una ineficiencia histórica del transporte terrestre en una oportunidad económica rentable tanto para generadores de carga como para transportistas independientes y flotas.
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
