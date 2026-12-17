import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Phone,
  ShieldCheck,
  Sprout,
  Store,
  Factory,
  RefreshCw,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { Button, Badge } from '@/components/ui/Primitives';
import { useGanaar } from '@/context/GanaarContext';
import { UserRole } from '@/types';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginAsRole, pushToast } = useGanaar();
  const isOnboarding = location.pathname === '/onboarding';

  const [step, setStep] = useState<'phone' | 'otp' | 'role'>(isOnboarding ? 'role' : 'phone');
  const [countryCode, setCountryCode] = useState('+221');
  const [phone, setPhone] = useState('77 412 88 90');
  const [otp, setOtp] = useState('123456');
  const [resent, setResent] = useState(false);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('otp');
    pushToast({
      title: 'Code de démonstration prêt',
      description: 'Utilisez le code simulé 123456 (aucun SMS réel envoyé).',
      variant: 'info',
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length < 4) return;
    setStep('role');
  };

  const handleSelectRole = (role: UserRole) => {
    loginAsRole(role);
    const dest =
      role === 'farmer'
        ? '/farmer/dashboard'
        : role === 'buyer'
          ? '/buyer/dashboard'
          : '/slaughterhouse/dashboard';
    navigate(dest);
  };

  return (
    <div className="min-h-screen bg-ivory bg-grain flex flex-col">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-forest">
          <ArrowLeft className="w-4 h-4" />
          Retour à l’accueil
        </Link>
        <BrandLogo variant="dark" />
        <Badge variant="sand">Mode Démo</Badge>
      </div>

      {/* Main Card */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={`w-full ${step === 'role' ? 'max-w-3xl' : 'max-w-md'} bg-cream border border-border rounded-3xl p-6 sm:p-10 shadow-elevated`}
        >
          {step === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div>
                <Badge variant="forest" className="mb-3">Connexion simulée</Badge>
                <h1 className="font-editorial text-3xl text-forest">Bienvenue sur Ganaar</h1>
                <p className="text-sm text-muted mt-1.5">
                  Entrez un numéro de démonstration pour accéder aux espaces Producteur, Acheteur ou Abattoir.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-2">
                  Numéro de téléphone
                </label>
                <div className="flex gap-2">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="bg-white border border-border rounded-lg px-3 py-2.5 text-sm font-medium text-charcoal focus:outline-none focus:ring-2 focus:ring-forest/30"
                  >
                    <option value="+221">SN +221</option>
                    <option value="+225">CI +225</option>
                    <option value="+223">ML +223</option>
                  </select>
                  <div className="relative flex-1">
                    <Phone className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="77 000 00 00"
                      className="w-full bg-white border border-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-forest/30"
                    />
                  </div>
                </div>
              </div>

              <Button type="submit" fullWidth size="lg">
                Continuer
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="pt-4 border-t border-border text-center">
                <button
                  type="button"
                  onClick={() => setStep('role')}
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  Passer directement au choix du profil démo →
                </button>
              </div>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div>
                <Badge variant="info" className="mb-3">Vérification OTP (Simulée)</Badge>
                <h1 className="font-editorial text-3xl text-forest">Code de vérification</h1>
                <p className="text-sm text-muted mt-1.5">
                  Prototype frontend : aucun SMS réel n’est envoyé au{' '}
                  <span className="font-semibold text-charcoal">
                    {countryCode} {phone}
                  </span>
                  . Utilisez le code pré-rempli <span className="font-mono font-bold text-forest">123456</span>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-2">
                  Code à 6 chiffres
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full text-center tracking-[0.4em] font-mono text-2xl font-bold bg-white border border-border rounded-xl py-3.5 text-forest focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>

              <Button type="submit" fullWidth size="lg">
                <ShieldCheck className="w-4 h-4" />
                Valider le code démo
              </Button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="text-muted hover:text-charcoal"
                >
                  ← Modifier le numéro
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResent(true);
                    setOtp('123456');
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {resent ? 'Code démo régénéré' : 'Renvoyer le code'}
                </button>
              </div>
            </form>
          )}

          {step === 'role' && (
            <div className="space-y-7">
              <div className="text-center max-w-lg mx-auto">
                <Badge variant="sand" className="mb-3">Choix de l’espace</Badge>
                <h1 className="font-editorial text-3xl sm:text-4xl text-forest">
                  Quel rôle souhaitez-vous explorer ?
                </h1>
                <p className="text-sm text-muted mt-2">
                  Les trois espaces partagent le même état en temps réel : vous pourrez basculer d’un rôle à l’autre à tout moment.
                </p>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  {
                    role: 'farmer' as UserRole,
                    title: 'Producteur',
                    user: 'Mamadou Ndiaye · Thiès',
                    desc: 'Je souhaite vendre mes volailles.',
                    icon: Sprout,
                  },
                  {
                    role: 'buyer' as UserRole,
                    title: 'Acheteur B2B',
                    user: 'Awa Diallo · Teranga Restaurant',
                    desc: 'Je souhaite acheter des volailles.',
                    icon: Store,
                  },
                  {
                    role: 'slaughterhouse' as UserRole,
                    title: 'Abattoir',
                    user: 'Ousmane Mbaye · Diamniadio',
                    desc: 'Je gère les opérations d’abattage.',
                    icon: Factory,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.role}
                      onClick={() => handleSelectRole(item.role)}
                      className="group text-left bg-white border border-border hover:border-forest rounded-2xl p-5 shadow-soft hover:shadow-elevated transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-11 h-11 rounded-xl bg-ivory group-hover:bg-forest group-hover:text-ivory text-forest flex items-center justify-center transition-colors mb-4">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-bold text-forest">{item.title}</h3>
                        <p className="text-xs text-sand-dark font-medium mt-0.5">{item.user}</p>
                        <p className="text-sm text-charcoal/80 mt-3 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest mt-5 group-hover:translate-x-0.5 transition-transform">
                        Ouvrir l’espace <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
