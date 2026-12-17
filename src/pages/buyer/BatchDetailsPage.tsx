import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Scale,
  Calendar,
  ShieldCheck,
  Handshake,
  ShoppingBag,
  CheckCircle2,
} from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, Modal } from '@/components/ui/Primitives';
import { PaymentMethod } from '@/types';
import { formatFCFA } from '@/utils/format';

export const BatchDetailsPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { batches, createOffer, createOrder, users } = useGanaar();
  const batch = batches.find((b) => b.id === id);

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [negModalOpen, setNegModalOpen] = useState(false);

  // Order state
  const [orderQty, setOrderQty] = useState(50);
  const [processingReq, setProcessingReq] = useState('Entier vidé — prêt à cuire');
  const [slaughterhouse, setSlaughterhouse] = useState('Abattoir Central de Diamniadio');
  const [deliveryMethod, setDeliveryMethod] = useState('Livraison frigorifique');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wave');
  const [payNow, setPayNow] = useState(true);
  const [payPhone, setPayPhone] = useState(users.buyer.phone);

  // Negotiation state
  const [negQty, setNegQty] = useState(100);
  const [negPrice, setNegPrice] = useState(batch ? Math.max(1500, batch.pricePerKg - 150) : 2650);
  const [negMessage, setNegMessage] = useState('');

  if (!batch) {
    return (
      <div className="text-center py-16">
        <p className="text-lg font-semibold text-forest mb-4">Lot introuvable</p>
        <Button onClick={() => navigate('/buyer/marketplace')}>Retour au marché</Button>
      </div>
    );
  }

  const orderTotal = Math.round(orderQty * batch.avgWeightKg * batch.pricePerKg);
  const similar = batches.filter((b) => b.id !== batch.id && b.status !== 'unavailable').slice(0, 3);

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    createOrder({
      batchId: batch.id,
      quantity: Math.min(orderQty, batch.availableQuantity),
      pricePerKg: batch.pricePerKg,
      processingRequirement: processingReq,
      slaughterhouseName: slaughterhouse,
      deliveryMethod,
      paymentMethod: payNow ? paymentMethod : undefined,
      paidNow: payNow,
      paymentPhone: payPhone,
    });
    setOrderModalOpen(false);
    navigate('/buyer/orders');
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    createOffer({
      batchId: batch.id,
      requestedQuantity: negQty,
      pricePerKg: negPrice,
      message: negMessage,
    });
    setNegModalOpen(false);
    navigate('/buyer/negotiations');
  };

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-forest"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Retour au marché
      </button>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Image */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-border bg-linen shadow-soft">
            <img src={batch.image} alt={batch.name} className="w-full h-full object-cover" />
          </div>
          <div className="bg-white border border-border rounded-2xl p-6 shadow-soft">
            <h3 className="text-sm font-semibold text-forest mb-2">Description du lot</h3>
            <p className="text-sm text-charcoal/80 leading-relaxed">{batch.description}</p>
          </div>
        </div>

        {/* Right Info & Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-border rounded-3xl p-6 shadow-soft space-y-5">
            <div className="flex items-center justify-between">
              <Badge variant="forest">{batch.type}</Badge>
              <span className="font-mono text-xs text-muted">{batch.id}</span>
            </div>

            <div>
              <h1 className="font-editorial text-3xl text-forest leading-tight">{batch.name}</h1>
              <p className="text-sm text-muted flex items-center gap-1.5 mt-2">
                <MapPin className="w-4 h-4 text-sand-dark" />
                {batch.farmerName} · {batch.location}
              </p>
              {batch.verifiedDemo && (
                <p className="inline-flex items-center gap-1.5 text-xs text-success font-medium mt-2">
                  <ShieldCheck className="w-4 h-4" />
                  Producteur vérifié (statut démo)
                </p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-ivory border border-border flex items-end justify-between">
              <div>
                <p className="text-xs text-muted">Prix affiché</p>
                <p className="text-2xl font-bold text-forest">
                  {formatFCFA(batch.pricePerKg)}
                  <span className="text-sm font-normal text-muted">/kg</span>
                </p>
              </div>
              <div className="text-right text-xs text-muted space-y-0.5">
                <p className="flex items-center justify-end gap-1">
                  <Scale className="w-3.5 h-3.5" /> {batch.avgWeightKg} kg moy.
                </p>
                <p className="flex items-center justify-end gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Dispo {batch.availabilityDate}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center text-xs">
              <div className="p-3 rounded-xl bg-cream border border-border">
                <p className="text-muted">Stock disponible</p>
                <p className="text-base font-bold text-forest mt-0.5">
                  {batch.availableQuantity} sujets
                </p>
              </div>
              <div className="p-3 rounded-xl bg-cream border border-border">
                <p className="text-muted">Poids total estimé</p>
                <p className="text-base font-bold text-forest mt-0.5">
                  {(batch.availableQuantity * batch.avgWeightKg).toFixed(0)} kg
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <Button fullWidth size="lg" onClick={() => setOrderModalOpen(true)}>
                <ShoppingBag className="w-4 h-4" />
                Commander ce lot
              </Button>
              <Button fullWidth size="lg" variant="outline" onClick={() => setNegModalOpen(true)}>
                <Handshake className="w-4 h-4" />
                Négocier le prix
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Similar listings */}
      {similar.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold text-forest">Autres lots disponibles</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {similar.map((b) => (
              <Link
                key={b.id}
                to={`/marketplace/${b.id}`}
                className="bg-white border border-border rounded-2xl p-4 shadow-soft hover:border-forest/30 flex items-center gap-3"
              >
                <img src={b.image} alt={b.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-forest truncate">{b.name}</p>
                  <p className="text-xs text-muted">{b.location}</p>
                  <p className="text-xs font-bold text-forest mt-1">{formatFCFA(b.pricePerKg)}/kg</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Order Modal */}
      <Modal
        open={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        title={`Commander — ${batch.id}`}
        subtitle={`${batch.name} · ${formatFCFA(batch.pricePerKg)}/kg`}
        maxWidth="lg"
      >
        <form onSubmit={handleConfirmOrder} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Quantité (max {batch.availableQuantity})
              </label>
              <input
                type="number"
                min={10}
                max={batch.availableQuantity}
                value={orderQty}
                onChange={(e) => setOrderQty(Number(e.target.value))}
                className="w-full bg-white border border-border rounded-xl px-3.5 py-2.5 text-sm font-bold text-forest"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Préparation à l’abattoir
              </label>
              <select
                value={processingReq}
                onChange={(e) => setProcessingReq(e.target.value)}
                className="w-full bg-white border border-border rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option>Entier vidé — prêt à cuire</option>
                <option>Découpé standard (4 morceaux)</option>
                <option>Prêt à rôtir</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Abattoir</label>
              <select
                value={slaughterhouse}
                onChange={(e) => setSlaughterhouse(e.target.value)}
                className="w-full bg-white border border-border rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option>Abattoir Central de Diamniadio</option>
                <option>Centre d’Abattage de Thiès</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Livraison / Collecte
              </label>
              <select
                value={deliveryMethod}
                onChange={(e) => setDeliveryMethod(e.target.value)}
                className="w-full bg-white border border-border rounded-xl px-3.5 py-2.5 text-sm"
              >
                <option>Livraison frigorifique</option>
                <option>Collecte à l'abattoir</option>
              </select>
            </div>
          </div>

          {/* Simulated Payment Section */}
          <div className="p-4 rounded-2xl bg-white border border-border space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-forest">
                Paiement mobile simulé (Prototype)
              </span>
              <label className="inline-flex items-center gap-2 text-xs text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={payNow}
                  onChange={(e) => setPayNow(e.target.checked)}
                />
                Régler maintenant
              </label>
            </div>

            {payNow && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('wave')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      paymentMethod === 'wave'
                        ? 'border-info bg-info/10 font-semibold text-forest'
                        : 'border-border'
                    }`}
                  >
                    <p className="text-sm font-bold">Wave</p>
                    <p className="text-[11px] text-muted">Paiement simulé</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('orange_money')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      paymentMethod === 'orange_money'
                        ? 'border-warning bg-warning/10 font-semibold text-forest'
                        : 'border-border'
                    }`}
                  >
                    <p className="text-sm font-bold">Orange Money</p>
                    <p className="text-[11px] text-muted">Paiement simulé</p>
                  </button>
                </div>
                <input
                  type="tel"
                  value={payPhone}
                  onChange={(e) => setPayPhone(e.target.value)}
                  placeholder="Numéro mobile de démonstration"
                  className="w-full bg-cream border border-border rounded-xl px-3.5 py-2 text-sm"
                />
              </div>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-forest text-ivory flex items-center justify-between">
            <div>
              <p className="text-xs text-ivory/70">Total estimé ({orderQty} sujets)</p>
              <p className="text-xl font-bold">{formatFCFA(orderTotal)}</p>
            </div>
            <Button type="submit" variant="sand">
              <CheckCircle2 className="w-4 h-4" />
              Confirmer la commande
            </Button>
          </div>
        </form>
      </Modal>

      {/* Negotiation Modal */}
      <Modal
        open={negModalOpen}
        onClose={() => setNegModalOpen(false)}
        title="Proposer un prix au producteur"
        subtitle={`${batch.name} · Prix affiché : ${formatFCFA(batch.pricePerKg)}/kg`}
        maxWidth="md"
      >
        <form onSubmit={handleSubmitOffer} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Quantité</label>
              <input
                type="number"
                min={10}
                max={batch.availableQuantity}
                value={negQty}
                onChange={(e) => setNegQty(Number(e.target.value))}
                className="w-full bg-white border border-border rounded-xl px-3 py-2 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Prix proposé (FCFA/kg)
              </label>
              <input
                type="number"
                step={50}
                min={1000}
                value={negPrice}
                onChange={(e) => setNegPrice(Number(e.target.value))}
                className="w-full bg-white border border-border rounded-xl px-3 py-2 text-sm font-bold text-forest"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1.5">Message</label>
            <textarea
              rows={3}
              value={negMessage}
              onChange={(e) => setNegMessage(e.target.value)}
              placeholder="Précisez vos besoins de livraison ou de volume..."
              className="w-full bg-white border border-border rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <Button type="submit" fullWidth size="lg">
            Envoyer l’offre
          </Button>
        </form>
      </Modal>
    </div>
  );
};
