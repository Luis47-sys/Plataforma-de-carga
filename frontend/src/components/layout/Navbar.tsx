import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { useAuth } from '@/hooks/useAuth'
import { 
  Truck, 
  LogOut, 
  User, 
  ChevronDown, 
  UserCircle2, 
  Globe, 
  HelpCircle, 
  Phone, 
  Menu, 
  X, 
  LogIn, 
  UserPlus, 
  Building2, 
  Navigation,
  CheckCircle,
  FileText
} from 'lucide-react'

const ROLE_DASHBOARD: Record<string, string> = {
  empresa:       ROUTES.DASHBOARD_EMPRESA,
  transportista: ROUTES.DASHBOARD_TRANSPORTISTA,
  admin:         ROUTES.DASHBOARD_ADMIN,
}

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  empresa:       { label: 'Empresa',       color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' },
  transportista: { label: 'Transportista', color: 'bg-teal-500/10 text-teal-600 border-teal-500/20' },
  admin:         { label: 'Admin',         color: 'bg-neutral-100 text-neutral-800 border-neutral-300/40' },
}

const Navbar: React.FC = () => {
  const { isAuthenticated, displayName, user, logout, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Submenu dropdown states
  const [activeDropdown, setActiveDropdown] = useState<'empresas' | 'transportistas' | 'lang' | null>(null)

  // Listen for scroll to apply shrink / glass effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close drawer/dropdowns on path change
  useEffect(() => {
    setMobileDrawerOpen(false)
    setActiveDropdown(null)
  }, [location.pathname])

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate(ROUTES.HOME)
  }

  const roleInfo = user ? ROLE_LABELS[user.role] : null

  // Check active state for links
  const isActiveLink = (hash: string) => {
    return location.hash === hash
  }

  return (
    <div className="w-full flex flex-col z-50 relative">
      {/* 1. Top Alert / Info Bar */}
      <div className="bg-neutral-950 text-neutral-400 text-[10px] sm:text-xs font-semibold py-2 px-4 sm:px-6 lg:px-8 border-b border-neutral-900 flex justify-between items-center transition-all duration-300">
        <div className="flex items-center gap-2 truncate">
          <Truck className="w-3.5 h-3.5 text-brand-400 shrink-0" />
          <span className="truncate">Conectamos empresas con transportistas para eliminar viajes vacíos y reducir costos.</span>
        </div>
        <div className="flex items-center gap-4 shrink-0 font-bold">
          <a href="#faq" className="hover:text-white transition-colors flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-neutral-500" />
            <span className="hidden sm:inline">Centro de ayuda</span>
          </a>
          <a href="https://wa.me/51986323857" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-neutral-500" />
            <span className="hidden sm:inline">Contacto</span>
          </a>
        </div>
      </div>

      {/* 2. Main Header / Navigation */}
      <header
        className={[
          'sticky top-0 z-50 w-full transition-all duration-300 border-b',
          scrolled 
            ? 'bg-white/80 backdrop-blur-md border-neutral-200/50 shadow-md py-3' 
            : 'bg-white border-neutral-100 py-4.5',
        ].join(' ')}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          {/* Logo Container */}
          <Link
            to={isAuthenticated && user ? (ROLE_DASHBOARD[user.role] ?? ROUTES.HOME) : ROUTES.HOME}
            className="flex items-center gap-3 font-extrabold text-xl text-neutral-900 hover:text-brand-600 transition-colors group shrink-0"
          >
            <span className="p-2.5 rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-emerald-600 text-white shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
              <Truck className="w-5.5 h-5.5" />
            </span>
            <span className="font-display tracking-tight text-xl sm:text-2xl font-black">CargaYa</span>
          </Link>

          {/* Center navigation menu (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            
            <Link 
              to="/" 
              className={`px-3 py-2 text-xs uppercase font-extrabold tracking-wider transition-colors relative ${
                location.pathname === '/' && !location.hash ? 'text-brand-600' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Inicio
              {location.pathname === '/' && !location.hash && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-brand-500 rounded-full" />
              )}
            </Link>

            <a 
              href="#como-funciona" 
              className={`px-3 py-2 text-xs uppercase font-extrabold tracking-wider transition-colors relative ${
                isActiveLink('#como-funciona') ? 'text-brand-600' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Cómo funciona
              {isActiveLink('#como-funciona') && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-brand-500 rounded-full" />
              )}
            </a>

            {/* Para Empresas Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('empresas')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button 
                className={`px-3 py-2 text-xs uppercase font-extrabold tracking-wider transition-colors flex items-center gap-1 cursor-pointer ${
                  isActiveLink('#beneficios') ? 'text-brand-600' : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <span>Para Empresas</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'empresas' ? 'rotate-180' : ''}`} />
              </button>

              {activeDropdown === 'empresas' && (
                <div className="absolute top-full left-0 w-64 bg-white border border-neutral-100 shadow-xl rounded-2xl py-3 mt-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                  <Link to={ROUTES.LOGIN} className="flex items-start gap-2.5 px-4 py-2.5 hover:bg-neutral-50 transition-colors">
                    <Building2 className="w-4.5 h-4.5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-800">Publicar Carga</p>
                      <p className="text-[10px] text-neutral-450 mt-0.5">Anuncia envíos y fletes activos</p>
                    </div>
                  </Link>
                  <Link to={ROUTES.LOGIN} className="flex items-start gap-2.5 px-4 py-2.5 hover:bg-neutral-50 transition-colors">
                    <Navigation className="w-4.5 h-4.5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-800">Monitoreo GPS en Vivo</p>
                      <p className="text-[10px] text-neutral-450 mt-0.5">Tracking en mapa en tiempo real</p>
                    </div>
                  </Link>
                  <a href="#beneficios" className="flex items-start gap-2.5 px-4 py-2.5 hover:bg-neutral-50 transition-colors">
                    <CheckCircle className="w-4.5 h-4.5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-800">Beneficios Empresa</p>
                      <p className="text-[10px] text-neutral-450 mt-0.5">Logística inteligente corporativa</p>
                    </div>
                  </a>
                </div>
              )}
            </div>

            {/* Para Transportistas Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('transportistas')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button 
                className="px-3 py-2 text-xs uppercase font-extrabold tracking-wider transition-colors text-neutral-500 hover:text-neutral-900 flex items-center gap-1 cursor-pointer"
              >
                <span>Para Transportistas</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'transportistas' ? 'rotate-180' : ''}`} />
              </button>

              {activeDropdown === 'transportistas' && (
                <div className="absolute top-full left-0 w-64 bg-white border border-neutral-100 shadow-xl rounded-2xl py-3 mt-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                  <Link to={ROUTES.LOGIN} className="flex items-start gap-2.5 px-4 py-2.5 hover:bg-neutral-50 transition-colors">
                    <Truck className="w-4.5 h-4.5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-800">Buscar Fletes</p>
                      <p className="text-[10px] text-neutral-450 mt-0.5">Encuentra cargas de retorno vacías</p>
                    </div>
                  </Link>
                  <Link to={ROUTES.LOGIN} className="flex items-start gap-2.5 px-4 py-2.5 hover:bg-neutral-50 transition-colors">
                    <FileText className="w-4.5 h-4.5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-800">Registrar Vehículo</p>
                      <p className="text-[10px] text-neutral-450 mt-0.5">Completa perfil técnico de camión</p>
                    </div>
                  </Link>
                  <a href="#beneficios" className="flex items-start gap-2.5 px-4 py-2.5 hover:bg-neutral-50 transition-colors">
                    <CheckCircle className="w-4.5 h-4.5 text-brand-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-800">Beneficios Transportista</p>
                      <p className="text-[10px] text-neutral-450 mt-0.5">Rentabiliza kilómetros de retorno</p>
                    </div>
                  </a>
                </div>
              )}
            </div>

            <a 
              href="#beneficios" 
              className={`px-3 py-2 text-xs uppercase font-extrabold tracking-wider transition-colors relative ${
                isActiveLink('#beneficios') ? 'text-brand-600' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Beneficios
              {isActiveLink('#beneficios') && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-brand-500 rounded-full" />
              )}
            </a>

            <a 
              href="#nosotros" 
              className={`px-3 py-2 text-xs uppercase font-extrabold tracking-wider transition-colors relative ${
                isActiveLink('#nosotros') ? 'text-brand-600' : 'text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Nosotros
              {isActiveLink('#nosotros') && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-brand-500 rounded-full" />
              )}
            </a>

            {/* Language Selector Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setActiveDropdown('lang')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="px-3 py-2 text-xs uppercase font-extrabold tracking-wider text-neutral-500 hover:text-neutral-900 flex items-center gap-1.5 cursor-pointer">
                <Globe className="w-4 h-4 text-neutral-400" />
                <span>ES</span>
                <ChevronDown className="w-3 h-3 text-neutral-400" />
              </button>

              {activeDropdown === 'lang' && (
                <div className="absolute top-full right-0 w-28 bg-white border border-neutral-100 shadow-xl rounded-xl py-1 mt-1.5 animate-in fade-in slide-in-from-top-1 duration-150">
                  <button className="w-full text-left px-3 py-1.5 text-xs font-bold text-neutral-700 hover:bg-neutral-50">Español (ES)</button>
                  <button className="w-full text-left px-3 py-1.5 text-xs font-bold text-neutral-400 hover:bg-neutral-50">English (EN)</button>
                </div>
              )}
            </div>

          </nav>

          {/* Right Action buttons (Desktop) */}
          <div className="hidden lg:flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <Link to={ROUTES.LOGIN}>
                  <button className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 text-xs font-extrabold hover:bg-neutral-50 transition-all hover:border-neutral-300 cursor-pointer shadow-sm">
                    <LogIn className="w-4.5 h-4.5 text-neutral-400" />
                    <span>Iniciar sesión</span>
                  </button>
                </Link>
                <Link to={ROUTES.REGISTER}>
                  <button className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-extrabold shadow-md shadow-brand-500/10 hover:bg-brand-650 transition-all hover:-translate-y-0.5 cursor-pointer">
                    <UserPlus className="w-4.5 h-4.5" />
                    <span>Registrarse</span>
                  </button>
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  id="user-menu-button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 rounded-2xl pl-2 pr-3 py-1.5 hover:bg-neutral-50 border border-transparent hover:border-neutral-100 transition-all cursor-pointer"
                  aria-haspopup="true"
                  aria-expanded={menuOpen}
                >
                  <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-emerald-600 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-brand-500/15">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                  
                  <div className="flex flex-col items-start text-left leading-none">
                    <span className="text-sm font-bold text-neutral-800 max-w-[120px] truncate">
                      {displayName}
                    </span>
                    {roleInfo && (
                      <span className={`mt-1 text-[9px] font-bold px-2 py-0.5 rounded-full border ${roleInfo.color}`}>
                        {roleInfo.label}
                      </span>
                    )}
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-neutral-450 transition-transform duration-250 ${menuOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setMenuOpen(false)}
                      aria-hidden="true"
                    />
                    <div
                      role="menu"
                      className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-neutral-100/60 py-2.5 z-20 animate-in fade-in slide-in-from-top-2 duration-200"
                    >
                      <div className="px-4 py-2 border-b border-neutral-50 mb-1">
                        <p className="text-xs font-semibold text-neutral-450 uppercase tracking-wider">Cuenta</p>
                        <p className="text-sm font-bold text-neutral-800 truncate mt-1">{displayName}</p>
                        <p className="text-xs text-neutral-400 truncate mt-0.5">{user?.email}</p>
                      </div>

                      <Link
                        to={ROUTES.DASHBOARD_PERFIL}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-50 transition-colors font-semibold hover:text-neutral-900"
                      >
                        <User className="w-4 h-4 text-neutral-400" />
                        Mi Perfil
                      </Link>

                      {user && (
                        <Link
                          to={ROLE_DASHBOARD[user.role] ?? ROUTES.HOME}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-600 hover:bg-neutral-50 transition-colors font-semibold hover:text-neutral-900"
                        >
                          <UserCircle2 className="w-4 h-4 text-neutral-400" />
                          Panel de Control
                        </Link>
                      )}

                      <div className="border-t border-neutral-50 mt-2 pt-2 px-2">
                        <button
                          role="menuitem"
                          onClick={handleLogout}
                          disabled={isLoading}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          {isLoading ? 'Cerrando sesión...' : 'Cerrar sesión'}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Hamburger button (Mobile) */}
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden p-2 rounded-xl border border-neutral-250 text-neutral-500 hover:bg-neutral-50 transition-all cursor-pointer"
            aria-label="Abrir navegación"
          >
            <Menu className="w-5.5 h-5.5" />
          </button>

        </div>
      </header>

      {/* 3. Mobile Navigation Drawer Overlay */}
      {mobileDrawerOpen && (
        <>
          {/* Backdrop blur overlay */}
          <div 
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          {/* Lateral Drawer container */}
          <aside className="fixed inset-y-0 right-0 z-[101] w-72 bg-white flex flex-col p-6 animate-in slide-in-from-right duration-350 shadow-2xl">
            
            {/* Header drawer */}
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4 shrink-0">
              <Link to="/" className="flex items-center gap-2 font-extrabold text-lg text-neutral-900" onClick={() => setMobileDrawerOpen(false)}>
                <span className="p-2 rounded-xl bg-brand-500 text-white shadow-md">
                  <Truck className="w-4.5 h-4.5" />
                </span>
                <span className="font-display tracking-tight text-lg font-black">CargaYa</span>
              </Link>
              <button 
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-xl hover:bg-neutral-100 text-neutral-450 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Links scrollable wrapper */}
            <nav className="flex-1 overflow-y-auto py-6 space-y-4">
              <Link to="/" onClick={() => setMobileDrawerOpen(false)} className="block text-sm font-extrabold text-neutral-600 hover:text-brand-600 transition-colors uppercase tracking-wider">
                Inicio
              </Link>
              <a href="#como-funciona" onClick={() => setMobileDrawerOpen(false)} className="block text-sm font-extrabold text-neutral-600 hover:text-brand-600 transition-colors uppercase tracking-wider">
                Cómo funciona
              </a>
              <a href="#beneficios" onClick={() => setMobileDrawerOpen(false)} className="block text-sm font-extrabold text-neutral-600 hover:text-brand-600 transition-colors uppercase tracking-wider">
                Para Empresas
              </a>
              <a href="#beneficios" onClick={() => setMobileDrawerOpen(false)} className="block text-sm font-extrabold text-neutral-600 hover:text-brand-600 transition-colors uppercase tracking-wider">
                Para Transportistas
              </a>
              <a href="#beneficios" onClick={() => setMobileDrawerOpen(false)} className="block text-sm font-extrabold text-neutral-600 hover:text-brand-600 transition-colors uppercase tracking-wider">
                Beneficios
              </a>
              <a href="#nosotros" onClick={() => setMobileDrawerOpen(false)} className="block text-sm font-extrabold text-neutral-600 hover:text-brand-600 transition-colors uppercase tracking-wider">
                Nosotros
              </a>
              <a href="#faq" onClick={() => setMobileDrawerOpen(false)} className="block text-sm font-extrabold text-neutral-600 hover:text-brand-600 transition-colors uppercase tracking-wider">
                FAQ
              </a>
            </nav>

            {/* Footer drawer actions */}
            <div className="border-t border-neutral-100 pt-6 shrink-0 space-y-3">
              {!isAuthenticated ? (
                <>
                  <Link to={ROUTES.LOGIN} onClick={() => setMobileDrawerOpen(false)} className="block w-full">
                    <button className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-neutral-200 text-neutral-700 text-xs font-extrabold hover:bg-neutral-50 cursor-pointer">
                      <LogIn className="w-4 h-4 text-neutral-400" />
                      <span>Iniciar sesión</span>
                    </button>
                  </Link>
                  <Link to={ROUTES.REGISTER} onClick={() => setMobileDrawerOpen(false)} className="block w-full">
                    <button className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand-500 text-white text-xs font-extrabold hover:bg-brand-600 shadow-md shadow-brand-500/10 cursor-pointer">
                      <UserPlus className="w-4 h-4" />
                      <span>Registrarse</span>
                    </button>
                  </Link>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 p-3 bg-neutral-50 rounded-xl">
                    <span className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center text-xs font-bold font-display">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-neutral-800 truncate">{displayName}</p>
                      {roleInfo && <p className="text-[9px] font-bold text-neutral-500 mt-0.5">{user?.role}</p>}
                    </div>
                  </div>
                  <Link to={ROUTES.DASHBOARD_PERFIL} onClick={() => setMobileDrawerOpen(false)} className="block w-full">
                    <button className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 text-xs font-bold hover:bg-neutral-50 cursor-pointer">
                      <User className="w-4 h-4 text-neutral-450" />
                      Mi Perfil
                    </button>
                  </Link>
                  {user && (
                    <Link to={ROLE_DASHBOARD[user.role] ?? ROUTES.HOME} onClick={() => setMobileDrawerOpen(false)} className="block w-full">
                      <button className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral-700 text-xs font-bold hover:bg-neutral-50 cursor-pointer">
                        <UserCircle2 className="w-4 h-4 text-neutral-450" />
                        Panel de Control
                      </button>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setMobileDrawerOpen(false)
                      void handleLogout()
                    }}
                    disabled={isLoading}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 text-xs font-bold cursor-pointer transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </div>

          </aside>
        </>
      )}
    </div>
  )
}

export default Navbar
