import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, HelpCircle } from 'lucide-react'

const FAQS = [
  {
    question: '¿Cómo publico una carga?',
    answer: 'Si te registras como Empresa, puedes acceder a tu panel de control y pulsar el botón "Publicar Carga". Ingresas el origen, destino, peso en kg, tipo de mercancía y la tarifa ofrecida en soles. Al confirmar, tu publicación estará disponible de inmediato en el Marketplace.',
  },
  {
    question: '¿Cómo me postulo?',
    answer: 'Como Transportista autenticado con perfil activo, navegas al Marketplace de cargas. Seleccionas la publicación que coincida con tu ruta de retorno y pulsas "Postularme". La empresa recibirá tu propuesta de forma instantánea.',
  },
  {
    question: '¿Cómo funciona el seguimiento?',
    answer: 'Una vez asignada la carga y que el viaje pasa a estado "En Tránsito", el sistema actualiza automáticamente la ubicación GPS del vehículo en el mapa interactivo. Tanto la empresa como el transportista pueden ver la posición en tiempo real.',
  },
  {
    question: '¿Qué sucede cuando finaliza un viaje?',
    answer: 'Al marcar la carga como "Completada", el sistema liquida los indicadores en el Dashboard Ejecutivo e inicia automáticamente un período de descanso obligatorio de 8 horas para el transportista, garantizando la seguridad en la conducción.',
  },
  {
    question: '¿Cómo se realiza la asignación?',
    answer: 'La empresa recibe todas las postulaciones de transportistas interesados para una carga específica. Puede revisar las valoraciones, licencias y datos del vehículo para seleccionar y aceptar la mejor opción con un solo clic.',
  },
]

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  return (
    <section className="py-24 bg-neutral-900 text-white border-b border-neutral-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/20 text-brand-400 px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
            <HelpCircle className="w-4 h-4" />
            Centro de Ayuda
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Preguntas Frecuentes
          </h2>
          <p className="text-neutral-400 text-base sm:text-lg">
            Respuestas claras a las dudas habituales sobre el funcionamiento de CargaYa.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index
            return (
              <motion.div
                key={faq.question}
                className="bg-neutral-950 border border-neutral-800 rounded-2xl overflow-hidden transition-colors"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <button
                  onClick={() => toggle(index)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none hover:bg-neutral-900/60 transition-colors"
                >
                  <span className="text-lg font-bold text-white pr-4">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-brand-400 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    >
                      <div className="px-6 pb-6 pt-1 text-sm sm:text-base text-neutral-400 leading-relaxed border-t border-neutral-900">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
