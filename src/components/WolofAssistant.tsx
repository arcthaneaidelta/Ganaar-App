import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Volume2, X, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGanaar } from '@/context/GanaarContext';
import { formatFCFA } from '@/utils/format';

export interface WolofCommand {
  id: string;
  wolof: string;
  frenchGloss: string;
  actionLabel: string;
  route?: string;
  getResponse: (ctx: { totalBirds: number; activeOrders: number; chairPrice: number }) => string;
}

const WOLOF_COMMANDS: WolofCommand[] = [
  {
    id: 'stock',
    wolof: 'Sama stock yi xool.',
    frenchGloss: 'Consulter mon stock de volailles disponible',
    actionLabel: 'Voir mes lots',
    route: '/farmer/batches',
    getResponse: ({ totalBirds }) =>
      `Vous disposez actuellement de ${totalBirds} volailles disponibles sur vos lots actifs. Souhaitez-vous ouvrir la gestion des lots ?`,
  },
  {
    id: 'new-batch',
    wolof: 'Jëfandikoo sama batch bu bees.',
    frenchGloss: 'Publier un nouveau lot de volailles',
    actionLabel: 'Ajouter un lot',
    route: '/farmer/batches/new',
    getResponse: () =>
      'Ouverture du formulaire guidé pour publier un nouveau lot sur le marché Ganaar.',
  },
  {
    id: 'orders',
    wolof: 'Naka la sama order bi?',
    frenchGloss: 'Vérifier le statut de mes commandes en cours',
    actionLabel: 'Suivre mes commandes',
    route: '/farmer/orders',
    getResponse: ({ activeOrders }) =>
      `Vous avez ${activeOrders} commande(s) active(s) en cours de suivi entre la ferme et l'abattoir central.`,
  },
  {
    id: 'prices',
    wolof: 'Ñaata la njëgu ganaar bi tey?',
    frenchGloss: 'Consulter le cours indicatif du marché',
    actionLabel: 'Voir le tableau de bord',
    route: '/farmer/dashboard',
    getResponse: ({ chairPrice }) =>
      `Cours de démonstration actuel : Poulet de chair à ${formatFCFA(chairPrice)}/kg, Poulet local à 3 500 FCFA/kg.`,
  },
];

export const WolofAssistantPanel: React.FC<{
  onClose?: () => void;
  embedded?: boolean;
}> = ({ onClose, embedded = false }) => {
  const navigate = useNavigate();
  const { batches, orders, marketPrices, users } = useGanaar();
  const [listening, setListening] = useState(false);
  const [selectedCmd, setSelectedCmd] = useState<WolofCommand | null>(null);
  const [speaking, setSpeaking] = useState(false);

  const farmerBatches = batches.filter((b) => b.farmerId === users.farmer.id);
  const totalBirds = farmerBatches.reduce((sum, b) => sum + b.availableQuantity, 0);
  const activeOrders = orders.filter((o) => o.stage !== 'delivered' && o.stage !== 'cancelled').length;
  const chairPrice = marketPrices.find((m) => m.type === 'Poulet de chair')?.pricePerKg ?? 2800;

  const speakText = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'fr-FR';
        utter.rate = 0.98;
        utter.onstart = () => setSpeaking(true);
        utter.onend = () => setSpeaking(false);
        utter.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utter);
      } catch {
        setSpeaking(false);
      }
    }
  };

  const triggerCommand = (cmd: WolofCommand) => {
    setListening(true);
    setSelectedCmd(null);
    setTimeout(() => {
      setListening(false);
      setSelectedCmd(cmd);
      const reply = cmd.getResponse({ totalBirds, activeOrders, chairPrice });
      speakText(reply);
    }, 950);
  };

  const handleMicPress = () => {
    if (listening) {
      setListening(false);
      return;
    }
    triggerCommand(WOLOF_COMMANDS[0]);
  };

  const responseText = selectedCmd
    ? selectedCmd.getResponse({ totalBirds, activeOrders, chairPrice })
    : null;

  return (
    <div
      className={`bg-cream border border-border rounded-2xl overflow-hidden ${
        embedded ? 'shadow-soft' : 'shadow-panel'
      }`}
    >
      {/* Header */}
      <div className="bg-forest text-ivory px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-sand/20 border border-sand/40 flex items-center justify-center text-sand">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold">Assistant Vocal Ganaar</h4>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-sand/20 text-sand-light border border-sand/30">
                Wolof · Simulé
              </span>
            </div>
            <p className="text-xs text-ivory/70">
              Démonstration interactive d'accessibilité vocale
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Fermer l'assistant"
            className="p-1.5 rounded-lg text-ivory/70 hover:text-ivory hover:bg-ivory/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6">
        {/* Mic & Waveform */}
        <div className="flex flex-col items-center text-center mb-6">
          <button
            onClick={handleMicPress}
            className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-200 ${
              listening
                ? 'bg-sand text-forest-deep scale-105 shadow-elevated'
                : 'bg-forest text-ivory hover:bg-forest-deep shadow-soft'
            }`}
            aria-label="Activer l'écoute simulée"
          >
            {listening && (
              <span className="absolute inset-0 rounded-full border-2 border-sand animate-ping opacity-50" />
            )}
            <Mic className="w-8 h-8" />
          </button>

          {/* Waveform bars */}
          <div className="flex items-center justify-center gap-1 h-7 mt-4">
            {[0.4, 0.85, 0.6, 1, 0.7, 0.9, 0.5, 0.8, 0.45].map((h, i) => (
              <motion.span
                key={i}
                animate={
                  listening || speaking
                    ? { scaleY: [0.3, h, 0.25, h * 0.85, 0.3] }
                    : { scaleY: 0.25 }
                }
                transition={{
                  duration: 0.9,
                  repeat: listening || speaking ? Infinity : 0,
                  delay: i * 0.08,
                }}
                className={`w-1 h-6 rounded-full origin-center ${
                  listening ? 'bg-sand-dark' : speaking ? 'bg-success' : 'bg-border'
                }`}
              />
            ))}
          </div>

          <p className="text-xs font-medium text-muted mt-1">
            {listening
              ? 'Écoute simulée en Wolof...'
              : speaking
                ? 'Lecture de la réponse vocale...'
                : 'Appuyez sur le micro ou choisissez une commande Wolof'}
          </p>
        </div>

        {/* Response area */}
        <AnimatePresence mode="wait">
          {selectedCmd && responseText && (
            <motion.div
              key={selectedCmd.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-5 p-4 rounded-xl bg-white border border-forest/20 shadow-soft"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                  Commande reconnue (Démo)
                </span>
                <button
                  onClick={() => speakText(responseText)}
                  className="inline-flex items-center gap-1 text-xs text-forest hover:underline"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Réécouter
                </button>
              </div>
              <p className="text-sm font-semibold text-charcoal mb-1">« {selectedCmd.wolof} »</p>
              <p className="text-xs text-muted mb-3">{selectedCmd.frenchGloss}</p>
              <p className="text-sm text-forest bg-ivory/80 rounded-lg p-3 leading-relaxed">
                {responseText}
              </p>
              {selectedCmd.route && (
                <button
                  onClick={() => {
                    navigate(selectedCmd.route!);
                    onClose?.();
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-forest-deep"
                >
                  {selectedCmd.actionLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Suggested commands */}
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-muted mb-2.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sand-dark" />
            Commandes de démonstration (Wolof)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {WOLOF_COMMANDS.map((cmd) => (
              <button
                key={cmd.id}
                onClick={() => triggerCommand(cmd)}
                className={`text-left p-3 rounded-xl border transition-all duration-150 ${
                  selectedCmd?.id === cmd.id
                    ? 'bg-forest/5 border-forest/40'
                    : 'bg-white border-border hover:border-forest/30 hover:bg-ivory/50'
                }`}
              >
                <p className="text-xs font-semibold text-forest">« {cmd.wolof} »</p>
                <p className="text-[11px] text-muted mt-0.5 line-clamp-1">{cmd.frenchGloss}</p>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-muted mt-4 leading-relaxed">
            Note de démonstration : l’interaction vocale Wolof est simulée localement dans ce prototype. Les phrases affichées devront être validées par un locuteur Wolof natif avant mise en production.
          </p>
        </div>
      </div>
    </div>
  );
};

export const FloatingWolofButton: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 lg:bottom-6 left-4 lg:left-auto lg:right-6 z-40 inline-flex items-center gap-2.5 bg-forest text-ivory pl-4 pr-5 py-3 rounded-full shadow-elevated hover:bg-forest-deep transition-all active:scale-95 border border-sand/30"
        aria-label="Ouvrir l'assistant vocal Wolof"
      >
        <span className="w-2 h-2 rounded-full bg-sand animate-pulse" />
        <Mic className="w-4 h-4 text-sand-light" />
        <span className="text-xs font-semibold tracking-wide">Assistant Wolof</span>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-forest-deep/45 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              className="relative w-full max-w-lg z-10"
            >
              <WolofAssistantPanel onClose={() => setOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
