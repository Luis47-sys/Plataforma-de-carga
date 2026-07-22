import React from 'react'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { Truck, Share2, Globe, MessageCircle, Mail, Phone, MapPin } from 'lucide-react'

export const FooterSection: React.FC = () => {
  return (
    <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Col 1 & 2: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link to={ROUTES.HOME} className="flex items-center gap-2.5 font-bold text-2xl text-white">
              <span className="p-2 rounded-xl bg-brand-500 text-neutral-950">
                <Truck className="w-6 h-6" />
              </span>
              <span className="font-display">CargaYa</span>
            </Link>

            <p className="text-neutral-400 max-w-sm leading-relaxed text-sm">
              Plataforma líder en logística de retorno en el Perú. Conectamos fletes de empresas con transportistas en rutas de regreso para optimizar costos y maximizar ingresos.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a href="#" aria-label="Sitio web" className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-brand-400 hover:border-brand-500/40 transition-colors">
                <Globe className="w-4 h-4" />
              </a>
              <a href="#" aria-label="Compartir" className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-brand-400 hover:border-brand-500/40 transition-colors">
                <Share2 className="w-4 h-4" />
              </a>
              <a href="#" aria-label="Contacto directo" className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-brand-400 hover:border-brand-500/40 transition-colors">
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 3: Enlaces de Navegación */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-base tracking-wide">Navegación</h4>
            <ul className="space-y-2.5">
              <li>
                <Link to={ROUTES.HOME} className="hover:text-brand-400 transition-colors">
                  Inicio
                </Link>
              </li>
              <li>
                <Link to={ROUTES.DASHBOARD_MARKETPLACE} className="hover:text-brand-400 transition-colors">
                  Marketplace
                </Link>
              </li>
              <li>
                <a href="#como-funciona" className="hover:text-brand-400 transition-colors">
                  Cómo funciona
                </a>
              </li>
              <li>
                <Link to={ROUTES.REGISTER} className="hover:text-brand-400 transition-colors">
                  Registro de usuarios
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legales */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-base tracking-wide">Legales</h4>
            <ul className="space-y-2.5">
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">
                  Política de privacidad
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">
                  Términos y condiciones
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-brand-400 transition-colors">
                  Seguridad y Cookies
                </a>
              </li>
            </ul>
          </div>

          {/* Col 5: Contacto */}
          <div className="space-y-4">
            <h4 className="text-white font-bold text-base tracking-wide">Contacto</h4>
            <ul className="space-y-3 text-neutral-400">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Lima, Perú</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span>contacto@cargaya.pe</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                <span>+51 999 888 777</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <p>© {new Date().getFullYear()} CargaYa. Todos los derechos reservados.</p>
          <div className="flex items-center gap-6">
            <span>Perú Logística 4.0</span>
            <span>·</span>
            <span>Plataforma Oficial MVP</span>
          </div>
        </div>

      </div>
    </footer>
  )
}
