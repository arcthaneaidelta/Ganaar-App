import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Handshake,
  Scale,
  Bell,
  Settings,
  Users,
  CreditCard,
  ClipboardList,
  Inbox,
  Factory,
  BarChart3,
  Search,
  ChevronLeft,
  ChevronRight,
  Home,
  User,
  Mic,
  ArrowLeftRight,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { MarketTicker } from '@/components/MarketTicker';
import { FloatingWolofButton } from '@/components/WolofAssistant';
import { Modal } from '@/components/ui/Primitives';
import { useGanaar } from '@/context/GanaarContext';
import { UserRole } from '@/types';
import { formatDateTime, formatFCFA } from '@/utils/format';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const {
    role,
    setRole,
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    batches,
    orders,
    suppliers,
    offers,
  } = useGanaar();

  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const roleNotifications = notifications.filter(
    (n) => n.targetRole === role || n.targetRole === 'all'
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const pendingOffersCount = offers.filter((o) => o.status === 'pending' || o.status === 'countered').length;
  const incomingOpsCount = orders.filter((o) => o.stage === 'placed' || o.stage === 'farmer_confirmed').length;

  const navByRole: Record<UserRole, NavItem[]> = {
    farmer: [
      { to: '/farmer/dashboard', label: "Vue d'ensemble", icon: LayoutDashboard },
      { to: '/farmer/batches', label: 'Mes lots', icon: Package },
      { to: '/farmer/batches/new', label: 'Ajouter un lot', icon: PlusCircle },
      { to: '/farmer/orders', label: 'Commandes', icon: ShoppingBag },
      { to: '/farmer/offers', label: 'Offres reçues', icon: Handshake, badge: pendingOffersCount },
      { to: '/farmer/weighing', label: 'Pesée', icon: Scale },
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
      { to: '/settings', label: 'Paramètres', icon: Settings },
    ],
    buyer: [
      { to: '/buyer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/buyer/marketplace', label: 'Marketplace', icon: Package },
      { to: '/buyer/suppliers', label: 'Producteurs', icon: Users },
      { to: '/buyer/orders', label: 'Mes commandes', icon: ShoppingBag },
      { to: '/buyer/negotiations', label: 'Négociations', icon: Handshake, badge: pendingOffersCount },
      { to: '/buyer/payments', label: 'Paiements', icon: CreditCard },
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
      { to: '/settings', label: 'Paramètres', icon: Settings },
    ],
    slaughterhouse: [
      { to: '/slaughterhouse/dashboard', label: "Vue d'ensemble", icon: LayoutDashboard },
      { to: '/slaughterhouse/orders', label: 'Commandes entrantes', icon: Inbox, badge: incomingOpsCount },
      { to: '/slaughterhouse/receiving', label: 'Lots reçus', icon: ClipboardList },
      { to: '/slaughterhouse/weighing', label: 'Pesée', icon: Scale },
      { to: '/slaughterhouse/processing', label: 'Traitement', icon: Factory },
      { to: '/slaughterhouse/reports', label: 'Rapports', icon: BarChart3 },
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
      { to: '/settings', label: 'Paramètres', icon: Settings },
    ],
  };

  const mobileNavByRole: Record<UserRole, NavItem[]> = {
    farmer: [
      { to: '/farmer/dashboard', label: 'Accueil', icon: Home },
      { to: '/farmer/batches', label: 'Mes lots', icon: Package },
      { to: '/farmer/batches/new', label: 'Ajouter', icon: PlusCircle },
      { to: '/farmer/orders', label: 'Commandes', icon: ShoppingBag },
      { to: '/farmer/profile', label: 'Profil', icon: User },
    ],
    buyer: [
      { to: '/buyer/dashboard', label: 'Accueil', icon: Home },
      { to: '/buyer/marketplace', label: 'Marché', icon: Package },
      { to: '/buyer/orders', label: 'Commandes', icon: ShoppingBag },
      { to: '/buyer/negotiations', label: 'Offres', icon: Handshake },
      { to: '/buyer/profile', label: 'Profil', icon: User },
    ],
    slaughterhouse: [
      { to: '/slaughterhouse/dashboard', label: 'Accueil', icon: Home },
      { to: '/slaughterhouse/orders', label: 'Entrantes', icon: Inbox },
      { to: '/slaughterhouse/receiving', label: 'Reçus', icon: ClipboardList },
      { to: '/slaughterhouse/processing', label: 'Traitement', icon: Factory },
      { to: '/slaughterhouse/reports', label: 'Rapports', icon: BarChart3 },
    ],
  };

  const handleSwitchRole = (nextRole: UserRole) => {
    setRole(nextRole);
    const dest =
      nextRole === 'farmer'
        ? '/farmer/dashboard'
        : nextRole === 'buyer'
          ? '/buyer/dashboard'
          : '/slaughterhouse/dashboard';
    navigate(dest);
  };

  const q = searchQuery.trim().toLowerCase();
  const matchedBatches = q
    ? batches.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.type.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q) ||
          b.id.toLowerCase().includes(q)
      )
    : [];
  const matchedOrders = q
    ? orders.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.batchName.toLowerCase().includes(q) ||
          o.buyerName.toLowerCase().includes(q)
      )
    : [];
  const matchedSuppliers = q
    ? suppliers.filter(
        (s) => s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q)
      )
    : [];

  return (
    <div className="min-h-screen bg-ivory flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-forest text-ivory border-r border-forest-deep shrink-0 transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-ivory/10">
          <Link to="/" className="overflow-hidden">
            {collapsed ? (
              <div className="w-9 h-9 rounded-lg bg-ivory/15 flex items-center justify-center font-editorial text-lg text-ivory">
                G
              </div>
            ) : (
              <BrandLogo variant="light" size="sm" />
            )}
          </Link>
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-ivory/60 hover:text-ivory hover:bg-ivory/10"
            aria-label="Réduire le menu"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navByRole[role].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sand text-forest-deep font-semibold shadow-soft'
                      : 'text-ivory/80 hover:bg-ivory/10 hover:text-ivory'
                  }`
                }
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-forest-deep/20 text-current">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom User Profile & Landing Link */}
        <div className="p-3 border-t border-ivory/10 space-y-2">
          <Link
            to={role === 'buyer' ? '/buyer/profile' : '/farmer/profile'}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-ivory/10 transition-colors"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover border border-sand/40 shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ivory truncate">{currentUser.name}</p>
                <p className="text-[11px] text-ivory/60 truncate">{currentUser.organization}</p>
              </div>
            )}
          </Link>
          {!collapsed && (
            <Link
              to="/"
              className="block text-center text-[11px] text-ivory/60 hover:text-sand py-1"
            >
              ← Retour au site vitrine
            </Link>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Bar with Demo Account Switcher */}
        <header className="sticky top-0 z-30 bg-cream/95 backdrop-blur-md border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="lg:hidden shrink-0">
              <BrandLogo variant="dark" size="sm" />
            </Link>
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white border border-border text-sm text-muted hover:border-forest/30 transition-colors w-64 lg:w-72"
            >
              <Search className="w-4 h-4" />
              <span className="truncate">Rechercher lot, commande...</span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Demo Account Switcher */}
            <div className="flex items-center gap-1.5 bg-white border border-border rounded-xl px-2.5 py-1.5 shadow-soft">
              <ArrowLeftRight className="w-3.5 h-3.5 text-sand-dark shrink-0 hidden sm:block" />
              <select
                aria-label="Changer de profil de démonstration"
                value={role}
                onChange={(e) => handleSwitchRole(e.target.value as UserRole)}
                className="text-xs font-semibold text-forest bg-transparent focus:outline-none cursor-pointer pr-1"
              >
                <option value="farmer">Démo — Producteur</option>
                <option value="buyer">Démo — Acheteur</option>
                <option value="slaughterhouse">Démo — Abattoir</option>
              </select>
            </div>

            {/* Mobile search icon */}
            <button
              onClick={() => setSearchOpen(true)}
              className="sm:hidden p-2 rounded-lg text-charcoal hover:bg-linen"
              aria-label="Rechercher"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl text-charcoal hover:bg-linen transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error" />
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setNotifOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-border rounded-2xl shadow-panel z-40 overflow-hidden">
                    <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-cream/60">
                      <span className="text-xs font-bold uppercase tracking-wider text-forest">
                        Notifications ({unreadCount})
                      </span>
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-xs text-forest hover:underline font-medium"
                      >
                        Tout marquer lu
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-border">
                      {roleNotifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            navigate(n.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-ivory/60 transition-colors ${
                            !n.read ? 'bg-forest/[0.03]' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-forest">{n.title}</p>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-forest shrink-0 mt-1" />}
                          </div>
                          <p className="text-xs text-muted mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-muted mt-1">{formatDateTime(n.createdAt)}</p>
                        </button>
                      ))}
                    </div>
                    <Link
                      to="/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="block text-center text-xs font-semibold text-forest py-2.5 bg-cream/60 border-t border-border hover:bg-linen/60"
                    >
                      Voir toutes les notifications
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Compact Market Ticker */}
        <MarketTicker compact />

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-cream/95 backdrop-blur-md border-t border-border safe-bottom">
        <div className="grid grid-cols-5 px-2 pt-1.5">
          {mobileNavByRole[role].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1.5 rounded-lg text-[10px] font-medium transition-colors ${
                    isActive ? 'text-forest font-semibold' : 'text-muted'
                  }`
                }
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="truncate max-w-full">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Floating Wolof Voice Assistant in Farmer Role */}
      {role === 'farmer' && <FloatingWolofButton />}

      {/* Global Search Modal */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Recherche globale"
        subtitle="Trouvez un lot, un producteur ou une commande"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ex : GNR-001, Thiès, Poulet local, CMD-2026..."
              className="w-full bg-white border border-border rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {!q ? (
            <p className="text-xs text-muted text-center py-6">
              Saisissez un mot-clé pour rechercher dans tout l’écosystème Ganaar.
            </p>
          ) : (
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {matchedBatches.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-2">
                    Lots ({matchedBatches.length})
                  </p>
                  <div className="space-y-1.5">
                    {matchedBatches.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/marketplace/${b.id}`);
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-white border border-border hover:border-forest/40 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-forest">{b.name}</p>
                          <p className="text-xs text-muted">
                            {b.id} · {b.location} · {b.availableQuantity} sujets
                          </p>
                        </div>
                        <span className="text-xs font-bold text-forest">{formatFCFA(b.pricePerKg)}/kg</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedOrders.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-2">
                    Commandes ({matchedOrders.length})
                  </p>
                  <div className="space-y-1.5">
                    {matchedOrders.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(
                            role === 'farmer'
                              ? '/farmer/orders'
                              : role === 'buyer'
                                ? '/buyer/orders'
                                : '/slaughterhouse/orders'
                          );
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-white border border-border hover:border-forest/40 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-forest">{o.id}</p>
                          <p className="text-xs text-muted">
                            {o.batchName} · {o.buyerName}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-charcoal">{o.quantity} sujets</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedSuppliers.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-muted mb-2">
                    Producteurs ({matchedSuppliers.length})
                  </p>
                  <div className="space-y-1.5">
                    {matchedSuppliers.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setSearchOpen(false);
                          navigate('/buyer/suppliers');
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-white border border-border hover:border-forest/40"
                      >
                        <p className="text-sm font-semibold text-forest">{s.name}</p>
                        <p className="text-xs text-muted">
                          {s.organization} · {s.location}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedBatches.length === 0 &&
                matchedOrders.length === 0 &&
                matchedSuppliers.length === 0 && (
                  <p className="text-xs text-muted text-center py-6">
                    Aucun résultat pour « {searchQuery} ».
                  </p>
                )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
