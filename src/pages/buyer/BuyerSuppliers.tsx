import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ShieldCheck, Phone, ArrowRight } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, Modal } from '@/components/ui/Primitives';
import { UserProfile } from '@/types';

export const BuyerSuppliers: React.FC = () => {
  const { suppliers, batches } = useGanaar();
  const [selected, setSelected] = useState<UserProfile | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">Annuaire des producteurs</h1>
        <p className="text-sm text-muted mt-1">
          Découvrez les fermes partenaires au Sénégal et consultez leurs lots disponibles.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {suppliers.map((s) => {
          const farmerBatches = batches.filter((b) => b.farmerId === s.id);
          return (
            <div
              key={s.id}
              className="bg-white border border-border rounded-2xl p-5 shadow-soft flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <img
                  src={s.avatar}
                  alt={s.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-border shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-forest truncate">{s.name}</h3>
                    {s.verifiedDemo && <ShieldCheck className="w-4 h-4 text-success shrink-0" />}
                  </div>
                  <p className="text-xs font-medium text-charcoal/80">{s.organization}</p>
                  <p className="text-xs text-muted flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-sand-dark" />
                    {s.location} · {s.completedOrdersDemo} commandes démo
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {s.poultryTypes?.map((t) => (
                  <Badge key={t} variant="forest">
                    {t}
                  </Badge>
                ))}
                <Badge variant="neutral">{farmerBatches.length} lot(s) actif(s)</Badge>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <Button size="sm" variant="outline" onClick={() => setSelected(s)}>
                  Voir le profil
                </Button>
                <Link
                  to="/buyer/marketplace"
                  className="text-xs font-semibold text-forest hover:underline inline-flex items-center gap-1"
                >
                  Voir les lots <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name}
        subtitle={selected ? `${selected.organization} · ${selected.location}` : ''}
      >
        {selected && (
          <div className="space-y-4">
            <p className="text-sm text-charcoal/85 leading-relaxed">{selected.bio}</p>
            <div className="p-4 rounded-xl bg-white border border-border text-sm space-y-1.5">
              <p className="flex items-center gap-2 text-charcoal">
                <Phone className="w-4 h-4 text-sand-dark" /> {selected.phone} (Démo)
              </p>
              <p className="text-xs text-muted">Email : {selected.email}</p>
            </div>
            <Button fullWidth onClick={() => setSelected(null)}>
              Fermer
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
