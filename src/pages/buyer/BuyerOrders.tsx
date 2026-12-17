import React, { useState } from 'react';
import { CheckCircle2, CreditCard, ShoppingBag } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, EmptyState, Modal } from '@/components/ui/Primitives';
import { Order, PaymentMethod } from '@/types';
import {
  ORDER_STAGES,
  formatDateTime,
  formatFCFA,
  getStageIndex,
  getStageLabel,
} from '@/utils/format';

export const BuyerOrders: React.FC = () => {
  const { orders, recordPayment, users } = useGanaar();
  const [selectedId, setSelectedId] = useState<string>(orders[0]?.id || '');
  const [payingOrder, setPayingOrder] = useState<Order | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('wave');
  const [phone, setPhone] = useState(users.buyer.phone);
  const [processingPay, setProcessingPay] = useState(false);

  const selected = orders.find((o) => o.id === selectedId) || orders[0];

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingOrder) return;
    setProcessingPay(true);
    setTimeout(() => {
      recordPayment(payingOrder.id, method, phone, payingOrder.totalAmount);
      setProcessingPay(false);
      setPayingOrder(null);
    }, 800);
  };

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="w-6 h-6" />}
        title="Aucune commande"
        description="Explorez le marché pour passer votre première commande de volailles."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">Suivi de mes commandes</h1>
        <p className="text-sm text-muted mt-1">
          Suivez chaque étape en direct : confirmation ferme, pesée et traitement à l’abattoir.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Orders list */}
        <div className="lg:col-span-5 space-y-3">
          {orders.map((o) => (
            <button
              key={o.id}
              onClick={() => setSelectedId(o.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all ${
                selected?.id === o.id
                  ? 'bg-white border-forest shadow-soft'
                  : 'bg-white/70 border-border hover:border-forest/30'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="font-mono text-xs font-bold text-forest">{o.id}</span>
                <Badge variant={o.stage === 'delivered' ? 'success' : 'info'}>
                  {getStageLabel(o.stage)}
                </Badge>
              </div>
              <p className="font-semibold text-charcoal">{o.batchName}</p>
              <p className="text-xs text-muted mt-0.5">
                {o.farmerName} · {o.quantity} sujets
              </p>
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border text-xs">
                <Badge variant={o.paymentStatus === 'paid' ? 'success' : 'warning'}>
                  {o.paymentStatus === 'paid' ? 'Payée' : 'À régler'}
                </Badge>
                <span className="font-bold text-forest">{formatFCFA(o.totalAmount)}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Tracking Timeline */}
        {selected && (
          <div className="lg:col-span-7 bg-white border border-border rounded-3xl p-6 shadow-soft space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border">
              <div>
                <span className="font-mono text-xs text-muted">{selected.id}</span>
                <h2 className="text-xl font-bold text-forest">{selected.batchName}</h2>
                <p className="text-xs text-muted mt-1">
                  {selected.slaughterhouseName} · {selected.deliveryMethod}
                </p>
              </div>
              {selected.paymentStatus !== 'paid' && (
                <Button size="sm" variant="sand" onClick={() => setPayingOrder(selected)}>
                  <CreditCard className="w-4 h-4" />
                  Régler ({formatFCFA(selected.totalAmount)})
                </Button>
              )}
            </div>

            {/* 8-stage visual timeline */}
            <div className="space-y-3">
              {ORDER_STAGES.map((st, idx) => {
                const currentIdx = getStageIndex(selected.stage);
                const done = idx <= currentIdx;
                const entry = selected.timeline.find((t) => t.stage === st.key);
                return (
                  <div key={st.key} className="flex items-start gap-3.5">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          done ? 'bg-forest text-ivory' : 'bg-linen text-muted'
                        }`}
                      >
                        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                      </div>
                      {idx < ORDER_STAGES.length - 1 && (
                        <div className={`w-0.5 h-6 ${done ? 'bg-forest/40' : 'bg-border'}`} />
                      )}
                    </div>
                    <div className="pb-2">
                      <p className={`text-sm font-semibold ${done ? 'text-forest' : 'text-muted'}`}>
                        {st.labelFr}
                      </p>
                      {entry && (
                        <p className="text-xs text-muted">
                          {formatDateTime(entry.timestamp)}
                          {entry.note ? ` — ${entry.note}` : ''}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-cream border border-border text-xs">
              <div>
                <span className="text-muted block">Préparation</span>
                <span className="font-semibold text-charcoal">{selected.processingRequirement}</span>
              </div>
              <div>
                <span className="text-muted block">Poids mesuré</span>
                <span className="font-semibold text-charcoal">
                  {selected.actualTotalWeightKg
                    ? `${selected.actualTotalWeightKg} kg`
                    : `~${(selected.quantity * selected.estimatedAvgWeightKg).toFixed(0)} kg (est.)`}
                </span>
              </div>
              <div>
                <span className="text-muted block">Paiement</span>
                <span className="font-semibold text-forest">
                  {selected.paymentRef || 'En attente'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Simulated Payment Modal */}
      <Modal
        open={Boolean(payingOrder)}
        onClose={() => setPayingOrder(null)}
        title="Paiement mobile (Simulation)"
        subtitle={payingOrder ? `${payingOrder.id} · ${formatFCFA(payingOrder.totalAmount)}` : ''}
        maxWidth="sm"
      >
        {payingOrder && (
          <form onSubmit={handlePay} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMethod('wave')}
                className={`p-3.5 rounded-xl border text-left ${
                  method === 'wave' ? 'border-info bg-info/10' : 'border-border bg-white'
                }`}
              >
                <p className="font-bold text-sm text-forest">Wave</p>
                <p className="text-[11px] text-muted">Mobile Money</p>
              </button>
              <button
                type="button"
                onClick={() => setMethod('orange_money')}
                className={`p-3.5 rounded-xl border text-left ${
                  method === 'orange_money'
                    ? 'border-warning bg-warning/10'
                    : 'border-border bg-white'
                }`}
              >
                <p className="font-bold text-sm text-forest">Orange Money</p>
                <p className="text-[11px] text-muted">Mobile Money</p>
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Numéro de téléphone (Démo)
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-border rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <p className="text-[11px] text-muted">
              Prototype frontend : aucune transaction financière réelle n’est effectuée.
            </p>
            <Button type="submit" fullWidth size="lg" disabled={processingPay}>
              {processingPay
                ? 'Traitement simulé...'
                : `Confirmer ${formatFCFA(payingOrder.totalAmount)}`}
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
};
