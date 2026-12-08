export interface StoreConfig {
  name: string;
  tagline: string;
  city: string;
  address: string;
  schedule: string;
  phone: string;
  whatsapp: string;
  whatsappRaw: string;
  yapeNumber: string;
  yapeHolder: string;
  deliveryFee: number;
  minFreeDelivery: number;
  cardSurchargePercent: number;
  tableMode: 'kitchen_order' | 'menu_only';
  kitchenPin: string;
  waiterPin: string;
  isOpen: boolean;
}

export type ProductCategory =
  | 'todos'
  | 'pasteleria'
  | 'galletas'
  | 'bolleria'
  | 'sandwiches'
  | 'wraps_lasagnas'
  | 'bebidas';

export interface ProductOption {
  name: string;
  choices: string[];
  defaultValue: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  imageUrl: string;
  options?: ProductOption[];
  allowDedication?: boolean;
  featured?: boolean;
  highlightTag?: string;
  prepTime?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  selectedOption?: string;
  dedication?: string;
  subtotal: number;
}

export type OrderChannel = 'delivery' | 'mesa' | 'carta';
export type OrderStatus = 'pendiente' | 'preparando' | 'listo' | 'entregado' | 'cancelado';
export type PaymentMethod = 'yape' | 'plin' | 'efectivo' | 'tarjeta';
export type PaymentStatus = 'pendiente' | 'pagado';

export interface Order {
  id: string;
  code: string;
  channel: OrderChannel;
  tableNumber?: number;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  deliveryReference?: string;
  deliveryTime?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  createdAt: string;
  completedAt?: string;
}

export type TableStatus = 'libre' | 'ocupada' | 'cuenta_pedida';

export interface TableRound {
  id: string;
  timestamp: string;
  items: CartItem[];
  total: number;
}

export interface TableSession {
  tableNumber: number;
  status: TableStatus;
  rounds: TableRound[];
  totalAmount: number;
  openedAt?: string;
  billRequestedAt?: string;
}

export type StaffRole = 'admin' | 'cocina' | 'mozo' | null;

export interface StaffSession {
  role: StaffRole;
  authenticatedAt: string;
  roleName: string;
}

export type NotificationType = 'nuevo_pedido' | 'pedido_listo' | 'cuenta_pedida' | 'stock_bajo';

export interface StaffNotification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  orderId?: string;
  tableNumber?: number;
  timestamp: string;
  read: boolean;
}

export interface GlobalSettings {
  adminPin: string;
  soundEnabled: boolean;
  lastUpdated: string;
}
