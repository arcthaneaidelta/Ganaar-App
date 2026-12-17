import React, { useState } from 'react';
import { Handshake, Check, X, Send } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, EmptyState } from '@/components/ui/Primitives';
import { formatDateTime, formatFCFA } from '@/utils/format';

export const FarmerOffers: React.FC = () => {
  const { offers, respondToOffer } = useGanaar();
  const [selectedId, setSelectedId] = useState<string>(offers[0]?.id || '');
  const [counterPrice, setCounterPrice] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  const selected = offers.find((o) => o.id === selectedId) || offers[0];

  const handleCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !counterPrice) return;
    respondToOffer(selected.id, 'counter', Number(counterPrice), message);
    setCounterPrice('');
    setMessage('');
  };

  if (offers.length === 0) {
    return (
      <EmptyState
        icon={<Handshake className="w-6 h-6" />}
        title="Aucune offre reçue"
        description="Les propositions de prix des restaurants et grossistes apparaîtront ici."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">Offres & négociations</h1>
        <p className="text-sm text-muted mt-1">
          Acceptez, refusez ou proposez une contre-offre aux acheteurs professionnels.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Offers List */}
        <div className="lg:col-span-5 space-y-3">
          {offers.map((offer) => (
            <button
              key={offer.id}
              onClick={() => setSelectedId(offer.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all ${
                selected?.id === offer.id
                  ? 'bg-white border-forest shadow-soft'
                  : 'bg-white/70 border-border hover:border-forest/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-mono text-muted">{offer.id}</span>
                <Badge
                  variant={
                    offer.status === 'accepted'
                      ? 'success'
                      : offer.status === 'rejected'
                        ? 'error'
                        : offer.status === 'countered'
                          ? 'info'
                          : 'warning'
                  }
                >
                  {offer.status === 'accepted'
                    ? 'Acceptée'
                    : offer.status === 'rejected'
                      ? 'Refusée'
                      : offer.status === 'countered'
                        ? 'Contre-offre'
                        : 'En attente'}
                </Badge>
              </div>
              <p className="font-semibold text-forest">{offer.buyerName}</p>
              <p className="text-xs text-muted mt-0.5">
                {offer.batchName} · {offer.requestedQuantity} sujets
              </p>
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border text-xs">
                <span className="text-muted line-through">
                  {formatFCFA(offer.originalPricePerKg)}/kg
                </span>
                <span className="font-bold text-forest text-sm">
                  {formatFCFA(offer.currentPricePerKg)}/kg
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Conversation Panel */}
        {selected && (
          <div className="lg:col-span-7 bg-white border border-border rounded-3xl p-6 shadow-soft flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border">
                <div>
                  <h2 className="text-lg font-bold text-forest">{selected.buyerName}</h2>
                  <p className="text-xs text-muted">
                    {selected.batchId} · {selected.requestedQuantity} sujets ({selected.poultryType})
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">Valeur totale proposée</p>
                  <p className="text-lg font-bold text-forest">
                    {formatFCFA(
                      selected.requestedQuantity * selected.avgWeightKg * selected.currentPricePerKg
                    )}
                  </p>
                </div>
              </div>

              {/* Messages */}
              <div className="space-y-3 py-5 max-h-80 overflow-y-auto">
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-2xl max-w-[88%] ${
                      m.senderRole === 'farmer'
                        ? 'ml-auto bg-forest text-ivory'
                        : 'bg-ivory text-charcoal border border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-[11px] opacity-75 mb-1">
                      <span className="font-semibold">{m.senderName}</span>
                      <span>{formatDateTime(m.timestamp)}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {selected.status !== 'accepted' && selected.status !== 'rejected' && (
              <div className="space-y-4 pt-4 border-t border-border">
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="primary"
                    onClick={() => respondToOffer(selected.id, 'accept')}
                  >
                    <Check className="w-4 h-4" />
                    Accepter à {formatFCFA(selected.currentPricePerKg)}/kg
                  </Button>
                  <Button
                    variant="outline"
                    className="!text-error hover:!bg-error/10"
                    onClick={() => respondToOffer(selected.id, 'reject')}
                  >
                    <X className="w-4 h-4" />
                    Refuser
                  </Button>
                </div>

                <form onSubmit={handleCounter} className="bg-cream p-4 rounded-2xl border border-border space-y-3">
                  <p className="text-xs font-semibold text-forest">Envoyer une contre-offre</p>
                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <input
                      type="number"
                      step={50}
                      required
                      placeholder="Prix/kg (FCFA)"
                      value={counterPrice}
                      onChange={(e) => setCounterPrice(e.target.value)}
                      className="bg-white border border-border rounded-xl px-3 py-2 text-sm font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="Message (optionnel)"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="sm:col-span-2 bg-white border border-border rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <Button type="submit" size="sm" variant="sand">
                    <Send className="w-3.5 h-3.5" />
                    Proposer cette contre-offre
                  </Button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
