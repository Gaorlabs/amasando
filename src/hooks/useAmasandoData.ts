import { useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storage';
import {
  GlobalSettings,
  Order,
  Product,
  StaffNotification,
  StoreConfig,
  TableSession,
} from '../types';

export function useAmasandoData() {
  const [store, setStore] = useState<StoreConfig>(() => storageService.getStore());
  const [products, setProducts] = useState<Product[]>(() => storageService.getProducts());
  const [stock, setStock] = useState<Record<string, number>>(() => storageService.getStock());
  const [orders, setOrders] = useState<Order[]>(() => storageService.getOrders());
  const [tables, setTables] = useState<TableSession[]>(() => storageService.getTables());
  const [notifications, setNotifications] = useState<StaffNotification[]>(() =>
    storageService.getNotifications()
  );
  const [settings, setSettings] = useState<GlobalSettings>(() => storageService.getSettings());

  const refresh = useCallback(() => {
    setStore(storageService.getStore());
    setProducts(storageService.getProducts());
    setStock(storageService.getStock());
    setOrders(storageService.getOrders());
    setTables(storageService.getTables());
    setNotifications(storageService.getNotifications());
    setSettings(storageService.getSettings());
  }, []);

  useEffect(() => {
    const handleSync = () => refresh();
    window.addEventListener('amasando:data-changed', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('amasando:data-changed', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [refresh]);

  return {
    store,
    products,
    stock,
    orders,
    tables,
    notifications,
    settings,
    refresh,
  };
}
