import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Inbox, Factory, CheckCircle2, Scale, ArrowRight } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge } from '@/components/ui/Primitives';
import { getStageLabel } from '@/utils/format';

const DAILY_VOLUME = [
  { day: 'Lun', birds: 240 },
  { day: 'Mar', birds: 310 },
  { day: 'Mer', birds: 280 },
  { day: 'Jeu', birds: 390 },
  { day: 'Ven', birds: 460 },
  { day: 'Sam', birds: 520 },
  { day: 'Dim', birds: 190 },
];

export const SlaughterhouseDashboard: React.FC = () => {
  const { users, orders } = useGanaar();
  const ops = users.slaughterhouse;

  const incoming = orders.filter((o) => o.stage === 'placed' || o.stage === 'farmer_confirmed');
  const inProgress = orders.filter(
    (o) => o.stage === 'received' || o.stage === 'weighed' || o.stage === 'processing' || o.stage === 'prepared'
  );
  const completed = orders.filter((o) => o.stage === 'ready' || o.stage === 'delivered');
  const scheduledBirds = orders
    .filter((o) => o.stage !== 'delivered' && o.stage !== 'cancelled')
    .reduce((s, o) => s + o.quantity, 0);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-sage font-semibold mb-1">
          Opérations Abattoir · {ops.organization}
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl text-forest">
          Tableau de bord opérationnel
        </h1>
        <p className="text-sm text-muted mt-1">
          Supervision des réceptions, pesées certifiées et chaînes d’abattage.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Commandes entrantes', value: `${incoming.length}`, icon: Inbox },
          { label: 'Sujets planifiés', value: `${scheduledBirds}`, icon: Scale },
          { label: 'En traitement', value: `${inProgress.length}`, icon: Factory },
          { label: 'Terminées / Prêtes', value: `${completed.length}`, icon: CheckCircle2 },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="bg-white border border-border rounded-2xl p-5 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted font-medium">{k.label}</span>
                <Icon className="w-4 h-4 text-sand-dark" />
              </div>
              <p className="text-2xl font-bold text-forest">{k.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Daily Processing Chart */}
        <div className="lg:col-span-7 bg-white border border-border rounded-2xl p-5 shadow-soft">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-forest">Volume journalier traité (Démo)</h2>
              <p className="text-xs text-muted">Nombre de volailles traitées par jour</p>
            </div>
            <Badge variant="sand">Semaine en cours</Badge>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DAILY_VOLUME}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D5" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#85877F' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#85877F' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF8F2',
                    borderColor: '#E5E0D5',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="birds" fill="#253D32" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Processing Queue */}
        <div className="lg:col-span-5 bg-white border border-border rounded-2xl p-5 shadow-soft flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-forest">File de traitement</h2>
              <Link
                to="/slaughterhouse/processing"
                className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
              >
                Gérer <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {orders.slice(0, 4).map((o) => (
                <div
                  key={o.id}
                  className="p-3.5 rounded-xl bg-cream/70 border border-border flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-forest">{o.id}</p>
                    <p className="text-sm font-medium text-charcoal truncate">
                      {o.quantity} {o.poultryType} · {o.buyerName}
                    </p>
                  </div>
                  <Badge variant={o.stage === 'delivered' ? 'success' : 'info'}>
                    {getStageLabel(o.stage)}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
