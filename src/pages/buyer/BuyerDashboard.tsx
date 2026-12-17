import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Handshake,
  Package,
  Truck,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button } from '@/components/ui/Primitives';
import { formatFCFA, getStageLabel } from '@/utils/format';

export const BuyerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { users, batches, orders, offers, marketPrices } = useGanaar();
  const buyer = users.buyer;
  const [search, setSearch] = useState('');

  const activeOrders = orders.filter((o) => o.stage !== 'delivered' && o.stage !== 'cancelled');
  const pendingNegs = offers.filter((o) => o.status === 'pending' || o.status === 'countered');
  const totalPurchasedBirds = orders.reduce((s, o) => s + o.quantity, 0);
  const recommended = batches.filter((b) => b.status !== 'unavailable').slice(0, 3);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/buyer/marketplace?q=${encodeURIComponent(search)}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-sage font-semibold mb-1">
            Espace Acheteur B2B · {buyer.organization}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-forest">
            Bonjour, {buyer.name.split(' ')[0]}.
          </h1>
          <p className="text-sm text-muted mt-1">Votre approvisionnement, en un seul endroit.</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher poulet de chair, Thiès..."
              className="w-full bg-white border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
          </div>
          <Button type="submit">Rechercher</Button>
        </form>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Commandes actives', value: `${activeOrders.length}`, icon: ShoppingBag },
          { label: 'Négociations en cours', value: `${pendingNegs.length}`, icon: Handshake },
          { label: 'Volume commandé', value: `${totalPurchasedBirds} sujets`, icon: Package },
          { label: 'Livraisons prévues', value: `${activeOrders.length}`, icon: Truck },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-white border border-border rounded-2xl p-5 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted font-medium">{kpi.label}</span>
                <Icon className="w-4 h-4 text-sand-dark" />
              </div>
              <p className="text-2xl font-bold text-forest">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Recommended Batches */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-forest">Lots recommandés</h2>
          <Link
            to="/buyer/marketplace"
            className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
          >
            Ouvrir le marché <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommended.map((b) => (
            <Link
              key={b.id}
              to={`/marketplace/${b.id}`}
              className="group bg-white border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated hover:border-forest/30 transition-all"
            >
              <div className="aspect-[16/10] bg-linen relative overflow-hidden">
                <img
                  src={b.image}
                  alt={b.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <Badge variant="forest" className="absolute top-3 left-3 !bg-white/95">
                  {b.type}
                </Badge>
              </div>
              <div className="p-4">
                <p className="text-xs text-muted flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-sand-dark" />
                  {b.farmerName} · {b.location}
                </p>
                <h3 className="font-semibold text-forest mt-1">{b.name}</h3>
                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                  <span className="font-bold text-forest">{formatFCFA(b.pricePerKg)}/kg</span>
                  <span className="text-xs text-muted">{b.availableQuantity} sujets</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Orders + Compact Prices */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-border rounded-2xl p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-forest">Commandes récentes</h3>
            <Link to="/buyer/orders" className="text-xs font-semibold text-forest hover:underline">
              Tout voir
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted">
                  <th className="pb-2.5 font-medium">Commande</th>
                  <th className="pb-2.5 font-medium">Lot</th>
                  <th className="pb-2.5 font-medium">Statut</th>
                  <th className="pb-2.5 font-medium text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-ivory/40">
                    <td className="py-3 font-mono text-xs font-semibold text-forest">{o.id}</td>
                    <td className="py-3">
                      <p className="font-medium text-charcoal">{o.batchName}</p>
                      <p className="text-xs text-muted">{o.quantity} sujets</p>
                    </td>
                    <td className="py-3">
                      <Badge variant={o.stage === 'delivered' ? 'success' : 'info'}>
                        {getStageLabel(o.stage)}
                      </Badge>
                    </td>
                    <td className="py-3 text-right font-semibold text-forest">
                      {formatFCFA(o.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 bg-white border border-border rounded-2xl p-5 shadow-soft">
          <h3 className="text-base font-semibold text-forest mb-4">Aperçu des cours (Démo)</h3>
          <div className="space-y-3">
            {marketPrices.map((mp) => (
              <div
                key={mp.id}
                className="flex items-center justify-between py-2.5 border-b border-border last:border-0"
              >
                <div>
                  <p className="text-sm font-medium text-charcoal">{mp.type}</p>
                  <p className="text-xs text-muted">{mp.availableStock} sujets</p>
                </div>
                <span className="text-sm font-bold text-forest">{formatFCFA(mp.pricePerKg)}/kg</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
