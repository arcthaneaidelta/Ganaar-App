import { OrderStage, PoultryType } from '@/types';

export function formatFCFA(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
}

export function formatWeight(kg: number): string {
  return `${kg.toFixed(2).replace('.', ',')} kg`;
}

export function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export const ORDER_STAGES: { key: OrderStage; labelFr: string; labelEn: string }[] = [
  { key: 'placed', labelFr: 'Commande passée', labelEn: 'Order placed' },
  { key: 'farmer_confirmed', labelFr: 'Producteur confirmé', labelEn: 'Farmer confirmed' },
  { key: 'received', labelFr: "Lot reçu à l'abattoir", labelEn: 'Batch received at facility' },
  { key: 'weighed', labelFr: 'Pesée effectuée', labelEn: 'Weighing completed' },
  { key: 'processing', labelFr: 'Abattage en cours', labelEn: 'Processing in progress' },
  { key: 'prepared', labelFr: 'Préparation terminée', labelEn: 'Preparation completed' },
  { key: 'ready', labelFr: 'Commande prête', labelEn: 'Order ready' },
  { key: 'delivered', labelFr: 'Livraison ou collecte terminée', labelEn: 'Delivery or pickup completed' },
];

export function getStageLabel(stage: OrderStage, lang: 'fr' | 'en' = 'fr'): string {
  if (stage === 'cancelled') return lang === 'fr' ? 'Annulée' : 'Cancelled';
  const found = ORDER_STAGES.find((s) => s.key === stage);
  return found ? (lang === 'fr' ? found.labelFr : found.labelEn) : stage;
}

export function getStageIndex(stage: OrderStage): number {
  return ORDER_STAGES.findIndex((s) => s.key === stage);
}

export function getPoultryImage(type: PoultryType): string {
  switch (type) {
    case 'Poulet de chair':
      return '/images/poulet-chair.jpg';
    case 'Poulet local':
      return '/images/poulet-local.jpg';
    case 'Poulet fermier':
      return '/images/poulet-fermier.jpg';
  }
}
