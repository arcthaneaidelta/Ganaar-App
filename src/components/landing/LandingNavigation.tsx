import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AurelLogo } from '../common/AurelLogo';

const NAV_LINKS = [
  { id: 'platform', label: 'Platform' },
  { id: 'technology', label: 'Technology' },
  { id: 'features', label: 'Features' },
  { id: 'about', label: 'About' },
];

interface LandingNavigationProps {
  onLaunchTerminal: () => void;
}

export const LandingNavigation: React.FC<LandingNavigationProps> = ({
  onLaunchTerminal,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);

      const offsets = NAV_LINKS.map((link) => {
        const el = document.getElementById(link.id);
        if (!el) return { id: link.id, top: Infinity };
        const rect = el.getBoundingClientRect();
        return { id: link.id, top: rect.top };
      });

      const current = offsets
        .filter((o) => o.top <= 160)
        .sort((a, b) => b.top - a.top)[0];
      setActiveSection(current ? current.id : '');
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-porcelain/92 backdrop-blur-md border-b border-borderLight'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="focus:outline-none"
          >
            <AurelLogo variant="dark" showDescriptor size="sm" />
          </a>

          {/* Center navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`relative py-1 text-xs tracking-[0.06em] transition-colors ${
                    isActive
                      ? 'text-charcoal font-medium'
                      : 'text-slate hover:text-charcoal'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[2px] h-[1.5px] bg-forest" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right controls */}
          <div className="hidden md:flex items-center gap-4">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-terminal border border-borderLight bg-surface/70 text-[10px] tracking-[0.14em] uppercase text-slate">
              <span className="w-1.5 h-1.5 rounded-full bg-botanical" />
              Simulated Feed
            </div>
            <button
              type="button"
              onClick={onLaunchTerminal}
              className="h-9 px-4 rounded-terminal bg-graphite text-terminalText text-xs font-medium tracking-[0.04em] inline-flex items-center gap-1.5 hover:bg-charcoalGreen transition-colors active:scale-[0.99]"
            >
              Explore Terminal
              <ArrowUpRight className="w-3.5 h-3.5 text-sage" />
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden w-11 h-11 inline-flex items-center justify-center rounded-terminal border border-borderLight bg-surface/80 text-charcoal"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile slide-out drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-graphite/50 backdrop-blur-[2px] md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-72 bg-porcelain border-l border-borderLight p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-borderLight">
                  <AurelLogo variant="dark" size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-10 h-10 inline-flex items-center justify-center rounded-terminal text-slate hover:text-charcoal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-1">
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => handleNavClick(link.id)}
                      className="w-full text-left py-3 px-2 text-sm text-charcoal hover:bg-stone rounded-terminal transition-colors"
                    >
                      {link.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-borderLight space-y-3">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-slate">
                  <span className="w-1.5 h-1.5 rounded-full bg-botanical" />
                  Simulated Market Active
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLaunchTerminal();
                  }}
                  className="w-full h-11 rounded-terminal bg-graphite text-terminalText text-xs font-medium tracking-[0.08em] uppercase inline-flex items-center justify-center gap-2"
                >
                  Explore Terminal
                  <ArrowUpRight className="w-4 h-4 text-sage" />
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
