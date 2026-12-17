import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Edit3,
  Trash2,
  EyeOff,
  Eye,
  Package,
  MapPin,
} from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, ConfirmDialog, EmptyState, Modal } from '@/components/ui/Primitives';
import { Batch } from '@/types';
import { formatFCFA } from '@/utils/format';

export const FarmerBatches: React.FC = () => {
  const navigate = useNavigate();
  const { users, batches, updateBatch, deleteBatch } = useGanaar();
  const myBatches = batches.filter((b) => b.farmerId === users.farmer.id);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'low' | 'unavailable'>('all');
  const [editing, setEditing] = useState<Batch | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = myBatches.filter((b) => {
    const matchQuery =
      !query.trim() ||
      b.name.toLowerCase().includes(query.toLowerCase()) ||
      b.type.toLowerCase().includes(query.toLowerCase()) ||
      b.id.toLowerCase().includes(query.toLowerCase());
    const matchStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchQuery && matchStatus;
  });

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateBatch(editing.id, {
      name: editing.name,
      availableQuantity: Number(editing.availableQuantity),
      avgWeightKg: Number(editing.avgWeightKg),
      pricePerKg: Number(editing.pricePerKg),
      location: editing.location,
      description: editing.description,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-forest">Mes lots de volailles</h1>
          <p className="text-sm text-muted mt-1">
            Gérez vos disponibilités, prix au kilo et informations de ferme.
          </p>
        </div>
        <Button onClick={() => navigate('/farmer/batches/new')}>
          <PlusCircle className="w-4 h-4" />
          Nouveau lot
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher par nom, race ou identifiant..."
            className="w-full bg-white border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              ['all', 'Tous'],
              ['available', 'Disponibles'],
              ['low', 'Stock faible'],
              ['unavailable', 'Indisponibles'],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setStatusFilter(val)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors ${
                statusFilter === val
                  ? 'bg-forest text-ivory border-forest'
                  : 'bg-white text-charcoal border-border hover:bg-linen'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="w-6 h-6" />}
          title="Aucun lot trouvé"
          description="Modifiez vos filtres ou publiez un nouveau lot pour le rendre visible aux acheteurs."
          action={
            <Button onClick={() => navigate('/farmer/batches/new')}>
              <PlusCircle className="w-4 h-4" />
              Ajouter un lot
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((batch) => (
            <div
              key={batch.id}
              className="bg-white border border-border rounded-2xl overflow-hidden shadow-soft flex flex-col sm:flex-row"
            >
              <div className="sm:w-44 h-44 sm:h-auto shrink-0 bg-linen relative">
                <img src={batch.image} alt={batch.name} className="w-full h-full object-cover" />
                <span className="absolute bottom-2 left-2 text-[11px] font-mono bg-forest-deep/85 text-ivory px-2 py-0.5 rounded">
                  {batch.id}
                </span>
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <Badge variant="forest">{batch.type}</Badge>
                    <Badge
                      variant={
                        batch.status === 'available'
                          ? 'success'
                          : batch.status === 'low'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {batch.status === 'available'
                        ? 'Disponible'
                        : batch.status === 'low'
                          ? 'Stock faible'
                          : 'Indisponible'}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-forest text-base">{batch.name}</h3>
                  <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-sand-dark" />
                    {batch.location} · Dispo le {batch.availabilityDate}
                  </p>
                  <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-border text-xs">
                    <div>
                      <span className="text-muted block">Quantité</span>
                      <span className="font-semibold text-charcoal">{batch.availableQuantity}</span>
                    </div>
                    <div>
                      <span className="text-muted block">Poids moy.</span>
                      <span className="font-semibold text-charcoal">{batch.avgWeightKg} kg</span>
                    </div>
                    <div>
                      <span className="text-muted block">Prix / kg</span>
                      <span className="font-bold text-forest">{formatFCFA(batch.pricePerKg)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(batch)}>
                    <Edit3 className="w-3.5 h-3.5" />
                    Modifier
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      updateBatch(batch.id, {
                        status: batch.status === 'unavailable' ? 'available' : 'unavailable',
                      })
                    }
                  >
                    {batch.status === 'unavailable' ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Réactiver
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Masquer
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="!text-error hover:!bg-error/10 ml-auto"
                    onClick={() => setDeletingId(batch.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Modifier ${editing?.id}`}
        maxWidth="md"
      >
        {editing && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Nom du lot</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Sujets</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editing.availableQuantity}
                  onChange={(e) =>
                    setEditing({ ...editing, availableQuantity: Number(e.target.value) })
                  }
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Poids (kg)</label>
                <input
                  type="number"
                  step="0.05"
                  min={0.5}
                  required
                  value={editing.avgWeightKg}
                  onChange={(e) => setEditing({ ...editing, avgWeightKg: Number(e.target.value) })}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1.5">Prix/kg</label>
                <input
                  type="number"
                  step={50}
                  min={1000}
                  required
                  value={editing.pricePerKg}
                  onChange={(e) => setEditing({ ...editing, pricePerKg: Number(e.target.value) })}
                  className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1.5">Description</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full bg-white border border-border rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Annuler
              </Button>
              <Button type="submit">Enregistrer</Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={() => deletingId && deleteBatch(deletingId)}
        title="Supprimer ce lot ?"
        description="Ce lot sera retiré de votre espace et du marché acheteur (données de démonstration)."
        confirmLabel="Supprimer"
        danger
      />
    </div>
  );
};
