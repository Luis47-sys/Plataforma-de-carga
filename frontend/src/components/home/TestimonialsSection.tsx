import React from 'react'
import { motion } from 'framer-motion'
import { Star, Quote } from 'lucide-react'

const TESTIMONIALS = [
  {
    roleType: 'Empresa Generadora',
    quote: 'CargaYa redujo nuestros costos fijos de envío en más de un 30% conectándonos con camiones vacíos que volvían de Arequipa a Lima.',
    name: 'Carlos Mendoza',
    title: 'Gerente de Logística — Distribuidora Andina',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    stars: 5,
  },
  {
    roleType: 'Transportista Independiente',
    quote: 'Antes regresaba desde Trujillo sin carga y perdiendo dinero en combustible. Ahora siempre consigo fletes de retorno asegurados.',
    name: 'Roberto Quispe',
    title: 'Transportista Interprovincial — Chimbote',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    stars: 5,
  },
  {
    roleType: 'Operador Logístico',
    quote: 'El seguimiento GPS en vivo y la asignación transparente facilitan toda la coordinación diaria con nuestros clientes corporativos.',
    name: 'Mariela Alarcón',
    title: 'Supervisora de Operaciones — Transportes del Sur',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    stars: 5,
  },
]

export const TestimonialsSection: React.FC = () => {
  return (
    <section className="py-24 bg-white text-neutral-900 border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-xs uppercase font-mono tracking-widest text-brand-600 font-bold bg-brand-50 border border-brand-200 px-3.5 py-1 rounded-full">
            Casos de Éxito
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900">
            Lo que dicen nuestros usuarios
          </h2>
          <p className="text-neutral-600 text-base sm:text-lg">
            Experiencias reales de empresas y transportistas operando diariamente en CargaYa.
          </p>
        </div>

        {/* Testimonials Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((item, index) => (
            <motion.div
              key={item.name}
              className="bg-neutral-50 border border-neutral-200/80 rounded-3xl p-8 flex flex-col justify-between hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 relative"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
            >
              <Quote className="w-10 h-10 text-brand-500/20 absolute top-6 right-6" />

              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-4">
                  {[...Array(item.stars)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                  ))}
                </div>

                <span className="text-xs font-mono font-bold text-brand-700 uppercase tracking-wider bg-brand-100/60 px-2.5 py-1 rounded-md mb-3 inline-block">
                  {item.roleType}
                </span>

                <p className="text-neutral-700 text-sm sm:text-base leading-relaxed italic mb-6">
                  "{item.quote}"
                </p>
              </div>

              <div className="flex items-center gap-4 pt-4 border-t border-neutral-200/60">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-brand-500/40"
                />
                <div>
                  <h4 className="font-bold text-sm text-neutral-900 leading-snug">
                    {item.name}
                  </h4>
                  <p className="text-xs text-neutral-500 leading-snug">
                    {item.title}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
