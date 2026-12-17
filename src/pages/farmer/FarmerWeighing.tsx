import React, { useState } from 'react';
import { Scale, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Button, Badge } from '@/components/ui/Primitives';
import { formatDateTime, formatFCFA, formatWeight } from '@/utils/format';

export const FarmerWeighing: React.FC = () => {
  const { users, batches, weighingRecords, addWeighingRecord } = useGanaar();
  const myBatches = batches.filter((b) => b.farmerId === users.farmer.id);

  const [selectedBatchId, setSelectedBatchId] = useState(myBatches[0]?.id || batches[0]?.id || '');
  const [weights, setWeights] = useState<number[]>([1.82, 1.79, 1.88]);
  const [inputWeight, setInputWeight] = useState('1.85');

  const selectedBatch = batches.find((b) => b.id === selectedBatchId) || batches[0];
  const totalWeight = weights.reduce((s, w) => s + w, 0);
  const avgWeight = weights.length > 0 ? totalWeight / weights.length : 0;
  const estimatedBatchValue = selectedBatch
    ? selectedBatch.availableQuantity * avgWeight * selectedBatch.pricePerKg
    : 0;

  const addWeight = (val: number) => {
    if (val > 0.3 && val < 8) {
      setWeights((prev) => [...prev, Number(val.toFixed(2))]);
    }
  };

  const handleSave = () => {
    if (!selectedBatch || weights.length === 0) return;
    addWeighingRecord({
      batchId: selectedBatch.id,
      batchName: selectedBatch.name,
      birdCount: weights.length,
      weightsKg: weights,
      totalWeightKg: Number(totalWeight.toFixed(2)),
      avgWeightKg: Number(avgWeight.toFixed(2)),
      estimatedValue: Math.round(totalWeight * selectedBatch.pricePerKg),
      recordedByRole: 'farmer',
    });
    setWeights([]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">Outil de pesée mobile</h1>
        <p className="text-sm text-muted mt-1">
          Enregistrez des pesées échantillons pour calculer automatiquement le poids moyen et la valeur de votre lot.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Interactive Scale */}
        <div className="lg:col-span-7 bg-white border border-border rounded-3xl p-6 shadow-soft space-y-6">
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-2">Lot concerné</label>
            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="w-full bg-cream border border-border rounded-xl px-4 py-3 text-sm font-semibold text-forest"
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} — {b.name} ({b.availableQuantity} sujets)
                </option>
              ))}
            </select>
          </div>

          {/* Live Readout */}
          <div className="grid grid-cols-3 gap-3 bg-forest text-ivory rounded-2xl p-5 text-center">
            <div>
              <p className="text-[11px] text-ivory/70">Sujets pesés</p>
              <p className="text-2xl font-bold mt-0.5">{weights.length}</p>
            </div>
            <div className="border-x border-ivory/15">
              <p className="text-[11px] text-ivory/70">Poids total</p>
              <p className="text-2xl font-bold mt-0.5">{formatWeight(totalWeight)}</p>
            </div>
            <div>
              <p className="text-[11px] text-ivory/70">Poids moyen</p>
              <p className="text-2xl font-bold text-sand-light mt-0.5">
                {formatWeight(avgWeight)}
              </p>
            </div>
          </div>

          {/* Quick Weight Entry */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-charcoal">
              Ajouter une pesée individuelle (kg)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.05"
                min="0.5"
                max="6"
                value={inputWeight}
                onChange={(e) => setInputWeight(e.target.value)}
                className="flex-1 bg-cream border border-border rounded-xl px-4 py-3 text-xl font-bold text-forest text-center"
              />
              <Button
                size="lg"
                onClick={() => addWeight(parseFloat(inputWeight))}
                className="px-6"
              >
                <Plus className="w-5 h-5" />
                Ajouter
              </Button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1.5, 1.75, 1.9, 2.1].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => addWeight(preset)}
                  className="py-2.5 rounded-xl bg-ivory border border-border hover:border-forest text-sm font-semibold text-forest transition-colors"
                >
                  +{preset} kg
                </button>
              ))}
            </div>
          </div>

          {/* Recorded pills */}
          {weights.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted mb-2">Pesées en cours</p>
              <div className="flex flex-wrap gap-2">
                {weights.map((w, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-linen text-xs font-semibold text-forest"
                  >
                    #{idx + 1} · {w.toFixed(2)} kg
                    <button
                      onClick={() => setWeights((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-muted hover:text-error"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted">Valeur estimée du lot entier</p>
              <p className="text-lg font-bold text-forest">{formatFCFA(estimatedBatchValue)}</p>
            </div>
            <Button disabled={weights.length === 0} onClick={handleSave} size="lg">
              <CheckCircle2 className="w-4 h-4" />
              Enregistrer la pesée
            </Button>
          </div>
        </div>

        {/* History */}
        <div className="lg:col-span-5 bg-white border border-border rounded-3xl p-6 shadow-soft space-y-4">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-sand-dark" />
            <h2 className="text-base font-semibold text-forest">Historique des pesées</h2>
          </div>
          <div className="space-y-3">
            {weighingRecords.map((rec) => (
              <div key={rec.id} className="p-4 rounded-2xl bg-cream/70 border border-border space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-forest">{rec.batchId}</span>
                  <Badge variant="forest">{rec.birdCount} sujets</Badge>
                </div>
                <p className="text-sm font-semibold text-charcoal">{rec.batchName}</p>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Moyenne : {formatWeight(rec.avgWeightKg)}</span>
                  <span>Total : {formatWeight(rec.totalWeightKg)}</span>
                </div>
                <p className="text-[11px] text-muted">{formatDateTime(rec.recordedAt)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
