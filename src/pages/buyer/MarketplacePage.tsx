import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, LayoutGrid, List, MapPin, Scale, ArrowRight, Package } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, EmptyState } from '@/components/ui/Primitives';
import { PoultryType } from '@/types';
import { formatFCFA } from '@/utils/format';

export const MarketplacePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { batches } = useGanaar();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const locations = Array.from(new Set(batches.map((b) => b.location)));

  const filtered = batches
    .filter((b) => b.status !== 'unavailable')
    .filter((b) => {
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.type.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.farmerName.toLowerCase().includes(q);
      const matchType = typeFilter === 'all' || b.type === (typeFilter as PoultryType);
      const matchLoc = locationFilter === 'all' || b.location === locationFilter;
      return matchQ && matchType && matchLoc;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePerKg - b.pricePerKg;
      if (sortBy === 'price_desc') return b.pricePerKg - a.pricePerKg;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-forest">Marché avicole</h1>
          <p className="text-sm text-muted mt-1">
            Comparez les lots disponibles, négociez le prix au kilo et commandez en direct.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-white border border-border rounded-xl p-1 self-start">
          <button
            onClick={() => setView('grid')}
            className={`p-2 rounded-lg ${view === 'grid' ? 'bg-forest text-ivory' : 'text-muted'}`}
            aria-label="Vue grille"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2 rounded-lg ${view === 'list' ? 'bg-forest text-ivory' : 'text-muted'}`}
            aria-label="Vue liste"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters bar */}
      <div className="bg-white border border-border rounded-2xl p-4 shadow-soft grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un lot, éleveur..."
            className="w-full bg-cream/60 border border-border rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="bg-cream/60 border border-border rounded-xl px-3 py-2 text-sm"
        >
          <option value="all">Toutes les volailles</option>
          <option value="Poulet de chair">Poulet de chair</option>
          <option value="Poulet local">Poulet local</option>
          <option value="Poulet fermier">Poulet fermier</option>
        </select>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="bg-cream/60 border border-border rounded-xl px-3 py-2 text-sm"
        >
          <option value="all">Toutes les régions</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
          className="bg-cream/60 border border-border rounded-xl px-3 py-2 text-sm"
        >
          <option value="newest">Plus récents</option>
          <option value="price_asc">Prix croissant</option>
          <option value="price_desc">Prix décroissant</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package className="w-6 h-6" />}
          title="Aucun lot ne correspond à vos critères"
          description="Essayez de réinitialiser les filtres de région ou de type de volaille."
        />
      ) : view === 'grid' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((b) => (
            <Link
              key={b.id}
              to={`/marketplace/${b.id}`}
              className="group bg-white border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-elevated hover:border-forest/30 transition-all flex flex-col"
            >
              <div className="aspect-[4/3] bg-linen relative overflow-hidden">
                <img
                  src={b.image}
                  alt={b.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-forest-deep/85 text-ivory text-xs font-medium px-2.5 py-1 rounded-md">
                  {b.type}
                </span>
                <Badge variant={b.status === 'available' ? 'success' : 'warning'} className="absolute top-3 right-3 !bg-white/95">
                  {b.availableQuantity} sujets
                </Badge>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-muted flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sand-dark" />
                    {b.location} · {b.farmerName}
                  </p>
                  <h3 className="font-semibold text-forest text-base mt-1">{b.name}</h3>
                </div>
                <div className="mt-4 pt-4 border-t border-border flex items-end justify-between">
                  <div>
                    <p className="text-[11px] text-muted">Prix / kg</p>
                    <p className="text-lg font-bold text-forest">{formatFCFA(b.pricePerKg)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted flex items-center gap-1 justify-end">
                      <Scale className="w-3 h-3" /> {b.avgWeightKg} kg
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest mt-1">
                      Voir détails <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <Link
              key={b.id}
              to={`/marketplace/${b.id}`}
              className="bg-white border border-border rounded-2xl p-4 shadow-soft hover:border-forest/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <img
                  src={b.image}
                  alt={b.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="forest">{b.type}</Badge>
                    <span className="text-xs font-mono text-muted">{b.id}</span>
                  </div>
                  <h3 className="font-semibold text-forest">{b.name}</h3>
                  <p className="text-xs text-muted">
                    {b.farmerName} · {b.location} · {b.availableQuantity} sujets · {b.avgWeightKg} kg moy.
                  </p>
                </div>
              </div>
              <div className="flex sm:flex-col items-end justify-between gap-1">
                <p className="text-lg font-bold text-forest">{formatFCFA(b.pricePerKg)}/kg</p>
                <span className="text-xs font-semibold text-forest inline-flex items-center gap-1">
                  Détails <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
