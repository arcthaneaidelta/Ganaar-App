import React, { useState } from 'react';
import { CheckCircle2, Scale, Factory, Truck, ClipboardCheck, XCircle } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, Modal } from '@/components/ui/Primitives';
import { Order, OrderStage } from '@/types';
import { formatFCFA, getStageLabel } from '@/utils/format';

export const SlaughterhouseOpsPage: React.FC<{
  mode: 'orders' | 'receiving' | 'weighing' | 'processing' | 'reports';
}> = ({ mode }) => {
  const { orders, updateOrderStage } = useGanaar();
  const [weighOrder, setWeighOrder] = useState<Order | null>(null);
  const [totalWeight, setTotalWeight] = useState('180');
  const [inspectionOk, setInspectionOk] = useState(true);

  const titles = {
    orders: {
      title: 'Commandes entrantes',
      sub: 'Acceptez les nouvelles commandes et planifiez leur réception à l’abattoir.',
    },
    receiving: {
      title: 'Réception des lots',
      sub: 'Confirmez l’arrivée physique des volailles depuis les fermes.',
    },
    weighing: {
      title: 'Pesée certifiée & inspection',
      sub: 'Enregistrez le poids réel et validez le contrôle sanitaire avant abattage.',
    },
    processing: {
      title: 'Traitement & expédition',
      sub: 'Mettez à jour l’avancement : abattage, préparation, mise à disposition et livraison.',
    },
    reports: {
      title: 'Rapports & commandes terminées',
      sub: 'Synthèse des lots traités et volumes livrés (données de démonstration).',
    },
  };

  const filtered = orders.filter((o) => {
    if (mode === 'orders') return o.stage === 'placed' || o.stage === 'farmer_confirmed';
    if (mode === 'receiving') return o.stage === 'farmer_confirmed' || o.stage === 'received';
    if (mode === 'weighing') return o.stage === 'received' || o.stage === 'weighed';
    if (mode === 'processing')
      return o.stage === 'weighed' || o.stage === 'processing' || o.stage === 'prepared' || o.stage === 'ready';
    if (mode === 'reports') return o.stage === 'delivered' || o.stage === 'ready';
    return true;
  });

  const listToDisplay = filtered.length > 0 ? filtered : orders;

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weighOrder) return;
    const total = Number(totalWeight);
    const avg = Number((total / weighOrder.quantity).toFixed(2));
    updateOrderStage(
      weighOrder.id,
      'weighed',
      `${total} kg total (${avg} kg/sujet)${inspectionOk ? ' · Inspection OK' : ''}`,
      {
        actualTotalWeightKg: total,
        actualAvgWeightKg: avg,
        inspectionCompleted: inspectionOk,
      }
    );
    setWeighOrder(null);
  };

  const nextActionFor = (order: Order): { label: string; stage: OrderStage; icon: React.ReactNode } | null => {
    switch (order.stage) {
      case 'placed':
        return { label: 'Accepter & confirmer', stage: 'farmer_confirmed', icon: <CheckCircle2 className="w-4 h-4" /> };
      case 'farmer_confirmed':
        return { label: 'Confirmer réception lot', stage: 'received', icon: <ClipboardCheck className="w-4 h-4" /> };
      case 'weighed':
        return { label: 'Démarrer abattage', stage: 'processing', icon: <Factory className="w-4 h-4" /> };
      case 'processing':
        return { label: 'Marquer préparée', stage: 'prepared', icon: <CheckCircle2 className="w-4 h-4" /> };
      case 'prepared':
        return { label: 'Commande prête', stage: 'ready', icon: <CheckCircle2 className="w-4 h-4" /> };
      case 'ready':
        return { label: 'Marquer livrée', stage: 'delivered', icon: <Truck className="w-4 h-4" /> };
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">{titles[mode].title}</h1>
        <p className="text-sm text-muted mt-1">{titles[mode].sub}</p>
      </div>

      <div className="space-y-4">
        {listToDisplay.map((order) => {
          const next = nextActionFor(order);
          return (
            <div
              key={order.id}
              className="bg-white border border-border rounded-2xl p-5 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-forest">{order.id}</span>
                  <Badge variant={order.stage === 'delivered' ? 'success' : 'info'}>
                    {getStageLabel(order.stage)}
                  </Badge>
                  <Badge variant="neutral">{order.processingRequirement}</Badge>
                </div>
                <h3 className="font-semibold text-charcoal">
                  {order.quantity} {order.poultryType} — {order.farmerName} ({order.farmerLocation}) →{' '}
                  <span className="text-forest">{order.buyerName}</span>
                </h3>
                <p className="text-xs text-muted">
                  Poids :{' '}
                  {order.actualTotalWeightKg
                    ? `${order.actualTotalWeightKg} kg mesuré (${order.actualAvgWeightKg} kg moy.)`
                    : `~${(order.quantity * order.estimatedAvgWeightKg).toFixed(0)} kg estimé`}{' '}
                  · Valeur : {formatFCFA(order.totalAmount)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {order.stage === 'received' && (
                  <Button
                    size="sm"
                    variant="sand"
                    onClick={() => {
                      setWeighOrder(order);
                      setTotalWeight(String(Math.round(order.quantity * order.estimatedAvgWeightKg)));
                    }}
                  >
                    <Scale className="w-4 h-4" />
                    Peser & inspecter
                  </Button>
                )}
                {next && (
                  <Button
                    size="sm"
                    onClick={() => updateOrderStage(order.id, next.stage)}
                  >
                    {next.icon}
                    {next.label}
                  </Button>
                )}
                {order.stage === 'placed' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="!text-error"
                    onClick={() => updateOrderStage(order.id, 'cancelled', 'Refusée par opérateur')}
                  >
                    <XCircle className="w-4 h-4" />
                    Refuser
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Weighing & Inspection Modal */}
      <Modal
        open={Boolean(weighOrder)}
        onClose={() => setWeighOrder(null)}
        title={`Pesée certifiée — ${weighOrder?.id}`}
        subtitle={weighOrder ? `${weighOrder.quantity} sujets · ${weighOrder.farmerName}` : ''}
        maxWidth="sm"
      >
        {weighOrder && (
          <form onSubmit={handleSaveWeight} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Poids total mesuré (kg)
              </label>
              <input
                type="number"
                step="0.5"
                min={1}
                required
                value={totalWeight}
                onChange={(e) => setTotalWeight(e.target.value)}
                className="w-full bg-white border border-border rounded-xl px-4 py-3 text-xl font-bold text-forest"
              />
              <p className="text-xs text-muted mt-1.5">
                Poids moyen calculé :{' '}
                <span className="font-semibold text-forest">
                  {(Number(totalWeight) / weighOrder.quantity).toFixed(2)} kg / sujet
                </span>
              </p>
            </div>
            <label className="flex items-center gap-2.5 text-sm text-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={inspectionOk}
                onChange={(e) => setInspectionOk(e.target.checked)}
              />
              Inspection sanitaire et conformité validées
            </label>
            <Button type="submit" fullWidth size="lg">
              Valider la pesée
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
};
