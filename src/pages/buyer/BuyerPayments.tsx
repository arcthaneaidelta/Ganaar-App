import React from 'react';
import { CreditCard } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, EmptyState } from '@/components/ui/Primitives';
import { formatDateTime, formatFCFA } from '@/utils/format';

export const BuyerPayments: React.FC = () => {
  const { payments } = useGanaar();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-3xl text-forest">Historique des paiements</h1>
          <p className="text-sm text-muted mt-1">
            Transactions Wave et Orange Money enregistrées dans la démonstration.
          </p>
        </div>
        <Badge variant="sand">Paiements simulés · Prototype</Badge>
      </div>

      {payments.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="w-6 h-6" />}
          title="Aucun paiement enregistré"
          description="Vos reçus Wave et Orange Money apparaîtront ici après règlement d’une commande."
        />
      ) : (
        <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-cream border-b border-border text-xs text-muted">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Référence</th>
                  <th className="px-5 py-3.5 font-semibold">Commande</th>
                  <th className="px-5 py-3.5 font-semibold">Méthode</th>
                  <th className="px-5 py-3.5 font-semibold">Date</th>
                  <th className="px-5 py-3.5 font-semibold">Statut</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-forest">
                      {p.reference}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-charcoal">{p.orderId}</td>
                    <td className="px-5 py-4">
                      <Badge variant={p.method === 'wave' ? 'info' : 'warning'}>
                        {p.method === 'wave' ? 'Wave' : 'Orange Money'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">{formatDateTime(p.createdAt)}</td>
                    <td className="px-5 py-4">
                      <Badge variant={p.status === 'paid' ? 'success' : 'warning'}>
                        {p.status === 'paid' ? 'Réussi' : 'En attente'}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-forest">
                      {formatFCFA(p.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
