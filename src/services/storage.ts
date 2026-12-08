import {
  CartItem,
  GlobalSettings,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  StaffNotification,
  StoreConfig,
  TableSession,
} from '../types';
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STOCK,
  INITIAL_STORE,
  generateInitialTables,
} from '../data/initialData';
import { soundService } from './sound';

const STORAGE_KEYS = {
  STORE: 'amasando_single_store_v2',
  PRODUCTS: 'amasando_single_products_v2',
  STOCK: 'amasando_single_stock_v2',
  ORDERS: 'amasando_single_orders_v2',
  TABLES: 'amasando_single_tables_v2',
  NOTIFICATIONS: 'amasando_single_notifications_v2',
  SETTINGS: 'amasando_single_settings_v2',
};

let syncChannel: BroadcastChannel | null = null;
if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  try {
    syncChannel = new BroadcastChannel('amasando_single_sync_v2');
    syncChannel.onmessage = (event) => {
      if (event.data?.type === 'SYNC') {
        window.dispatchEvent(new CustomEvent('amasando:data-changed', { detail: event.data }));
      }
    };
  } catch {
    // Ignore unsupported BroadcastChannel
  }
}

function broadcastChange(action: string, payload?: unknown) {
  if (typeof window === 'undefined') return;
  const eventData = { type: 'SYNC', action, payload, timestamp: Date.now() };
  if (syncChannel) {
    try {
      syncChannel.postMessage(eventData);
    } catch {}
  }
  window.dispatchEvent(new CustomEvent('amasando:data-changed', { detail: eventData }));
}

export const storageService = {
  // --- STORE CONFIG ---
  getStore(): StoreConfig {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STORE);
      if (data) return JSON.parse(data);
    } catch {}
    this.saveStore(INITIAL_STORE);
    return INITIAL_STORE;
  },

  saveStore(store: StoreConfig) {
    localStorage.setItem(STORAGE_KEYS.STORE, JSON.stringify(store));
    broadcastChange('STORE_UPDATED');
  },

  updateStore(updates: Partial<StoreConfig>) {
    const current = this.getStore();
    this.saveStore({ ...current, ...updates });
  },

  // --- PRODUCTS ---
  getProducts(): Product[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      if (data) return JSON.parse(data);
    } catch {}
    this.saveProducts(INITIAL_PRODUCTS);
    return INITIAL_PRODUCTS;
  },

  saveProducts(products: Product[]) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    broadcastChange('PRODUCTS_UPDATED');
  },

  updateProductPrice(productId: string, newPrice: number) {
    const products = this.getProducts().map((p) =>
      p.id === productId ? { ...p, price: newPrice } : p
    );
    this.saveProducts(products);
  },

  // --- STOCK ---
  getStock(): Record<string, number> {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.STOCK);
      if (data) return JSON.parse(data);
    } catch {}
    this.saveStock(INITIAL_STOCK);
    return INITIAL_STOCK;
  },

  saveStock(stock: Record<string, number>) {
    localStorage.setItem(STORAGE_KEYS.STOCK, JSON.stringify(stock));
    broadcastChange('STOCK_UPDATED');
  },

  adjustStock(productId: string, delta: number) {
    const stock = this.getStock();
    const current = stock[productId] ?? 10;
    const updated = Math.max(0, current + delta);
    stock[productId] = updated;
    this.saveStock(stock);

    if (updated <= 2) {
      const prod = this.getProducts().find((p) => p.id === productId);
      this.addNotification({
        type: 'stock_bajo',
        title: updated === 0 ? 'Stock Agotado' : 'Stock Crítico',
        description: `${prod?.name || 'Producto'} tiene ${updated} unidades disponibles.`,
      });
      if (this.getSettings().soundEnabled) {
        soundService.playStockAlertSound();
      }
    }
  },

  // --- ORDERS ---
  getOrders(): Order[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (data) return JSON.parse(data);
    } catch {}
    this.saveOrders(INITIAL_ORDERS);
    return INITIAL_ORDERS;
  },

  saveOrders(orders: Order[]) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    broadcastChange('ORDERS_UPDATED');
  },

  createOrder(orderData: Omit<Order, 'id' | 'code' | 'createdAt' | 'status'>): Order {
    const orders = this.getOrders();
    const code = `AM-${orders.length + 1044}`;

    const newOrder: Order = {
      ...orderData,
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code,
      status: 'pendiente',
      createdAt: new Date().toISOString(),
    };

    orders.unshift(newOrder);
    this.saveOrders(orders);

    orderData.items.forEach((item) => {
      this.adjustStock(item.productId, -item.quantity);
    });

    if (orderData.channel === 'mesa' && orderData.tableNumber) {
      this.addItemsToTable(orderData.tableNumber, orderData.items);
    }

    const channelLabel =
      orderData.channel === 'delivery'
        ? 'Delivery a domicilio'
        : orderData.tableNumber
        ? `Mesa ${orderData.tableNumber}`
        : 'Pedido en Local';

    this.addNotification({
      type: 'nuevo_pedido',
      title: `Nuevo Pedido ${code}`,
      description: `${channelLabel} · S/ ${newOrder.total.toFixed(2)} · ${newOrder.items.length} productos`,
      orderId: newOrder.id,
      tableNumber: orderData.tableNumber,
    });

    if (this.getSettings().soundEnabled) {
      soundService.playNewOrderSound();
    }

    return newOrder;
  },

  updateOrderStatus(orderId: string, status: OrderStatus) {
    const orders = this.getOrders();
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    order.status = status;
    if (status === 'entregado') {
      order.completedAt = new Date().toISOString();
      order.paymentStatus = 'pagado';
    }

    this.saveOrders(orders);

    if (status === 'listo') {
      this.addNotification({
        type: 'pedido_listo',
        title: `Pedido Listo: ${order.code}`,
        description:
          order.channel === 'mesa'
            ? `Listo para llevar a Mesa ${order.tableNumber}`
            : 'Listo para despacho de Delivery',
        orderId: order.id,
        tableNumber: order.tableNumber,
      });
      if (this.getSettings().soundEnabled) {
        soundService.playReadySound();
      }
    }
  },

  // --- TABLES ---
  getTables(): TableSession[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TABLES);
      if (data) return JSON.parse(data);
    } catch {}
    const initialTables = generateInitialTables();
    this.saveTables(initialTables);
    return initialTables;
  },

  saveTables(tables: TableSession[]) {
    localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(tables));
    broadcastChange('TABLES_UPDATED');
  },

  addItemsToTable(tableNumber: number, items: CartItem[]) {
    const tables = this.getTables();
    const idx = tables.findIndex((t) => t.tableNumber === tableNumber);
    if (idx === -1) return;

    const roundTotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const table = tables[idx];
    table.status = 'ocupada';
    if (!table.openedAt) table.openedAt = new Date().toISOString();
    table.rounds.push({
      id: `rnd-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items,
      total: roundTotal,
    });
    table.totalAmount = (table.totalAmount || 0) + roundTotal;
    tables[idx] = table;
    this.saveTables(tables);
  },

  requestBill(tableNumber: number) {
    const tables = this.getTables();
    const table = tables.find((t) => t.tableNumber === tableNumber);
    if (!table) return;

    table.status = 'cuenta_pedida';
    table.billRequestedAt = new Date().toISOString();
    this.saveTables(tables);

    this.addNotification({
      type: 'cuenta_pedida',
      title: `Cuenta Solicitada: Mesa ${tableNumber}`,
      description: `Mesa ${tableNumber} solicita la cuenta. Total: S/ ${table.totalAmount.toFixed(2)}`,
      tableNumber,
    });

    if (this.getSettings().soundEnabled) {
      soundService.playBillRequestedSound();
    }
  },

  closeTable(tableNumber: number, paymentMethod: PaymentMethod = 'yape') {
    const tables = this.getTables();
    const table = tables.find((t) => t.tableNumber === tableNumber);
    if (!table) return;

    table.status = 'libre';
    table.rounds = [];
    table.totalAmount = 0;
    table.openedAt = undefined;
    table.billRequestedAt = undefined;
    this.saveTables(tables);

    const orders = this.getOrders();
    orders.forEach((o) => {
      if (o.tableNumber === tableNumber && o.status !== 'entregado') {
        o.status = 'entregado';
        o.paymentStatus = 'pagado';
        o.paymentMethod = paymentMethod;
        o.completedAt = new Date().toISOString();
      }
    });
    this.saveOrders(orders);
  },

  // --- NOTIFICATIONS ---
  getNotifications(): StaffNotification[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (data) return JSON.parse(data);
    } catch {}
    return [];
  },

  saveNotifications(notifs: StaffNotification[]) {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs.slice(0, 50)));
    broadcastChange('NOTIFICATIONS_UPDATED');
  },

  addNotification(notif: Omit<StaffNotification, 'id' | 'timestamp' | 'read'>) {
    const notifs = this.getNotifications();
    const newNotif: StaffNotification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    notifs.unshift(newNotif);
    this.saveNotifications(notifs);
  },

  markAllNotificationsRead() {
    const notifs = this.getNotifications().map((n) => ({ ...n, read: true }));
    this.saveNotifications(notifs);
  },

  clearNotifications() {
    this.saveNotifications([]);
  },

  // --- GLOBAL SETTINGS ---
  getSettings(): GlobalSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (data) return JSON.parse(data);
    } catch {}
    const defaultSettings: GlobalSettings = {
      adminPin: '1234',
      soundEnabled: true,
      lastUpdated: new Date().toISOString(),
    };
    this.saveSettings(defaultSettings);
    return defaultSettings;
  },

  saveSettings(settings: GlobalSettings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    broadcastChange('SETTINGS_UPDATED');
  },

  updateSettings(updates: Partial<GlobalSettings>) {
    const settings = this.getSettings();
    this.saveSettings({ ...settings, ...updates });
  },

  resetAll() {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    this.saveStore(INITIAL_STORE);
    this.saveProducts(INITIAL_PRODUCTS);
    this.saveStock(INITIAL_STOCK);
    this.saveOrders(INITIAL_ORDERS);
    this.saveTables(generateInitialTables());
    this.saveNotifications([
      {
        id: 'notif-seed-1',
        type: 'nuevo_pedido',
        title: 'Nuevo Pedido AM-1041',
        description: 'Delivery · 2x Fatia Chocodubai + 2x Galleta Dubai',
        orderId: 'ord-101',
        timestamp: '11:42',
        read: false,
      },
      {
        id: 'notif-seed-2',
        type: 'cuenta_pedida',
        title: 'Cuenta Solicitada: Mesa 6',
        description: 'Mesa 6 solicita la cuenta · Total S/ 52.00',
        tableNumber: 6,
        timestamp: '11:45',
        read: false,
      },
    ]);
    this.saveSettings({
      adminPin: '1234',
      soundEnabled: true,
      lastUpdated: new Date().toISOString(),
    });
    broadcastChange('FULL_RESET');
  },
};
