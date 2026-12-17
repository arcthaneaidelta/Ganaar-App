import React, { useState } from 'react';
import { ShoppingBag, CheckCircle2, Clock } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, EmptyState, Modal } from '@/components/ui/Primitives';
import { Order } from '@/types';
import { formatDateTime, formatFCFA, getStageLabel } from '@/utils/format';

export const FarmerOrders: React.FC = () => {
  const { orders, updateOrderStage } = useGanaar();
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = orders.filter((o) => {
    if (filter === 'active') return o.stage !== 'delivered' && o.stage !== 'cancelled';
    if (filter === 'completed') return o.stage === 'delivered';
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-forest">Commandes reçues</h1>
          <p className="text-sm text-muted mt-1">
            Confirmez les nouvelles commandes et suivez leur traitement à l’abattoir.
          </p>
        </div>
        <div className="flex gap-1.5">
          {(
            [
              ['all', 'Toutes'],
              ['active', 'En cours'],
              ['completed', 'Terminées'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border ${
                filter === val
                  ? 'bg-forest text-ivory border-forest'
                  : 'bg-white text-charcoal border-border hover:bg-linen'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="w-6 h-6" />}
          title="Aucune commande dans cette catégorie"
          description="Les commandes passées par les acheteurs apparaîtront ici."
        />
      ) : (
        <div className="space-y-3.5">
          {filtered.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-border rounded-2xl p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-forest">{order.id}</span>
                  <Badge variant={order.stage === 'delivered' ? 'success' : 'info'}>
                    {getStageLabel(order.stage)}
                  </Badge>
                  <Badge variant={order.paymentStatus === 'paid' ? 'success' : 'warning'}>
                    {order.paymentStatus === 'paid' ? 'Payée' : 'Paiement en attente'}
                  </Badge>
                </div>
                <h3 className="font-semibold text-charcoal">
                  {order.buyerName} — {order.batchName}
                </h3>
                <p className="text-xs text-muted">
                  {order.quantity} sujets · {formatFCFA(order.pricePerKg)}/kg · Total :{' '}
                  <span className="font-semibold text-forest">{formatFCFA(order.totalAmount)}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {order.stage === 'placed' && (
                  <Button
                    size="sm"
                    onClick={() =>
                      updateOrderStage(order.id, 'farmer_confirmed', 'Lot prêt pour enlèvement')
                    }
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Confirmer la commande
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => setSelectedOrder(order)}>
                  Voir le suivi
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Suivi de ${selectedOrder.id}` : ''}
        subtitle={selectedOrder ? `${selectedOrder.buyerName} · ${selectedOrder.slaughterhouseName}` : ''}
        maxWidth="md"
      >
        {selectedOrder && (
          <div className="space-y-5">
            <div className="space-y-3">
              {selectedOrder.timeline.map((entry, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-forest text-ivory flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-3 h-3" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-forest">{entry.label}</p>
                    <p className="text-xs text-muted">{formatDateTime(entry.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
