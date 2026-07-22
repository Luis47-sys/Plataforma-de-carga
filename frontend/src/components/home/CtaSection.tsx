import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Building2, Truck, ArrowRight } from 'lucide-react'
import { ROUTES } from '@/utils/constants'

export const CtaSection: React.FC = () => {
  return (
    <section className="py-24 bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950 text-white relative overflow-hidden">
      
      {/* Background radial glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-brand-500/15 blur-[160px] rounded-full pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <span className="text-xs uppercase font-mono tracking-widest text-brand-400 font-bold bg-brand-500/10 border border-brand-500/20 px-4 py-1.5 rounded-full inline-block">
            Únete a la Red CargaYa
          </span>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
            ¿Listo para optimizar tus viajes?
          </h2>

          <p className="text-neutral-300 text-base sm:text-xl max-w-2xl mx-auto leading-relaxed">
            Comienza hoy mismo a reducir costos de fletes o monetizar kilómetros vacíos con nuestra plataforma inteligente.
          </p>
        </motion.div>

        {/* Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Link
            to={ROUTES.REGISTER}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-brand-500 hover:bg-brand-400 text-neutral-950 font-bold px-8 py-4.5 rounded-2xl shadow-xl shadow-brand-500/25 hover:shadow-brand-400/40 transition-all transform hover:-translate-y-1 text-base"
          >
            <Building2 className="w-5 h-5 shrink-0" />
            <span>Registrarme como Empresa</span>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </Link>

          <Link
            to={ROUTES.REGISTER}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-neutral-800/90 hover:bg-neutral-700/90 border border-neutral-700 text-white font-bold px-8 py-4.5 rounded-2xl backdrop-blur-sm transition-all transform hover:-translate-y-1 text-base"
          >
            <Truck className="w-5 h-5 text-brand-400 shrink-0" />
            <span>Registrarme como Transportista</span>
          </Link>
        </motion.div>

      </div>
    </section>
  )
}
