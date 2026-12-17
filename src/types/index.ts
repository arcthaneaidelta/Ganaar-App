export type UserRole = 'farmer' | 'buyer' | 'slaughterhouse';
export type Language = 'fr' | 'en';

export type PoultryType = 'Poulet de chair' | 'Poulet local' | 'Poulet fermier';

export type BatchStatus = 'available' | 'low' | 'unavailable';

export interface Batch {
  id: string;
  name: string;
  type: PoultryType;
  farmerId: string;
  farmerName: string;
  location: string;
  quantity: number;
  availableQuantity: number;
  avgWeightKg: number;
  pricePerKg: number;
  availabilityDate: string;
  description: string;
  image: string;
  status: BatchStatus;
  verifiedDemo: boolean;
  createdAt: string;
}

export interface OfferMessage {
  id: string;
  senderRole: 'farmer' | 'buyer';
  senderName: string;
  pricePerKg?: number;
  text: string;
  timestamp: string;
}

export type OfferStatus = 'pending' | 'countered' | 'accepted' | 'rejected';

export interface Offer {
  id: string;
  batchId: string;
  batchName: string;
  poultryType: PoultryType;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  requestedQuantity: number;
  originalPricePerKg: number;
  currentPricePerKg: number;
  avgWeightKg: number;
  status: OfferStatus;
  messages: OfferMessage[];
  createdAt: string;
  updatedAt: string;
}

export type OrderStage =
  | 'placed'
  | 'farmer_confirmed'
  | 'received'
  | 'weighed'
  | 'processing'
  | 'prepared'
  | 'ready'
  | 'delivered'
  | 'cancelled';

export interface OrderTimelineEntry {
  stage: OrderStage;
  label: string;
  timestamp: string;
  note?: string;
}

export type PaymentMethod = 'wave' | 'orange_money';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface Order {
  id: string;
  batchId: string;
  batchName: string;
  poultryType: PoultryType;
  farmerId: string;
  farmerName: string;
  farmerLocation: string;
  buyerId: string;
  buyerName: string;
  slaughterhouseName: string;
  quantity: number;
  estimatedAvgWeightKg: number;
  actualAvgWeightKg?: number;
  actualTotalWeightKg?: number;
  pricePerKg: number;
  totalAmount: number;
  processingRequirement: string;
  deliveryMethod: string;
  stage: OrderStage;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
  inspectionCompleted?: boolean;
  scheduledDate?: string;
  timeline: OrderTimelineEntry[];
  createdAt: string;
}

export interface WeighingRecord {
  id: string;
  batchId: string;
  batchName: string;
  birdCount: number;
  weightsKg: number[];
  totalWeightKg: number;
  avgWeightKg: number;
  estimatedValue: number;
  recordedByRole: 'farmer' | 'slaughterhouse';
  recordedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  reference: string;
  method: PaymentMethod;
  phone: string;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
}

export type NotificationType =
  | 'offer'
  | 'order'
  | 'payment'
  | 'processing'
  | 'batch';

export interface NotificationItem {
  id: string;
  targetRole: UserRole | 'all';
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  link: string;
  createdAt: string;
}

export interface MarketPrice {
  id: string;
  type: PoultryType;
  pricePerKg: number;
  previousPricePerKg: number;
  availableStock: number;
  trend: 'up' | 'down' | 'stable';
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  organization: string;
  phone: string;
  email: string;
  location: string;
  avatar: string;
  bio: string;
  verifiedDemo: boolean;
  completedOrdersDemo: number;
  poultryTypes?: PoultryType[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning' | 'error';
}
