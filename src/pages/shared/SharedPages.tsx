import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { useGanaar } from '@/context/GanaarContext';
import { Badge, Button, ConfirmDialog, EmptyState } from '@/components/ui/Primitives';
import { formatDateTime } from '@/utils/format';

export const ProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useGanaar();
  const [form, setForm] = useState({
    name: currentUser.name,
    organization: currentUser.organization,
    phone: currentUser.phone,
    email: currentUser.email,
    location: currentUser.location,
    bio: currentUser.bio,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser(form);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">Mon profil</h1>
        <p className="text-sm text-muted mt-1">
          Informations de votre compte de démonstration ({currentUser.role}).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-border rounded-3xl p-6 sm:p-8 shadow-soft space-y-5"
      >
        <div className="flex items-center gap-4 pb-5 border-b border-border">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-16 h-16 rounded-2xl object-cover border border-border"
          />
          <div>
            <h2 className="font-bold text-forest text-lg">{currentUser.name}</h2>
            <p className="text-xs text-muted">{currentUser.organization}</p>
            <Badge variant="success" className="mt-1.5">
              <ShieldCheck className="w-3 h-3" /> Profil vérifié (Démo)
            </Badge>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1.5">Nom complet</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-cream/60 border border-border rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1.5">Organisation</label>
            <input
              type="text"
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              className="w-full bg-cream/60 border border-border rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1.5">Téléphone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full bg-cream/60 border border-border rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-charcoal mb-1.5">Localisation</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full bg-cream/60 border border-border rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-charcoal mb-1.5">Présentation</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full bg-cream/60 border border-border rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <Button type="submit">
          <Save className="w-4 h-4" />
          Enregistrer les modifications
        </Button>
      </form>
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, notifications, markNotificationRead, markAllNotificationsRead } = useGanaar();
  const list = notifications.filter((n) => n.targetRole === role || n.targetRole === 'all');

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-forest">Centre de notifications</h1>
          <p className="text-sm text-muted mt-1">
            Alertes synchronisées entre Producteur, Acheteur et Abattoir.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
          <CheckCheck className="w-4 h-4" />
          Tout marquer lu
        </Button>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="Aucune notification"
          description="Vous êtes à jour."
        />
      ) : (
        <div className="bg-white border border-border rounded-2xl divide-y divide-border shadow-soft overflow-hidden">
          {list.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                markNotificationRead(n.id);
                navigate(n.link);
              }}
              className={`w-full text-left p-5 hover:bg-ivory/50 transition-colors flex items-start justify-between gap-4 ${
                !n.read ? 'bg-forest/[0.03]' : ''
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-forest">{n.title}</p>
                <p className="text-xs text-charcoal/80 mt-1">{n.message}</p>
                <p className="text-[11px] text-muted mt-1.5">{formatDateTime(n.createdAt)}</p>
              </div>
              {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-forest shrink-0 mt-1" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const SettingsPage: React.FC = () => {
  const { language, setLanguage, resetDemoData } = useGanaar();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-forest">Paramètres</h1>
        <p className="text-sm text-muted mt-1">
          Préférences d’affichage et gestion des données de démonstration.
        </p>
      </div>

      <div className="bg-white border border-border rounded-3xl p-6 shadow-soft space-y-6">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold text-forest">Langue de l’interface</h3>
            <p className="text-xs text-muted mt-0.5">
              Français par défaut, Anglais disponible pour présentation client.
            </p>
          </div>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              variant={language === 'fr' ? 'primary' : 'outline'}
              onClick={() => setLanguage('fr')}
            >
              Français
            </Button>
            <Button
              size="sm"
              variant={language === 'en' ? 'primary' : 'outline'}
              onClick={() => setLanguage('en')}
            >
              English
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-forest">Réinitialiser la démonstration</h3>
            <p className="text-xs text-muted mt-0.5">
              Restaure les lots, offres, commandes et paiements initiaux dans le navigateur.
            </p>
          </div>
          <Button variant="outline" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="w-4 h-4" />
            Réinitialiser
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Réinitialiser les données démo ?"
        description="Toutes vos modifications locales (lots ajoutés, offres, commandes) seront remplacées par le jeu de données initial."
        confirmLabel="Réinitialiser"
        danger
      />
    </div>
  );
};
