import React from 'react'
import { Navbar } from '@/components/layout'
import { 
  HeroSection, 
  AboutUsSection, 
  HowItWorksSection, 
  BenefitsSection, 
  FeaturesSection, 
  StatsSection, 
  TestimonialsSection, 
  FaqSection, 
  CtaSection, 
  FooterSection 
} from '@/components/home'

const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col selection:bg-brand-500 selection:text-neutral-950 font-sans">
      {/* Top Navbar Header */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-grow">
        {/* 1. HERO SECTION */}
        <HeroSection />

        {/* 2. ¿QUIÉNES SOMOS? */}
        <div id="nosotros">
          <AboutUsSection />
        </div>

        {/* 3. ¿CÓMO FUNCIONA? */}
        <div id="como-funciona">
          <HowItWorksSection />
        </div>

        {/* 4. BENEFICIOS (Empresas vs Transportistas) */}
        <div id="beneficios">
          <BenefitsSection />
        </div>

        {/* 5. CARACTERÍSTICAS DE LA PLATAFORMA */}
        <div id="features">
          <FeaturesSection />
        </div>

        {/* 6. ESTADÍSTICAS */}
        <StatsSection />

        {/* 7. TESTIMONIOS DE USUARIOS */}
        <TestimonialsSection />

        {/* 8. PREGUNTAS FRECUENTES (FAQ) */}
        <div id="faq">
          <FaqSection />
        </div>

        {/* 9. LLAMADO A LA ACCIÓN (CTA) */}
        <CtaSection />
      </main>

      {/* 10. FOOTER */}
      <FooterSection />
    </div>
  )
}

export default HomePage
