import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Handshake, Check, X, Send, ShoppingBag } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, EmptyState } from '@/components/ui/Primitives';
import { formatDateTime, formatFCFA } from '@/utils/format';

export const BuyerNegotiations: React.FC = () => {
  const navigate = useNavigate();
  const { offers, respondToOffer, createOrder } = useGanaar();
  const [selectedId, setSelectedId] = useState(offers[0]?.id || '');
  const [counterPrice, setCounterPrice] = useState('');
  const [msg, setMsg] = useState('');

  const selected = offers.find((o) => o.id === selectedId) || offers[0];

  const handleCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !counterPrice) return;
    respondToOffer(selected.id, 'counter', Number(counterPrice), msg);
    setCounterPrice('');
    setMsg('');
  };

  const handleOrderFromOffer = () => {
    if (!selected) return;
    createOrder({
      batchId: selected.batchId,
      quantity: selected.requestedQuantity,
      pricePerKg: selected.currentPricePerKg,
      processingRequirement: 'Entier vidé — prêt à cuire',
      slaughterhouseName: 'Abattoir Central de Diamniadio',
      deliveryMethod: 'Livraison frigorifique',
      paidNow: false,
    });
    navigate('/buyer/orders');
  };

  if (offers.length === 0) {
    return (
      <EmptyState
        icon={<Handshake className="w-6 h-6" />}
        title="Aucune négociation en cours"
        description="Ouvrez un lot sur le marché pour proposer un prix au producteur."
        action={<Button onClick={() => navigate('/buyer/marketplace')}>Explorer le marché</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">Mes négociations</h1>
        <p className="text-sm text-muted mt-1">
          Suivez les contre-offres des producteurs et convertissez vos accords en commandes.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          {offers.map((o) => (
            <button
              key={o.id}
              onClick={() => setSelectedId(o.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all ${
                selected?.id === o.id
                  ? 'bg-white border-forest shadow-soft'
                  : 'bg-white/70 border-border hover:border-forest/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs text-muted">{o.id}</span>
                <Badge
                  variant={
                    o.status === 'accepted'
                      ? 'success'
                      : o.status === 'rejected'
                        ? 'error'
                        : o.status === 'countered'
                          ? 'info'
                          : 'warning'
                  }
                >
                  {o.status === 'accepted'
                    ? 'Acceptée'
                    : o.status === 'rejected'
                      ? 'Refusée'
                      : o.status === 'countered'
                        ? 'Contre-offre'
                        : 'En attente'}
                </Badge>
              </div>
              <p className="font-semibold text-forest">{o.batchName}</p>
              <p className="text-xs text-muted">
                {o.farmerName} · {o.requestedQuantity} sujets
              </p>
              <p className="text-sm font-bold text-forest mt-2">
                {formatFCFA(o.currentPricePerKg)}/kg
              </p>
            </button>
          ))}
        </div>

        {selected && (
          <div className="lg:col-span-7 bg-white border border-border rounded-3xl p-6 shadow-soft flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-start justify-between pb-4 border-b border-border">
                <div>
                  <h2 className="text-lg font-bold text-forest">{selected.batchName}</h2>
                  <p className="text-xs text-muted">
                    Producteur : {selected.farmerName} · {selected.requestedQuantity} sujets
                  </p>
                </div>
                <span className="text-lg font-bold text-forest">
                  {formatFCFA(selected.currentPricePerKg)}/kg
                </span>
              </div>

              <div className="space-y-3 py-5 max-h-72 overflow-y-auto">
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-2xl max-w-[88%] ${
                      m.senderRole === 'buyer'
                        ? 'ml-auto bg-forest text-ivory'
                        : 'bg-ivory border border-border text-charcoal'
                    }`}
                  >
                    <div className="flex justify-between text-[11px] opacity-75 mb-1">
                      <span className="font-semibold">{m.senderName}</span>
                      <span>{formatDateTime(m.timestamp)}</span>
                    </div>
                    <p className="text-sm">{m.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {selected.status === 'accepted' ? (
              <div className="p-4 rounded-2xl bg-success/10 border border-success/25 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-sm font-semibold text-forest">
                  Accord conclu à {formatFCFA(selected.currentPricePerKg)}/kg !
                </p>
                <Button onClick={handleOrderFromOffer}>
                  <ShoppingBag className="w-4 h-4" />
                  Commander à ce prix
                </Button>
              </div>
            ) : selected.status !== 'rejected' ? (
              <div className="space-y-3 pt-4 border-t border-border">
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => respondToOffer(selected.id, 'accept')}>
                    <Check className="w-4 h-4" /> Accepter {formatFCFA(selected.currentPricePerKg)}/kg
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="!text-error"
                    onClick={() => respondToOffer(selected.id, 'reject')}
                  >
                    <X className="w-4 h-4" /> Annuler
                  </Button>
                </div>
                <form onSubmit={handleCounter} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="number"
                    step={50}
                    required
                    placeholder="Nouveau prix/kg"
                    value={counterPrice}
                    onChange={(e) => setCounterPrice(e.target.value)}
                    className="sm:w-40 bg-cream border border-border rounded-xl px-3 py-2 text-sm font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="Message..."
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    className="flex-1 bg-cream border border-border rounded-xl px-3 py-2 text-sm"
                  />
                  <Button type="submit" size="sm" variant="sand">
                    <Send className="w-3.5 h-3.5" /> Envoyer
                  </Button>
                </form>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};
