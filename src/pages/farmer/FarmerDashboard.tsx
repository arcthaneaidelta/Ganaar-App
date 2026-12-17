import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Package,
  Handshake,
  ShoppingBag,
  TrendingUp,
  ArrowRight,
  MapPin,
  Scale,
  Clock,
} from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button } from '@/components/ui/Primitives';
import { formatDateTime, formatFCFA, getStageLabel } from '@/utils/format';

export const FarmerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { users, batches, offers, orders, marketPrices } = useGanaar();
  const farmer = users.farmer;

  const myBatches = batches.filter((b) => b.farmerId === farmer.id);
  const totalBirds = myBatches.reduce((sum, b) => sum + b.availableQuantity, 0);
  const activeBatches = myBatches.filter((b) => b.status !== 'unavailable').length;
  const pendingOffers = offers.filter(
    (o) => o.farmerId === farmer.id && (o.status === 'pending' || o.status === 'countered')
  ).length;
  const myOrders = orders.filter((o) => o.farmerId === farmer.id);
  const activeOrders = myOrders.filter((o) => o.stage !== 'delivered' && o.stage !== 'cancelled').length;
  const estimatedValue = myBatches.reduce(
    (sum, b) => sum + b.availableQuantity * b.avgWeightKg * b.pricePerKg,
    0
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-sage font-semibold mb-1">
            Espace Producteur · {farmer.organization}
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-forest">
            Bonjour, {farmer.name.split(' ')[0]}.
          </h1>
          <p className="text-sm text-muted mt-1">Voici votre activité aujourd'hui.</p>
        </div>
        <Button size="lg" onClick={() => navigate('/farmer/batches/new')}>
          <PlusCircle className="w-5 h-5" />
          Ajouter un nouveau lot
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {[
          { label: 'Volailles disponibles', value: `${totalBirds}`, sub: 'sujets en stock', icon: Package },
          { label: 'Lots actifs', value: `${activeBatches}`, sub: `sur ${myBatches.length} publiés`, icon: TrendingUp },
          { label: 'Offres en attente', value: `${pendingOffers}`, sub: 'à traiter', icon: Handshake },
          { label: 'Commandes actives', value: `${activeOrders}`, sub: 'en cours de suivi', icon: ShoppingBag },
          {
            label: 'Valeur estimée',
            value: formatFCFA(estimatedValue),
            sub: 'stock disponible',
            icon: Scale,
            wide: true,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className={`bg-white border border-border rounded-2xl p-4 sm:p-5 shadow-soft ${
                kpi.wide ? 'col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted font-medium">{kpi.label}</span>
                <Icon className="w-4 h-4 text-sand-dark" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-forest truncate">{kpi.value}</p>
              <p className="text-[11px] text-muted mt-1">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Latest Listings */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-forest">Vos derniers lots</h2>
            <Link
              to="/farmer/batches"
              className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
            >
              Gérer tous les lots <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {myBatches.slice(0, 4).map((b) => (
              <div
                key={b.id}
                className="bg-white border border-border rounded-2xl overflow-hidden shadow-soft flex flex-col"
              >
                <div className="h-36 relative bg-linen">
                  <img src={b.image} alt={b.name} className="w-full h-full object-cover" />
                  <div className="absolute top-2.5 left-2.5">
                    <Badge variant="forest" className="!bg-white/95">
                      {b.type}
                    </Badge>
                  </div>
                  <div className="absolute top-2.5 right-2.5">
                    <Badge
                      variant={
                        b.status === 'available'
                          ? 'success'
                          : b.status === 'low'
                            ? 'warning'
                            : 'neutral'
                      }
                      className="!bg-white/95"
                    >
                      {b.availableQuantity} sujets
                    </Badge>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-muted flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-sand-dark" />
                      {b.location} · <span className="font-mono">{b.id}</span>
                    </p>
                    <h3 className="font-semibold text-forest mt-1">{b.name}</h3>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                    <span className="text-sm font-bold text-forest">
                      {formatFCFA(b.pricePerKg)}/kg
                    </span>
                    <span className="text-xs text-muted">{b.avgWeightKg} kg moy.</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Market Prices + Activity */}
        <div className="lg:col-span-4 space-y-6">
          {/* Market Price Widget */}
          <div className="bg-white border border-border rounded-2xl p-5 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-forest">Cours du marché (Démo)</h3>
              <span className="text-[10px] uppercase tracking-wider text-muted">FCFA/kg</span>
            </div>
            <div className="space-y-3">
              {marketPrices.map((mp) => (
                <div
                  key={mp.id}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-charcoal">{mp.type}</p>
                    <p className="text-[11px] text-muted">{mp.availableStock} sujets sur le marché</p>
                  </div>
                  <span className="text-sm font-bold text-forest">{formatFCFA(mp.pricePerKg)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity Timeline */}
          <div className="bg-white border border-border rounded-2xl p-5 shadow-soft">
            <h3 className="text-sm font-semibold text-forest mb-4">Activité récente</h3>
            <div className="space-y-4">
              {myOrders.slice(0, 3).map((o) => (
                <div key={o.id} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full bg-ivory flex items-center justify-center text-forest shrink-0 mt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-charcoal">
                      {o.id} · {getStageLabel(o.stage)}
                    </p>
                    <p className="text-xs text-muted truncate">
                      {o.buyerName} — {o.quantity} sujets
                    </p>
                    <p className="text-[10px] text-muted mt-0.5">{formatDateTime(o.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
