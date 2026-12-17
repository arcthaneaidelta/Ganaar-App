import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Menu,
  X,
  MapPin,
  Scale,
  CheckCircle2,
  ShieldCheck,
  Mic,
  TrendingUp,
  Handshake,
  ClipboardCheck,
  Truck,
  Globe,
  Phone,
  Mail,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { MarketTicker } from '@/components/MarketTicker';
import { WolofAssistantPanel } from '@/components/WolofAssistant';
import { Badge, Button, Modal } from '@/components/ui/Primitives';
import { useGanaar } from '@/context/GanaarContext';
import { Batch } from '@/types';
import { formatFCFA } from '@/utils/format';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { batches, language, setLanguage, loginAsRole } = useGanaar();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const heroBatch = batches[0];
  const previewBatches = batches.slice(0, 6);

  const navItems = [
    { href: '#accueil', label: language === 'fr' ? 'Accueil' : 'Home' },
    { href: '#fonctionnement', label: language === 'fr' ? 'Notre fonctionnement' : 'How it works' },
    { href: '#marche', label: language === 'fr' ? 'Marché' : 'Marketplace' },
    { href: '#producteurs', label: language === 'fr' ? 'Pour les producteurs' : 'For farmers' },
    { href: '#apropos', label: language === 'fr' ? 'À propos' : 'About' },
  ];

  const handleQuickRole = (role: 'farmer' | 'buyer' | 'slaughterhouse', path: string) => {
    loginAsRole(role);
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* 6.1 Navigation */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-cream/95 backdrop-blur-md border-b border-border shadow-soft py-3'
            : 'bg-gradient-to-b from-forest-deep/70 to-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <a href="#accueil" className="shrink-0">
            <BrandLogo variant={scrolled ? 'dark' : 'light'} showDescriptor />
          </a>

          <nav className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors ${
                  scrolled
                    ? 'text-charcoal/80 hover:text-forest'
                    : 'text-ivory/85 hover:text-ivory'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-colors ${
                scrolled
                  ? 'border-border text-charcoal hover:bg-linen'
                  : 'border-ivory/25 text-ivory hover:bg-ivory/10'
              }`}
              aria-label="Changer de langue"
            >
              <Globe className="w-3.5 h-3.5" />
              {language.toUpperCase()}
            </button>
            <Link
              to="/login"
              className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
                scrolled
                  ? 'text-forest hover:bg-linen'
                  : 'text-ivory hover:bg-ivory/10'
              }`}
            >
              {language === 'fr' ? 'Connexion' : 'Sign in'}
            </Link>
            <Button
              variant={scrolled ? 'primary' : 'sand'}
              size="sm"
              onClick={() => navigate('/onboarding')}
            >
              {language === 'fr' ? 'Rejoindre Ganaar' : 'Join Ganaar'}
            </Button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className={`lg:hidden p-2 rounded-lg ${
              scrolled ? 'text-forest hover:bg-linen' : 'text-ivory hover:bg-ivory/10'
            }`}
            aria-label="Menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-forest-deep/50"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-cream border-l border-border p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <BrandLogo variant="dark" />
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 rounded-lg text-muted hover:bg-linen"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-3 rounded-lg text-base font-medium text-charcoal hover:bg-linen"
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
              <div className="space-y-3 pt-6 border-t border-border">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs text-muted">Langue / Language</span>
                  <button
                    onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
                    className="text-xs font-semibold text-forest px-2.5 py-1 rounded-md bg-linen"
                  >
                    {language === 'fr' ? 'Français (FR)' : 'English (EN)'}
                  </button>
                </div>
                <Button fullWidth variant="outline" onClick={() => navigate('/login')}>
                  {language === 'fr' ? 'Connexion' : 'Sign in'}
                </Button>
                <Button fullWidth variant="primary" onClick={() => navigate('/onboarding')}>
                  {language === 'fr' ? 'Rejoindre Ganaar' : 'Join Ganaar'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6.2 Hero Section */}
      <section
        id="accueil"
        className="relative min-h-[88vh] lg:min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden"
      >
        <motion.div
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src="/images/hero-farm.jpg"
            alt="Ferme avicole moderne au Sénégal au lever du jour"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/90 via-forest-deep/65 to-forest-deep/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/75 via-transparent to-transparent" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="lg:col-span-7 text-ivory"
            >
              <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-sand-light mb-5">
                <span className="w-6 h-[1px] bg-sand" />
                {language === 'fr'
                  ? 'LE NOUVEAU VISAGE DE LA FILIÈRE AVICOLE'
                  : 'THE NEW FACE OF SENEGALESE POULTRY'}
              </span>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[62px] leading-[1.06] text-ivory mb-6">
                {language === 'fr'
                  ? 'De la ferme à votre table. En toute confiance.'
                  : 'From farm to your table. With complete confidence.'}
              </h1>

              <p className="text-base sm:text-lg text-ivory/85 max-w-xl leading-relaxed mb-8 font-normal">
                {language === 'fr'
                  ? 'Ganaar connecte les producteurs avicoles aux restaurants, hôtels et acheteurs professionnels, pour une filière plus simple, plus transparente et plus accessible.'
                  : 'Ganaar connects poultry farmers with restaurants, hotels, and wholesale buyers through a central processing facility for a simpler, more transparent supply chain.'}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <Button
                  variant="sand"
                  size="lg"
                  onClick={() => handleQuickRole('buyer', '/buyer/marketplace')}
                >
                  {language === 'fr' ? 'Explorer le marché' : 'Explore marketplace'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handleQuickRole('farmer', '/farmer/dashboard')}
                  className="!bg-ivory/10 !border-ivory/30 !text-ivory hover:!bg-ivory/20"
                >
                  {language === 'fr' ? 'Je suis producteur' : 'I am a farmer'}
                </Button>
              </div>

              {/* Quick Demo Role Pills */}
              <div className="mt-8 pt-6 border-t border-ivory/15 flex flex-wrap items-center gap-2 text-xs text-ivory/75">
                <span className="mr-1">Accès rapide démo :</span>
                <button
                  onClick={() => handleQuickRole('farmer', '/farmer/dashboard')}
                  className="px-2.5 py-1 rounded-full bg-ivory/10 hover:bg-ivory/20 text-ivory transition-colors"
                >
                  Espace Producteur
                </button>
                <button
                  onClick={() => handleQuickRole('buyer', '/buyer/dashboard')}
                  className="px-2.5 py-1 rounded-full bg-ivory/10 hover:bg-ivory/20 text-ivory transition-colors"
                >
                  Espace Acheteur
                </button>
                <button
                  onClick={() => handleQuickRole('slaughterhouse', '/slaughterhouse/dashboard')}
                  className="px-2.5 py-1 rounded-full bg-ivory/10 hover:bg-ivory/20 text-ivory transition-colors"
                >
                  Espace Abattoir
                </button>
              </div>
            </motion.div>

            {/* Right Floating Marketplace Panel */}
            {heroBatch && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: 'easeOut' }}
                className="lg:col-span-5"
              >
                <div className="bg-cream/95 backdrop-blur-md border border-ivory/40 rounded-2xl p-5 sm:p-6 shadow-panel text-charcoal">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                      <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                      Lot disponible maintenant
                    </span>
                    <span className="text-[11px] font-mono text-muted">{heroBatch.id}</span>
                  </div>

                  <div className="relative h-44 rounded-xl overflow-hidden mb-4">
                    <img
                      src={heroBatch.image}
                      alt={heroBatch.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2.5 left-2.5 bg-forest-deep/85 text-ivory text-xs font-medium px-2.5 py-1 rounded-md backdrop-blur-sm">
                      {heroBatch.type}
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <h3 className="font-semibold text-forest text-base">{heroBatch.name}</h3>
                      <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-sand-dark" />
                        {heroBatch.farmerName} · {heroBatch.location}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-forest">
                        {formatFCFA(heroBatch.pricePerKg)}
                      </p>
                      <p className="text-[11px] text-muted">par kg (démo)</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 py-3 border-y border-border text-center mb-4">
                    <div>
                      <p className="text-[11px] text-muted">Stock</p>
                      <p className="text-sm font-semibold text-charcoal">
                        {heroBatch.availableQuantity} sujets
                      </p>
                    </div>
                    <div className="border-x border-border">
                      <p className="text-[11px] text-muted">Poids moy.</p>
                      <p className="text-sm font-semibold text-charcoal">
                        {heroBatch.avgWeightKg} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Statut</p>
                      <p className="text-sm font-semibold text-success">Prêt</p>
                    </div>
                  </div>

                  <Button
                    fullWidth
                    variant="primary"
                    onClick={() => setSelectedBatch(heroBatch)}
                  >
                    Voir la fiche du lot
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Restrained Illustrative Statistics Strip */}
      <section className="bg-cream border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 flex-1">
              {[
                { value: '120+', label: 'Producteurs connectés (démo)' },
                { value: `${batches.length}`, label: 'Lots actifs sur le marché' },
                { value: '45+', label: 'Hôtels & restaurants (démo)' },
                { value: '1 840', label: 'Volailles disponibles' },
              ].map((stat) => (
                <div key={stat.label} className="border-l-2 border-sand/60 pl-4">
                  <p className="font-editorial text-2xl sm:text-3xl text-forest">{stat.value}</p>
                  <p className="text-xs text-muted mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted shrink-0">
              Chiffres illustratifs · Prototype
            </span>
          </div>
        </div>
      </section>

      {/* 6.3 Live Poultry Market Ticker */}
      <MarketTicker />

      {/* 6.4 How Ganaar Works — Editorial 3-stage asymmetrical layout */}
      <section id="fonctionnement" className="py-20 lg:py-28 bg-ivory bg-grain">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-16">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">
              Notre fonctionnement
            </span>
            <h2 className="font-editorial text-3xl sm:text-5xl text-forest mt-3 leading-tight">
              Une filière structurée autour de trois acteurs clés.
            </h2>
          </div>

          <div className="space-y-16 lg:space-y-24">
            {/* Stage 01 */}
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-border shadow-soft aspect-[4/3]">
                  <img
                    src="/images/farmer-portrait.jpg"
                    alt="Producteur avicole sénégalais"
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 lg:pl-6">
                <span className="font-editorial text-4xl text-sand">01</span>
                <h3 className="font-editorial text-2xl sm:text-3xl text-forest mt-2 mb-4">
                  Les producteurs
                </h3>
                <p className="text-base text-charcoal/80 leading-relaxed mb-6">
                  Les éleveurs de Thiès, Mbour, Kaolack ou des Niayes publient leurs lots disponibles en quelques étapes simples, précisent le poids moyen, le prix au kilo et gèrent leurs offres sans intermédiaires opaques.
                </p>
                <Button
                  variant="outline"
                  onClick={() => handleQuickRole('farmer', '/farmer/dashboard')}
                >
                  Découvrir l’espace producteur
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Stage 02 */}
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 lg:order-2">
                <div className="rounded-2xl overflow-hidden border border-border shadow-soft aspect-[4/3]">
                  <img
                    src="/images/buyer-chef.jpg"
                    alt="Acheteuse professionnelle en cuisine à Dakar"
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 lg:order-1 lg:pr-6">
                <span className="font-editorial text-4xl text-sand">02</span>
                <h3 className="font-editorial text-2xl sm:text-3xl text-forest mt-2 mb-4">
                  Les acheteurs professionnels
                </h3>
                <p className="text-base text-charcoal/80 leading-relaxed mb-6">
                  Restaurants, hôtels et grossistes comparent les lots disponibles par race et région, négocient directement le prix au kilogramme, passent commande en volume et règlent via Wave ou Orange Money.
                </p>
                <Button
                  variant="outline"
                  onClick={() => handleQuickRole('buyer', '/buyer/marketplace')}
                >
                  Explorer le marché B2B
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Stage 03 */}
            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6">
                <div className="rounded-2xl overflow-hidden border border-border shadow-soft aspect-[4/3]">
                  <img
                    src="/images/slaughterhouse-ops.jpg"
                    alt="Station de pesée et traitement à l'abattoir central"
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 lg:pl-6">
                <span className="font-editorial text-4xl text-sand">03</span>
                <h3 className="font-editorial text-2xl sm:text-3xl text-forest mt-2 mb-4">
                  L’abattoir central
                </h3>
                <p className="text-base text-charcoal/80 leading-relaxed mb-6">
                  Chaque commande transite par un abattoir partenaire : réception du lot, pesée certifiée, inspection sanitaire, abattage et préparation sur mesure. Chaque étape met à jour le suivi en temps réel.
                </p>
                <Button
                  variant="outline"
                  onClick={() => handleQuickRole('slaughterhouse', '/slaughterhouse/dashboard')}
                >
                  Voir les opérations abattoir
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6.5 Marketplace Preview */}
      <section id="marche" className="py-20 lg:py-28 bg-cream border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">
                Aperçu du marché en direct (Démo)
              </span>
              <h2 className="font-editorial text-3xl sm:text-5xl text-forest mt-2">
                Lots disponibles aujourd’hui.
              </h2>
            </div>
            <Button
              variant="primary"
              onClick={() => handleQuickRole('buyer', '/buyer/marketplace')}
            >
              Voir tout le marché
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {previewBatches.map((batch) => (
              <div
                key={batch.id}
                onClick={() => setSelectedBatch(batch)}
                className="group cursor-pointer bg-white border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated hover:border-forest/30 transition-all duration-200 flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-linen">
                  <img
                    src={batch.image}
                    alt={batch.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="bg-forest-deep/85 backdrop-blur-sm text-ivory text-xs font-medium px-2.5 py-1 rounded-md">
                      {batch.type}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge variant={batch.status === 'available' ? 'success' : 'warning'} className="!bg-white/95">
                      {batch.availableQuantity} sujets
                    </Badge>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-muted mb-1.5">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-sand-dark" />
                        {batch.location}
                      </span>
                      <span className="font-mono">{batch.id}</span>
                    </div>
                    <h3 className="font-semibold text-forest text-base group-hover:text-forest-deep">
                      {batch.name}
                    </h3>
                    <p className="text-xs text-muted mt-1">{batch.farmerName}</p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-border flex items-end justify-between">
                    <div>
                      <p className="text-[11px] text-muted">Prix au kilo</p>
                      <p className="text-lg font-bold text-forest">
                        {formatFCFA(batch.pricePerKg)}
                        <span className="text-xs font-normal text-muted">/kg</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-muted flex items-center justify-end gap-1">
                        <Scale className="w-3 h-3" /> {batch.avgWeightKg} kg moy.
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest mt-1">
                        Détails <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6.6 Farmer & 6.7 Buyer Split Editorial Sections */}
      <section id="producteurs" className="py-20 lg:py-28 bg-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Farmer Focus */}
          <div className="grid lg:grid-cols-12 gap-10 items-center bg-white border border-border rounded-3xl p-8 sm:p-12 shadow-soft">
            <div className="lg:col-span-7">
              <Badge variant="sand" className="mb-4">Pour les producteurs</Badge>
              <h2 className="font-editorial text-3xl sm:text-4xl text-forest leading-tight mb-4">
                Votre élevage mérite de meilleures opportunités.
              </h2>
              <p className="text-charcoal/80 leading-relaxed mb-6">
                Vendez vos bandes plus vite, sans incertitude sur les prix ni pertes de temps. Ganaar vous met directement en relation avec des acheteurs professionnels réguliers.
              </p>
              <div className="grid sm:grid-cols-2 gap-3.5 mb-8">
                {[
                  'Publier vos lots en 2 minutes',
                  'Recevoir des offres d’acheteurs pros',
                  'Négocier vos prix en toute transparence',
                  'Outil de pesée mobile intégré',
                  'Suivre les cours du marché',
                  'Navigation assistée par voix en Wolof',
                ].map((feat) => (
                  <div key={feat} className="flex items-start gap-2.5 text-sm text-charcoal">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
              <Button
                variant="primary"
                size="lg"
                onClick={() => handleQuickRole('farmer', '/farmer/batches/new')}
              >
                Publier un lot (Démo)
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-border">
                <img
                  src="/images/poulet-fermier.jpg"
                  alt="Poulets fermiers en plein air"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Buyer Focus */}
          <div className="grid lg:grid-cols-12 gap-10 items-center bg-forest text-ivory rounded-3xl p-8 sm:p-12 shadow-elevated">
            <div className="lg:col-span-5 lg:order-1">
              <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-ivory/15">
                <img
                  src="/images/poulet-chair.jpg"
                  alt="Approvisionnement volaille pour restaurants"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 lg:order-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sand/20 text-sand-light border border-sand/30 mb-4">
                Pour les restaurants, hôtels & grossistes
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl text-ivory leading-tight mb-4">
                Un approvisionnement plus simple. Des producteurs plus proches.
              </h2>
              <p className="text-ivory/80 leading-relaxed mb-6">
                Sécurisez vos volumes hebdomadaires avec des lots calibrés, un traitement professionnel à l’abattoir et une visibilité complète de la ferme à la livraison.
              </p>
              <div className="grid sm:grid-cols-2 gap-3.5 mb-8">
                {[
                  'Producteurs identifiés (statut démo)',
                  'Comparaison des lots par calibre & prix',
                  'Négociation directe du prix/kg',
                  'Commandes en volume simplifiées',
                  'Suivi temps réel à l’abattoir',
                  'Paiement Wave & Orange Money (démo)',
                ].map((feat) => (
                  <div key={feat} className="flex items-start gap-2.5 text-sm text-ivory/90">
                    <ShieldCheck className="w-4 h-4 text-sand shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
              <Button
                variant="sand"
                size="lg"
                onClick={() => handleQuickRole('buyer', '/buyer/suppliers')}
              >
                Trouver des producteurs
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6.8 Wolof Accessibility Section */}
      <section className="py-20 lg:py-28 bg-linen/60 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <Badge variant="forest">
                <Mic className="w-3.5 h-3.5" />
                Accessibilité vocale Wolof
              </Badge>
              <h2 className="font-editorial text-3xl sm:text-5xl text-forest leading-tight">
                Une plateforme qui parle votre langue.
              </h2>
              <p className="text-base text-charcoal/80 leading-relaxed">
                Parce que la technologie agricole doit inclure tous les éleveurs, Ganaar intègre un assistant vocal pensé pour le Wolof : consulter son stock, publier un lot ou vérifier une commande simplement à la voix.
              </p>
              <div className="rounded-2xl overflow-hidden border border-border shadow-soft aspect-[4/3]">
                <img
                  src="/images/wolof-voice.jpg"
                  alt="Producteur utilisant l'assistant vocal Wolof sur son téléphone"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <WolofAssistantPanel embedded />
            </div>
          </div>
        </div>
      </section>

      {/* 6.9 Trust & Process Supply-Chain Timeline */}
      <section id="apropos" className="py-20 lg:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sage">
              Traçabilité de bout en bout
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl text-forest mt-2">
              Chaque étape maîtrisée, de la ferme à la livraison.
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { step: '01', title: 'Inscription ferme', icon: ShieldCheck },
              { step: '02', title: 'Publication du lot', icon: TrendingUp },
              { step: '03', title: 'Commande acheteur', icon: Handshake },
              { step: '04', title: 'Traitement abattoir', icon: ClipboardCheck },
              { step: '05', title: 'Pesée certifiée', icon: Scale },
              { step: '06', title: 'Livraison / Collecte', icon: Truck },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white border border-border rounded-2xl p-5 flex flex-col justify-between shadow-soft"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs text-sand-dark font-semibold">{item.step}</span>
                    <div className="w-8 h-8 rounded-lg bg-ivory flex items-center justify-center text-forest">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-forest">{item.title}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6.10 Final CTA */}
      <section className="bg-forest-deep text-ivory py-20 lg:py-24 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="font-editorial text-3xl sm:text-5xl text-ivory mb-5 leading-tight">
            Construisons ensemble une filière avicole plus forte.
          </h2>
          <p className="text-base sm:text-lg text-ivory/80 max-w-2xl mx-auto mb-9">
            Rejoignez Ganaar et découvrez une nouvelle façon de connecter producteurs, acheteurs professionnels et abattoirs au Sénégal.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button variant="sand" size="lg" onClick={() => navigate('/onboarding')}>
              Rejoindre Ganaar
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => handleQuickRole('buyer', '/buyer/marketplace')}
              className="!bg-transparent !border-ivory/35 !text-ivory hover:!bg-ivory/10"
            >
              Découvrir le marché
            </Button>
          </div>
        </div>
      </section>

      {/* 6.11 Premium Footer */}
      <footer className="bg-forest text-ivory/80 border-t border-ivory/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-ivory/10">
            <div className="lg:col-span-4 space-y-4">
              <BrandLogo variant="light" showDescriptor />
              <p className="text-sm text-ivory/70 leading-relaxed max-w-xs">
                Plateforme numérique dédiée à la filière avicole sénégalaise. Démonstration interactive frontend.
              </p>
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => setLanguage('fr')}
                  className={`text-xs px-2.5 py-1 rounded ${
                    language === 'fr' ? 'bg-sand text-forest-deep font-semibold' : 'bg-ivory/10'
                  }`}
                >
                  Français
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`text-xs px-2.5 py-1 rounded ${
                    language === 'en' ? 'bg-sand text-forest-deep font-semibold' : 'bg-ivory/10'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-2.5 text-sm">
              <p className="text-xs uppercase tracking-[0.15em] text-sand font-semibold mb-3">
                Marché
              </p>
              <button
                onClick={() => handleQuickRole('buyer', '/buyer/marketplace')}
                className="block hover:text-ivory"
              >
                Lots disponibles
              </button>
              <button
                onClick={() => handleQuickRole('buyer', '/buyer/suppliers')}
                className="block hover:text-ivory"
              >
                Producteurs
              </button>
              <button
                onClick={() => handleQuickRole('buyer', '/buyer/orders')}
                className="block hover:text-ivory"
              >
                Suivi de commandes
              </button>
            </div>

            <div className="lg:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs uppercase tracking-[0.15em] text-sand font-semibold mb-3">
                Applications démo
              </p>
              <button
                onClick={() => handleQuickRole('farmer', '/farmer/dashboard')}
                className="block hover:text-ivory"
              >
                Espace Producteur
              </button>
              <button
                onClick={() => handleQuickRole('buyer', '/buyer/dashboard')}
                className="block hover:text-ivory"
              >
                Espace Acheteur B2B
              </button>
              <button
                onClick={() => handleQuickRole('slaughterhouse', '/slaughterhouse/dashboard')}
                className="block hover:text-ivory"
              >
                Espace Abattoir Central
              </button>
            </div>

            <div className="lg:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs uppercase tracking-[0.15em] text-sand font-semibold mb-3">
                Contact (Illustratif)
              </p>
              <p className="flex items-center gap-2 text-ivory/75">
                <MapPin className="w-4 h-4 text-sand shrink-0" />
                Dakar & Thiès, Sénégal
              </p>
              <p className="flex items-center gap-2 text-ivory/75">
                <Phone className="w-4 h-4 text-sand shrink-0" />
                +221 33 800 00 00 (Démo)
              </p>
              <p className="flex items-center gap-2 text-ivory/75">
                <Mail className="w-4 h-4 text-sand shrink-0" />
                contact@ganaar-demo.sn
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
            <p>© 2026 Ganaar. Prototype interactif de démonstration — données simulées.</p>
            <div className="flex items-center gap-5">
              <span>Confidentialité</span>
              <span>Conditions d’utilisation</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Batch Quick-View Modal */}
      <Modal
        open={Boolean(selectedBatch)}
        onClose={() => setSelectedBatch(null)}
        title={selectedBatch?.name}
        subtitle={
          selectedBatch
            ? `${selectedBatch.id} · ${selectedBatch.farmerName} (${selectedBatch.location})`
            : ''
        }
        maxWidth="lg"
      >
        {selectedBatch && (
          <div className="space-y-5">
            <div className="aspect-[16/9] rounded-xl overflow-hidden border border-border">
              <img
                src={selectedBatch.image}
                alt={selectedBatch.name}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm text-charcoal/85 leading-relaxed">{selectedBatch.description}</p>
            <div className="grid grid-cols-3 gap-3 bg-white border border-border rounded-xl p-4 text-center">
              <div>
                <p className="text-xs text-muted">Prix / kg</p>
                <p className="text-base font-bold text-forest">
                  {formatFCFA(selectedBatch.pricePerKg)}
                </p>
              </div>
              <div className="border-x border-border">
                <p className="text-xs text-muted">Stock disponible</p>
                <p className="text-base font-bold text-charcoal">
                  {selectedBatch.availableQuantity} sujets
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Poids moyen</p>
                <p className="text-base font-bold text-charcoal">{selectedBatch.avgWeightKg} kg</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                fullWidth
                variant="primary"
                onClick={() => {
                  const id = selectedBatch.id;
                  setSelectedBatch(null);
                  loginAsRole('buyer');
                  navigate(`/marketplace/${id}`);
                }}
              >
                Ouvrir la fiche & commander
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                fullWidth
                variant="outline"
                onClick={() => setSelectedBatch(null)}
              >
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
