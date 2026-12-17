import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  Batch,
  Language,
  MarketPrice,
  NotificationItem,
  Offer,
  Order,
  OrderStage,
  PaymentMethod,
  PaymentRecord,
  ToastMessage,
  UserProfile,
  UserRole,
  WeighingRecord,
} from '@/types';
import {
  DEMO_USERS,
  SEED_BATCHES,
  SEED_MARKET_PRICES,
  SEED_NOTIFICATIONS,
  SEED_OFFERS,
  SEED_ORDERS,
  SEED_PAYMENTS,
  SEED_SUPPLIERS,
  SEED_WEIGHING,
} from '@/data/seedData';
import { getPoultryImage, getStageLabel } from '@/utils/format';

const STORAGE_KEY = 'ganaar_demo_state_v1';

interface PersistedState {
  role: UserRole;
  language: Language;
  isAuthenticated: boolean;
  users: Record<UserRole, UserProfile>;
  batches: Batch[];
  offers: Offer[];
  orders: Order[];
  weighingRecords: WeighingRecord[];
  payments: PaymentRecord[];
  notifications: NotificationItem[];
}

function getInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
    }
  } catch {
    // ignore storage errors
  }
  return {
    role: 'farmer',
    language: 'fr',
    isAuthenticated: false,
    users: DEMO_USERS,
    batches: SEED_BATCHES,
    offers: SEED_OFFERS,
    orders: SEED_ORDERS,
    weighingRecords: SEED_WEIGHING,
    payments: SEED_PAYMENTS,
    notifications: SEED_NOTIFICATIONS,
  };
}

interface GanaarContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  isAuthenticated: boolean;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  currentUser: UserProfile;
  users: Record<UserRole, UserProfile>;
  suppliers: UserProfile[];
  updateCurrentUser: (patch: Partial<UserProfile>) => void;
  batches: Batch[];
  addBatch: (batch: Omit<Batch, 'id' | 'createdAt' | 'farmerId' | 'farmerName' | 'verifiedDemo' | 'status' | 'image'> & { image?: string }) => Batch;
  updateBatch: (id: string, patch: Partial<Batch>) => void;
  deleteBatch: (id: string) => void;
  offers: Offer[];
  createOffer: (input: { batchId: string; requestedQuantity: number; pricePerKg: number; message: string }) => Offer | null;
  respondToOffer: (offerId: string, action: 'accept' | 'reject' | 'counter', counterPrice?: number, message?: string) => void;
  orders: Order[];
  createOrder: (input: {
    batchId: string;
    quantity: number;
    pricePerKg: number;
    processingRequirement: string;
    slaughterhouseName: string;
    deliveryMethod: string;
    paymentMethod?: PaymentMethod;
    paidNow?: boolean;
    paymentPhone?: string;
  }) => Order | null;
  updateOrderStage: (
    orderId: string,
    stage: OrderStage,
    note?: string,
    extras?: Partial<Order>
  ) => void;
  weighingRecords: WeighingRecord[];
  addWeighingRecord: (record: Omit<WeighingRecord, 'id' | 'recordedAt'>) => void;
  payments: PaymentRecord[];
  recordPayment: (orderId: string, method: PaymentMethod, phone: string, amount: number) => PaymentRecord;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  marketPrices: MarketPrice[];
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const GanaarContext = createContext<GanaarContextValue | null>(null);

export const GanaarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>(SEED_MARKET_PRICES);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  // Subtle controlled frontend market price simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketPrices((prev) =>
        prev.map((item) => {
          const delta = Math.random() > 0.65 ? (Math.random() > 0.5 ? 25 : -25) : 0;
          if (delta === 0) return item;
          const nextPrice = Math.max(2400, Math.min(4400, item.pricePerKg + delta));
          return {
            ...item,
            previousPricePerKg: item.pricePerKg,
            pricePerKg: nextPrice,
            trend: nextPrice > item.pricePerKg ? 'up' : nextPrice < item.pricePerKg ? 'down' : 'stable',
            updatedAt: new Date().toISOString(),
          };
        })
      );
    }, 28000);
    return () => clearInterval(interval);
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = useCallback(
    (notif: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) => {
      const item: NotificationItem = {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications],
      }));
    },
    []
  );

  const setRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, role, isAuthenticated: true }));
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const loginAsRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, role, isAuthenticated: true }));
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  }, []);

  const updateCurrentUser = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      users: {
        ...prev.users,
        [prev.role]: { ...prev.users[prev.role], ...patch },
      },
    }));
    pushToast({ title: 'Profil mis à jour', variant: 'success' });
  }, [pushToast]);

  const addBatch: GanaarContextValue['addBatch'] = useCallback(
    (input) => {
      const num = state.batches.length + 1;
      const id = `GNR-${String(num).padStart(3, '0')}`;
      const farmer = state.users.farmer;
      const newBatch: Batch = {
        ...input,
        id,
        farmerId: farmer.id,
        farmerName: farmer.name,
        image: input.image || getPoultryImage(input.type),
        status: input.availableQuantity > 100 ? 'available' : 'low',
        verifiedDemo: true,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        batches: [newBatch, ...prev.batches],
      }));
      addNotification({
        targetRole: 'buyer',
        type: 'batch',
        title: `Nouveau lot disponible — ${newBatch.id}`,
        message: `${newBatch.farmerName} a publié ${newBatch.quantity} ${newBatch.type} à ${newBatch.pricePerKg.toLocaleString('fr-FR')} FCFA/kg (${newBatch.location}).`,
        link: `/marketplace/${newBatch.id}`,
      });
      pushToast({
        title: `Lot ${newBatch.id} publié`,
        description: 'Il est désormais visible sur le marché acheteur.',
        variant: 'success',
      });
      return newBatch;
    },
    [state.batches.length, state.users.farmer, addNotification, pushToast]
  );

  const updateBatch = useCallback(
    (id: string, patch: Partial<Batch>) => {
      setState((prev) => ({
        ...prev,
        batches: prev.batches.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      }));
      pushToast({ title: 'Lot mis à jour', variant: 'success' });
    },
    [pushToast]
  );

  const deleteBatch = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        batches: prev.batches.filter((b) => b.id !== id),
      }));
      pushToast({ title: 'Lot supprimé', variant: 'info' });
    },
    [pushToast]
  );

  const createOffer: GanaarContextValue['createOffer'] = useCallback(
    ({ batchId, requestedQuantity, pricePerKg, message }) => {
      const batch = state.batches.find((b) => b.id === batchId);
      if (!batch) return null;
      const buyer = state.users.buyer;
      const now = new Date().toISOString();
      const newOffer: Offer = {
        id: `OFF-${Math.floor(100 + Math.random() * 899)}`,
        batchId: batch.id,
        batchName: batch.name,
        poultryType: batch.type,
        farmerId: batch.farmerId,
        farmerName: batch.farmerName,
        buyerId: buyer.id,
        buyerName: buyer.organization,
        requestedQuantity,
        originalPricePerKg: batch.pricePerKg,
        currentPricePerKg: pricePerKg,
        avgWeightKg: batch.avgWeightKg,
        status: 'pending',
        messages: [
          {
            id: `msg-${Date.now()}`,
            senderRole: 'buyer',
            senderName: `${buyer.name} (${buyer.organization})`,
            pricePerKg,
            text: message || `Proposition de ${pricePerKg.toLocaleString('fr-FR')} FCFA/kg pour ${requestedQuantity} oiseaux.`,
            timestamp: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        offers: [newOffer, ...prev.offers],
      }));
      addNotification({
        targetRole: 'farmer',
        type: 'offer',
        title: `Nouvelle offre — ${batch.id}`,
        message: `${buyer.organization} propose ${pricePerKg.toLocaleString('fr-FR')} FCFA/kg pour ${requestedQuantity} oiseaux.`,
        link: '/farmer/offers',
      });
      pushToast({
        title: 'Offre envoyée au producteur',
        description: `${pricePerKg.toLocaleString('fr-FR')} FCFA/kg pour ${requestedQuantity} oiseaux.`,
        variant: 'success',
      });
      return newOffer;
    },
    [state.batches, state.users.buyer, addNotification, pushToast]
  );

  const respondToOffer: GanaarContextValue['respondToOffer'] = useCallback(
    (offerId, action, counterPrice, message) => {
      const now = new Date().toISOString();
      const senderRole = state.role === 'farmer' ? 'farmer' : 'buyer';
      const senderName =
        senderRole === 'farmer'
          ? state.users.farmer.name
          : `${state.users.buyer.name} (${state.users.buyer.organization})`;

      setState((prev) => ({
        ...prev,
        offers: prev.offers.map((o) => {
          if (o.id !== offerId) return o;
          const nextStatus =
            action === 'accept' ? 'accepted' : action === 'reject' ? 'rejected' : 'countered';
          const nextPrice = action === 'counter' && counterPrice ? counterPrice : o.currentPricePerKg;
          const defaultText =
            action === 'accept'
              ? `Offre acceptée à ${nextPrice.toLocaleString('fr-FR')} FCFA/kg.`
              : action === 'reject'
                ? 'Offre déclinée.'
                : `Contre-offre proposée à ${nextPrice.toLocaleString('fr-FR')} FCFA/kg.`;

          return {
            ...o,
            status: nextStatus,
            currentPricePerKg: nextPrice,
            updatedAt: now,
            messages: [
              ...o.messages,
              {
                id: `msg-${Date.now()}`,
                senderRole,
                senderName,
                pricePerKg: action === 'counter' ? nextPrice : undefined,
                text: message?.trim() || defaultText,
                timestamp: now,
              },
            ],
          };
        }),
      }));

      const targetRole = senderRole === 'farmer' ? 'buyer' : 'farmer';
      addNotification({
        targetRole,
        type: 'offer',
        title:
          action === 'accept'
            ? 'Offre acceptée'
            : action === 'reject'
              ? 'Offre refusée'
              : 'Nouvelle contre-offre',
        message:
          action === 'counter' && counterPrice
            ? `${senderName} propose ${counterPrice.toLocaleString('fr-FR')} FCFA/kg.`
            : `${senderName} a mis à jour la négociation ${offerId}.`,
        link: targetRole === 'farmer' ? '/farmer/offers' : '/buyer/negotiations',
      });
      pushToast({
        title:
          action === 'accept'
            ? 'Offre acceptée'
            : action === 'reject'
              ? 'Offre refusée'
              : 'Contre-offre envoyée',
        variant: action === 'reject' ? 'info' : 'success',
      });
    },
    [state.role, state.users.farmer, state.users.buyer, addNotification, pushToast]
  );

  const createOrder: GanaarContextValue['createOrder'] = useCallback(
    ({
      batchId,
      quantity,
      pricePerKg,
      processingRequirement,
      slaughterhouseName,
      deliveryMethod,
      paymentMethod,
      paidNow,
      paymentPhone,
    }) => {
      const batch = state.batches.find((b) => b.id === batchId);
      if (!batch) return null;
      const buyer = state.users.buyer;
      const now = new Date().toISOString();
      const orderNum = state.orders.length + 1;
      const id = `CMD-2026-${String(orderNum).padStart(3, '0')}`;
      const totalAmount = Math.round(quantity * batch.avgWeightKg * pricePerKg);
      const paymentRef = paidNow
        ? `${paymentMethod === 'wave' ? 'WV' : 'OM'}-SN-${Math.floor(100000 + Math.random() * 899999)}`
        : undefined;

      const newOrder: Order = {
        id,
        batchId: batch.id,
        batchName: batch.name,
        poultryType: batch.type,
        farmerId: batch.farmerId,
        farmerName: batch.farmerName,
        farmerLocation: batch.location,
        buyerId: buyer.id,
        buyerName: buyer.organization,
        slaughterhouseName,
        quantity,
        estimatedAvgWeightKg: batch.avgWeightKg,
        pricePerKg,
        totalAmount,
        processingRequirement,
        deliveryMethod,
        stage: 'placed',
        paymentStatus: paidNow ? 'paid' : 'pending',
        paymentMethod,
        paymentRef,
        timeline: [{ stage: 'placed', label: 'Commande passée', timestamp: now }],
        createdAt: now,
      };

      const newPayment: PaymentRecord | null = paidNow && paymentMethod
        ? {
            id: `PAY-${Date.now().toString().slice(-4)}`,
            orderId: id,
            reference: paymentRef!,
            method: paymentMethod,
            phone: paymentPhone || buyer.phone,
            amount: totalAmount,
            status: 'paid',
            createdAt: now,
          }
        : null;

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        payments: newPayment ? [newPayment, ...prev.payments] : prev.payments,
        batches: prev.batches.map((b) =>
          b.id === batch.id
            ? {
                ...b,
                availableQuantity: Math.max(0, b.availableQuantity - quantity),
                status:
                  Math.max(0, b.availableQuantity - quantity) === 0
                    ? 'unavailable'
                    : Math.max(0, b.availableQuantity - quantity) < 100
                      ? 'low'
                      : 'available',
              }
            : b
        ),
      }));

      addNotification({
        targetRole: 'farmer',
        type: 'order',
        title: `Nouvelle commande — ${id}`,
        message: `${buyer.organization} a commandé ${quantity} oiseaux sur ${batch.id}.`,
        link: '/farmer/orders',
      });
      addNotification({
        targetRole: 'slaughterhouse',
        type: 'order',
        title: `Nouvelle commande entrante — ${id}`,
        message: `${quantity} ${batch.type} (${batch.farmerName} → ${buyer.organization}).`,
        link: '/slaughterhouse/orders',
      });
      pushToast({
        title: `Commande ${id} confirmée`,
        description: paidNow ? `Paiement ${paymentMethod === 'wave' ? 'Wave' : 'Orange Money'} enregistré (Démo).` : 'En attente de confirmation du producteur.',
        variant: 'success',
      });
      return newOrder;
    },
    [state.batches, state.orders.length, state.users.buyer, addNotification, pushToast]
  );

  const updateOrderStage: GanaarContextValue['updateOrderStage'] = useCallback(
    (orderId, stage, note, extras) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => {
          if (o.id !== orderId) return o;
          const label = note ? `${getStageLabel(stage, 'fr')} — ${note}` : getStageLabel(stage, 'fr');
          return {
            ...o,
            ...extras,
            stage,
            timeline: [...o.timeline, { stage, label, timestamp: now, note }],
          };
        }),
      }));

      addNotification({
        targetRole: 'all',
        type: 'processing',
        title: `Statut mis à jour — ${orderId}`,
        message: `${getStageLabel(stage, 'fr')}${note ? ` (${note})` : ''}.`,
        link: '/buyer/orders',
      });
      pushToast({
        title: `Commande ${orderId} : ${getStageLabel(stage, 'fr')}`,
        variant: 'success',
      });
    },
    [addNotification, pushToast]
  );

  const addWeighingRecord: GanaarContextValue['addWeighingRecord'] = useCallback(
    (record) => {
      const item: WeighingRecord = {
        ...record,
        id: `WGH-${Date.now().toString().slice(-4)}`,
        recordedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        weighingRecords: [item, ...prev.weighingRecords],
      }));
      pushToast({
        title: 'Pesée enregistrée',
        description: `Poids moyen : ${record.avgWeightKg.toFixed(2)} kg (${record.birdCount} oiseaux).`,
        variant: 'success',
      });
    },
    [pushToast]
  );

  const recordPayment: GanaarContextValue['recordPayment'] = useCallback(
    (orderId, method, phone, amount) => {
      const now = new Date().toISOString();
      const reference = `${method === 'wave' ? 'WV' : 'OM'}-SN-${Math.floor(100000 + Math.random() * 899999)}`;
      const payment: PaymentRecord = {
        id: `PAY-${Date.now().toString().slice(-4)}`,
        orderId,
        reference,
        method,
        phone,
        amount,
        status: 'paid',
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        payments: [payment, ...prev.payments],
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? { ...o, paymentStatus: 'paid', paymentMethod: method, paymentRef: reference }
            : o
        ),
      }));
      addNotification({
        targetRole: 'all',
        type: 'payment',
        title: `Paiement ${method === 'wave' ? 'Wave' : 'Orange Money'} réussi (Démo)`,
        message: `Référence ${reference} pour ${orderId}.`,
        link: '/buyer/payments',
      });
      pushToast({
        title: 'Paiement simulé réussi',
        description: `Référence : ${reference}`,
        variant: 'success',
      });
      return payment;
    },
    [addNotification, pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      role: 'farmer',
      language: 'fr',
      isAuthenticated: false,
      users: DEMO_USERS,
      batches: SEED_BATCHES,
      offers: SEED_OFFERS,
      orders: SEED_ORDERS,
      weighingRecords: SEED_WEIGHING,
      payments: SEED_PAYMENTS,
      notifications: SEED_NOTIFICATIONS,
    });
    setMarketPrices(SEED_MARKET_PRICES);
    pushToast({
      title: 'Données de démonstration réinitialisées',
      description: 'Les lots, offres et commandes d’origine ont été restaurés.',
      variant: 'info',
    });
  }, [pushToast]);

  const suppliers = [
    state.users.farmer,
    ...SEED_SUPPLIERS.filter((s) => s.id !== state.users.farmer.id),
  ];

  return (
    <GanaarContext.Provider
      value={{
        role: state.role,
        setRole,
        language: state.language,
        setLanguage,
        isAuthenticated: state.isAuthenticated,
        loginAsRole,
        logout,
        currentUser: state.users[state.role],
        users: state.users,
        suppliers,
        updateCurrentUser,
        batches: state.batches,
        addBatch,
        updateBatch,
        deleteBatch,
        offers: state.offers,
        createOffer,
        respondToOffer,
        orders: state.orders,
        createOrder,
        updateOrderStage,
        weighingRecords: state.weighingRecords,
        addWeighingRecord,
        payments: state.payments,
        recordPayment,
        notifications: state.notifications,
        markNotificationRead,
        markAllNotificationsRead,
        marketPrices,
        toasts,
        pushToast,
        dismissToast,
        resetDemoData,
      }}
    >
      {children}
    </GanaarContext.Provider>
  );
};

export function useGanaar() {
  const ctx = useContext(GanaarContext);
  if (!ctx) throw new Error('useGanaar must be used inside GanaarProvider');
  return ctx;
}
