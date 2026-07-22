import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, Navigation, MessageSquareText, Cpu, ArrowRight, CheckCircle2 } from 'lucide-react'
import { ROUTES } from '@/utils/constants'

export const HeroSection: React.FC = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950 text-white pt-12 pb-20 lg:pt-20 lg:pb-32">
      {/* Glow background effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-500/15 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Text Column */}
          <motion.div 
            className="lg:col-span-7 flex flex-col text-left space-y-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 self-start bg-brand-500/10 border border-brand-500/30 rounded-full px-4 py-1.5 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
              <span className="text-brand-300 text-xs sm:text-sm font-medium tracking-wide">
                Logística de retorno inteligente en el Perú
              </span>
            </div>

            {/* Main Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-white">
              Elimina los viajes vacíos y <span className="bg-gradient-to-r from-brand-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent">maximiza cada ruta</span> de transporte.
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-neutral-300 max-w-2xl font-normal leading-relaxed">
              CargaYa conecta empresas con transportistas que ya regresan por una misma ruta, reduciendo costos logísticos y aumentando los ingresos del transportista.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Link
                to={ROUTES.REGISTER}
                className="inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-400 text-neutral-950 font-bold px-7 py-4 rounded-xl shadow-lg shadow-brand-500/25 hover:shadow-brand-400/40 transition-all transform hover:-translate-y-0.5"
              >
                <span>Publicar una carga</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to={ROUTES.DASHBOARD_MARKETPLACE}
                className="inline-flex items-center justify-center gap-2 bg-neutral-800/80 hover:bg-neutral-700/80 border border-neutral-700 text-white font-semibold px-7 py-4 rounded-xl backdrop-blur-sm transition-all transform hover:-translate-y-0.5"
              >
                <span>Buscar cargas disponibles</span>
              </Link>

            </div>

            {/* Trust Indicators */}
            <div className="pt-6 border-t border-neutral-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-300">
                <ShieldCheck className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Plataforma segura</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-300">
                <Navigation className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Seguimiento GPS</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-300">
                <MessageSquareText className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Chat en tiempo real</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-neutral-300">
                <Cpu className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Asignación inteligente</span>
              </div>
            </div>
          </motion.div>

          {/* Right Hero Graphics Column */}
          <motion.div 
            className="lg:col-span-5 relative"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="relative mx-auto max-w-lg lg:max-w-none bg-gradient-to-br from-neutral-900 via-neutral-850 to-neutral-900 border border-neutral-800 rounded-3xl p-4 sm:p-6 shadow-2xl shadow-emerald-950/40">
              
              {/* Map Illustration Header */}
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-xs text-neutral-400 font-mono ml-2">Ruta Activa: Lima → Arequipa</span>
                </div>
                <span className="text-xs font-semibold text-brand-400 bg-brand-500/10 px-2.5 py-1 rounded-full border border-brand-500/20">
                  GPS En Vivo
                </span>
              </div>

              {/* Truck Map Graphics SVG */}
              <div className="relative w-full h-64 sm:h-72 bg-neutral-950 rounded-2xl overflow-hidden border border-neutral-800 flex items-center justify-center">
                
                {/* Grid Overlay */}
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />

                {/* Simulated Map Route Lines */}
                <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 280">
                  {/* Outer routes */}
                  <path d="M 50 200 Q 150 100 350 80" fill="none" stroke="#334155" strokeWidth="3" strokeDasharray="6 6" />
                  <path d="M 50 200 Q 180 240 350 80" fill="none" stroke="#065f46" strokeWidth="3" />
                  
                  {/* Glowing active route */}
                  <motion.path 
                    d="M 50 200 Q 180 240 350 80" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 2.5, repeat: Infinity, repeatType: 'loop', ease: 'easeInOut' }}
                  />

                  {/* Origin pin */}
                  <g transform="translate(50, 200)">
                    <circle r="12" fill="#10b981" fillOpacity="0.2" className="animate-ping" />
                    <circle r="6" fill="#10b981" />
                    <text x="-15" y="22" fill="#94a3b8" fontSize="11" fontWeight="bold">Lima (Origen)</text>
                  </g>

                  {/* Destination pin */}
                  <g transform="translate(350, 80)">
                    <circle r="12" fill="#38bdf8" fillOpacity="0.2" className="animate-ping" />
                    <circle r="6" fill="#38bdf8" />
                    <text x="-25" y="-12" fill="#94a3b8" fontSize="11" fontWeight="bold">Arequipa (Destino)</text>
                  </g>

                  {/* Truck position icon moving */}
                  <g transform="translate(200, 165)">
                    <rect x="-18" y="-12" width="36" height="24" rx="4" fill="#047857" stroke="#34d399" strokeWidth="2" />
                    <text x="-12" y="4" fill="#ffffff" fontSize="12">🚛</text>
                  </g>
                </svg>

                {/* Floating Live Card */}
                <div className="absolute bottom-3 left-3 right-3 bg-neutral-900/90 backdrop-blur-md border border-neutral-800 rounded-xl p-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                      S/.
                    </div>
                    <div>
                      <p className="text-white font-semibold">Carga Preferencial Asignada</p>
                      <p className="text-neutral-400">Ahorro estimado: 35% en retorno</p>
                    </div>
                  </div>
                  <span className="text-emerald-400 font-bold text-sm">S/ 3,500</span>
                </div>
              </div>

              {/* Mini Features Footer inside hero card */}
              <div className="mt-4 flex items-center justify-between text-xs text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  +1,500 viajes conectando el Perú
                </span>
                <span className="text-emerald-400 font-medium">100% Verificados</span>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
