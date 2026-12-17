import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Button, Badge } from '@/components/ui/Primitives';
import { PoultryType } from '@/types';
import { formatFCFA, getPoultryImage } from '@/utils/format';

const STEPS = [
  'Volaille',
  'Quantité & poids',
  'Tarification',
  'Lieu & date',
  'Aperçu',
];

export const AddBatchPage: React.FC = () => {
  const navigate = useNavigate();
  const { addBatch, users } = useGanaar();

  const [step, setStep] = useState(0);
  const [publishedId, setPublishedId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: 'Lot Chair Fermier — Thiès',
    type: 'Poulet de chair' as PoultryType,
    quantity: 300,
    avgWeightKg: 1.85,
    pricePerKg: 2800,
    location: users.farmer.location || 'Thiès',
    availabilityDate: '2026-12-20',
    description:
      'Lot élevé avec suivi sanitaire régulier, alimentation naturelle et calibrage homogène.',
  });

  const totalWeight = form.quantity * form.avgWeightKg;
  const estimatedValue = totalWeight * form.pricePerKg;

  const canNext = () => {
    if (step === 0) return form.name.trim().length >= 3;
    if (step === 1) return form.quantity >= 10 && form.avgWeightKg >= 0.5;
    if (step === 2) return form.pricePerKg >= 1000;
    if (step === 3) return form.location.trim().length >= 2 && Boolean(form.availabilityDate);
    return true;
  };

  const handlePublish = () => {
    const created = addBatch({
      name: form.name,
      type: form.type,
      quantity: form.quantity,
      availableQuantity: form.quantity,
      avgWeightKg: form.avgWeightKg,
      pricePerKg: form.pricePerKg,
      location: form.location,
      availabilityDate: form.availabilityDate,
      description: form.description,
      image: getPoultryImage(form.type),
    });
    setPublishedId(created.id);
  };

  if (publishedId) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-border rounded-3xl p-8 sm:p-10 text-center shadow-soft my-6">
        <div className="w-16 h-16 rounded-2xl bg-success/15 text-success flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <Badge variant="success" className="mb-3">Lot publié · {publishedId}</Badge>
        <h1 className="font-editorial text-3xl text-forest mb-2">Votre lot est en ligne !</h1>
        <p className="text-sm text-muted mb-7 leading-relaxed">
          Le lot <span className="font-semibold text-charcoal">{form.name}</span> ({form.quantity}{' '}
          sujets) est maintenant visible dans votre gestion des lots et sur le marché acheteur.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button onClick={() => navigate('/farmer/batches')}>Voir mes lots</Button>
          <Button variant="outline" onClick={() => navigate(`/marketplace/${publishedId}`)}>
            Voir sur le marché
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button
          onClick={() => navigate('/farmer/batches')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-forest mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour à mes lots
        </button>
        <h1 className="font-editorial text-3xl text-forest">Publier un nouveau lot</h1>
      </div>

      {/* Stepper */}
      <div className="bg-white border border-border rounded-2xl p-4 shadow-soft">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {STEPS.map((label, idx) => (
            <div key={label} className="flex items-center gap-2 shrink-0">
              <div
                className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                  idx < step
                    ? 'bg-success text-white'
                    : idx === step
                      ? 'bg-forest text-ivory'
                      : 'bg-linen text-muted'
                }`}
              >
                {idx + 1}
              </div>
              <span
                className={`text-xs font-medium hidden sm:inline ${
                  idx === step ? 'text-forest font-semibold' : 'text-muted'
                }`}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white border border-border rounded-3xl p-6 sm:p-8 shadow-soft space-y-6">
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-forest">1. Détails de la volaille</h2>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-2">Type de volaille</label>
              <div className="grid sm:grid-cols-3 gap-3">
                {(['Poulet de chair', 'Poulet local', 'Poulet fermier'] as PoultryType[]).map(
                  (t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setForm({ ...form, type: t })}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        form.type === t
                          ? 'border-forest bg-forest/5 ring-2 ring-forest/20'
                          : 'border-border hover:border-forest/30'
                      }`}
                    >
                      <img
                        src={getPoultryImage(t)}
                        alt={t}
                        className="w-full h-24 object-cover rounded-lg mb-2.5"
                      />
                      <p className="text-sm font-semibold text-forest">{t}</p>
                    </button>
                  )
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Nom du lot</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-cream/60 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Description complémentaire
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full bg-cream/60 border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-forest">2. Quantité et poids estimé</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">
                  Nombre de volailles
                </label>
                <input
                  type="number"
                  min={10}
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  className="w-full bg-cream/60 border border-border rounded-xl px-4 py-3 text-lg font-bold text-forest"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">
                  Poids moyen par sujet (kg)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min={0.5}
                  value={form.avgWeightKg}
                  onChange={(e) => setForm({ ...form, avgWeightKg: Number(e.target.value) })}
                  className="w-full bg-cream/60 border border-border rounded-xl px-4 py-3 text-lg font-bold text-forest"
                />
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-ivory border border-border flex items-center justify-between">
              <span className="text-sm text-muted">Poids total estimé du lot</span>
              <span className="text-xl font-bold text-forest">{totalWeight.toFixed(1)} kg</span>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-forest">3. Tarification</h2>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">
                Prix souhaité par kilogramme (FCFA)
              </label>
              <input
                type="number"
                step={50}
                min={1000}
                value={form.pricePerKg}
                onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })}
                className="w-full bg-cream/60 border border-border rounded-xl px-4 py-3 text-xl font-bold text-forest"
              />
            </div>
            <div className="p-5 rounded-2xl bg-forest text-ivory flex items-center justify-between">
              <div>
                <p className="text-xs text-ivory/70">Valeur totale estimée du lot</p>
                <p className="text-2xl font-bold mt-0.5">{formatFCFA(estimatedValue)}</p>
              </div>
              <Sparkles className="w-6 h-6 text-sand" />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-forest">4. Disponibilité et localisation</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">
                  Région / Ville de la ferme
                </label>
                <select
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full bg-cream/60 border border-border rounded-xl px-4 py-3 text-sm"
                >
                  {['Thiès', 'Dakar', 'Mbour', 'Kaolack', 'Saint-Louis', 'Diourbel'].map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">
                  Date de disponibilité
                </label>
                <input
                  type="date"
                  value={form.availabilityDate}
                  onChange={(e) => setForm({ ...form, availabilityDate: e.target.value })}
                  className="w-full bg-cream/60 border border-border rounded-xl px-4 py-3 text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-forest">5. Aperçu avant publication</h2>
            <div className="rounded-2xl border border-border overflow-hidden bg-cream/50">
              <img
                src={getPoultryImage(form.type)}
                alt={form.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="forest">{form.type}</Badge>
                  <span className="text-xs text-muted">{form.location} · Dispo {form.availabilityDate}</span>
                </div>
                <h3 className="text-lg font-bold text-forest">{form.name}</h3>
                <p className="text-sm text-charcoal/80">{form.description}</p>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-border text-sm">
                  <div>
                    <span className="text-xs text-muted block">Quantité</span>
                    <span className="font-bold text-charcoal">{form.quantity} sujets</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted block">Poids moy.</span>
                    <span className="font-bold text-charcoal">{form.avgWeightKg} kg</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted block">Prix / kg</span>
                    <span className="font-bold text-forest">{formatFCFA(form.pricePerKg)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="w-4 h-4" />
            Précédent
          </Button>
          {step < STEPS.length - 1 ? (
            <Button disabled={!canNext()} onClick={() => setStep((s) => s + 1)}>
              Suivant
              <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handlePublish}>
              <CheckCircle2 className="w-4 h-4" />
              Publier le lot
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
