import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  CheckCircle2,
  X,
  Heart,
  Sparkles,
  Clock,
  MapPin,
  Instagram,
  Phone,
  ArrowRight,
  MessageCircle,
} from 'lucide-react';
import {
  CartItem,
  OrderChannel,
  Product,
  ProductCategory,
  StaffSession,
} from './types';
import { useAmasandoData } from './hooks/useAmasandoData';
import { storageService } from './services/storage';
import { BRAND_LOGO_URL } from './constants/brand';

import { OfflineBanner } from './components/pwa/OfflineBanner';
import { AppLaunchIntro } from './components/pwa/AppLaunchIntro';
import { PWAInstallCard } from './components/pwa/PWAInstallCard';
import { ClientHeader } from './components/client/ClientHeader';
import { HeroShowcase } from './components/client/HeroShowcase';
import { FeaturedCarousel } from './components/client/FeaturedCarousel';
import { CategoryGrid } from './components/client/CategoryGrid';
import { ProductCard } from './components/client/ProductCard';
import { ProductModal } from './components/client/ProductModal';
import { CartDrawer } from './components/client/CartDrawer';
import { MobileTabBar, MobileNavTab } from './components/client/MobileTabBar';
import { StaffPinModal } from './components/auth/StaffPinModal';
import { StaffHeader, StaffTab } from './components/staff/StaffHeader';
import { KitchenKDS } from './components/staff/KitchenKDS';
import { WaiterPanel } from './components/staff/WaiterPanel';
import { TableMap } from './components/staff/TableMap';
import { AdminPanel } from './components/staff/AdminPanel';
import { ReportsView } from './components/staff/ReportsView';
import { NotificationsDrawer } from './components/staff/NotificationsDrawer';

const FAVORITES_STORAGE_KEY = 'amasando_client_favorites_v1';

const CATEGORY_TITLES: Record<ProductCategory, string> = {
  todos: 'Toda Nuestra Vitrina Artesanal',
  pasteleria: 'Pastelería de Autor & Tortas',
  galletas: 'Galletas Artesanales & Dubai',
  bolleria: 'Empanadas & Bollería Horneada',
  sandwiches: 'Sándwiches, Tostones & Desayunos',
  wraps_lasagnas: 'Wraps & Lasagna Artesanal',
  bebidas: 'Café de Especialidad & Bebidas',
};

export default function App() {
  const { store, products, stock, orders, tables, notifications, settings, refresh } =
    useAmasandoData();

  // Direct-to-catalog experience preceded by Netflix/Disney+ style native app launch intro
  const [showIntro, setShowIntro] = useState(true);
  const handleIntroComplete = useCallback(() => setShowIntro(false), []);
  const [view, setView] = useState<'catalog' | 'staff'>('catalog');
  const [channel, setChannel] = useState<OrderChannel>('delivery');
  const [tableNumber, setTableNumber] = useState<number | undefined>(undefined);

  // Catalog filters & favorites
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modals & Drawers
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<{ code: string; whatsappUrl: string } | null>(
    null
  );
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // Staff Session (Secret 3-tap logo access)
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [staffSession, setStaffSession] = useState<StaffSession | null>(null);
  const [staffTab, setStaffTab] = useState<StaffTab>('cocina');
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const menuSectionRef = useRef<HTMLDivElement | null>(null);

  // Parse URL params for direct QR Carta (?mode=carta) or Table (?mesa=1..12)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const modeParam = params.get('mode')?.toLowerCase();
    const mesaParam = params.get('mesa');

    if (mesaParam) {
      const parsedTable = parseInt(mesaParam, 10);
      if (!isNaN(parsedTable) && parsedTable >= 1 && parsedTable <= 12) {
        setChannel('mesa');
        setTableNumber(parsedTable);
        return;
      }
    }

    if (modeParam === 'carta' || modeParam === 'salon') {
      setChannel('carta');
      setTableNumber(undefined);
    } else {
      setChannel('delivery');
      setTableNumber(undefined);
    }
  }, []);

  // Persist favorites locally
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // Cart helpers
  const triggerAddedToast = (productName: string) => {
    setAddedToast(productName);
    setTimeout(() => {
      setAddedToast((curr) => (curr === productName ? null : curr));
    }, 1800);
  };

  const handleAddToCart = ({
    product,
    quantity,
    selectedOption,
    dedication,
  }: {
    product: Product;
    quantity: number;
    selectedOption?: string;
    dedication?: string;
  }) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.selectedOption === selectedOption &&
          item.dedication === dedication
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const nextQty = updated[existingIdx].quantity + quantity;
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: nextQty,
          subtotal: nextQty * product.price,
        };
        return updated;
      }

      return [
        ...prev,
        {
          id: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity,
          imageUrl: product.imageUrl,
          selectedOption,
          dedication,
          subtotal: quantity * product.price,
        },
      ];
    });
    triggerAddedToast(product.name);
  };

  const handleQuickAdd = (product: Product) => {
    handleAddToCart({
      product,
      quantity: 1,
      selectedOption: product.options?.[0]?.defaultValue,
    });
  };

  const handleQuickDecrement = (productId: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId);
      if (idx === -1) return prev;
      const item = prev[idx];
      if (item.quantity <= 1) {
        return prev.filter((_, i) => i !== idx);
      }
      const next = [...prev];
      next[idx] = {
        ...item,
        quantity: item.quantity - 1,
        subtotal: (item.quantity - 1) * item.price,
      };
      return next;
    });
  };

  const handleUpdateCartQuantity = (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== itemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, quantity: newQty, subtotal: newQty * item.price }
          : item
      )
    );
  };

  const handleRemoveCartItem = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const handleOrderSuccess = (code: string, whatsappUrl: string) => {
    setIsCartOpen(false);
    setOrderSuccess({ code, whatsappUrl });
    setTimeout(() => setOrderSuccess(null), 12000);
  };

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.subtotal, 0), [cart]);
  const qtyByProductId = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((item) => {
      map[item.productId] = (map[item.productId] || 0) + item.quantity;
    });
    return map;
  }, [cart]);

  // Filtered catalog products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (showFavoritesOnly && !favorites.includes(p.id)) return false;
      if (activeCategory !== 'todos' && p.category !== activeCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, activeCategory, searchQuery, showFavoritesOnly, favorites]);

  const scrollToMenu = () => {
    menuSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Staff handlers
  const handleStaffLoginSuccess = (session: StaffSession) => {
    setStaffSession(session);
    setIsPinModalOpen(false);
    setView('staff');
    if (session.role === 'cocina') setStaffTab('cocina');
    else if (session.role === 'mozo') setStaffTab('mozo');
    else setStaffTab('cocina');
  };

  const handleExitStaff = () => {
    setStaffSession(null);
    setView('catalog');
  };

  const handleToggleSound = () => {
    storageService.updateSettings({ soundEnabled: !settings.soundEnabled });
  };

  const handleSimulateOrder = () => {
    const sample1 = products.find((p) => p.id === 'fatia-chocodubai') || products[0];
    const sample2 = products.find((p) => p.id === 'bumble-coffee') || products[products.length - 1];
    const isDel = Math.random() > 0.45;
    const randTable = Math.floor(Math.random() * 12) + 1;
    const items: CartItem[] = [
      {
        id: `sim-1-${Date.now()}`,
        productId: sample1.id,
        name: sample1.name,
        price: sample1.price,
        quantity: 1,
        imageUrl: sample1.imageUrl,
        subtotal: sample1.price,
      },
      {
        id: `sim-2-${Date.now()}`,
        productId: sample2.id,
        name: sample2.name,
        price: sample2.price,
        quantity: 1,
        imageUrl: sample2.imageUrl,
        subtotal: sample2.price,
      },
    ];
    const subtotal = sample1.price + sample2.price;
    const fee = isDel ? store.deliveryFee : 0;

    storageService.createOrder({
      channel: isDel ? 'delivery' : 'mesa',
      tableNumber: isDel ? undefined : randTable,
      customerName: isDel ? 'Cliente Demo Huancayo' : undefined,
      customerPhone: isDel ? '964 555 210' : undefined,
      deliveryAddress: isDel ? 'Calle Real 842, Huancayo' : undefined,
      items,
      subtotal,
      deliveryFee: fee,
      total: subtotal + fee,
      paymentMethod: 'yape',
      paymentStatus: 'pendiente',
    });
  };

  const handleWaiterTakeOrder = (tNum: number) => {
    setChannel('mesa');
    setTableNumber(tNum);
    setView('catalog');
  };

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  // --- STAFF OPERATIONS VIEW ---
  if (view === 'staff' && staffSession) {
    return (
      <div className="min-h-screen bg-[#FDF6F9] text-[#3D1223] flex flex-col">
        <OfflineBanner />
        <StaffHeader
          session={staffSession}
          store={store}
          activeTab={staffTab}
          onSelectTab={setStaffTab}
          unreadCount={unreadNotifsCount}
          onOpenNotifications={() => setIsNotifOpen(true)}
          soundEnabled={settings.soundEnabled}
          onToggleSound={handleToggleSound}
          onExitStaff={handleExitStaff}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
          {staffTab === 'cocina' && (
            <KitchenKDS store={store} orders={orders} onSimulateOrder={handleSimulateOrder} />
          )}
          {staffTab === 'mozo' && (
            <WaiterPanel
              store={store}
              orders={orders}
              tables={tables}
              onOpenTakeOrder={handleWaiterTakeOrder}
            />
          )}
          {staffTab === 'mesas' && (
            <TableMap
              store={store}
              tables={tables}
              onTakeOrderForTable={handleWaiterTakeOrder}
            />
          )}
          {staffTab === 'admin' && (
            <AdminPanel
              store={store}
              products={products}
              stock={stock}
              settings={settings}
              onRefresh={refresh}
            />
          )}
          {staffTab === 'reportes' && (
            <ReportsView
              store={store}
              orders={orders}
              tables={tables}
              products={products}
              stock={stock}
              onNavigateToStock={() => setStaffTab('admin')}
            />
          )}
        </main>

        <NotificationsDrawer
          isOpen={isNotifOpen}
          onClose={() => setIsNotifOpen(false)}
          notifications={notifications}
        />
      </div>
    );
  }

  // --- ULTRA-VISUAL DIRECT-TO-CATALOG STOREFRONT ---
  const showEditorialHero = !searchQuery.trim() && !showFavoritesOnly;
  const freeDeliveryRemaining = Math.max(0, store.minFreeDelivery - cartSubtotal);

  return (
    <div className="min-h-screen bg-[#FDF6F9] text-[#3D1223] flex flex-col">
      <AnimatePresence>
        {showIntro && <AppLaunchIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>

      <OfflineBanner />

      <ClientHeader
        channel={channel}
        tableNumber={tableNumber}
        store={store}
        cartCount={cartCount}
        favoritesCount={favorites.length}
        showFavoritesOnly={showFavoritesOnly}
        onToggleFavoritesOnly={() => setShowFavoritesOnly((v) => !v)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenStaffPin={() => setIsPinModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Order Confirmation Banner */}
      <AnimatePresence>
        {orderSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            className="max-w-7xl w-full mx-auto px-4 pt-4"
          >
            <div className="p-4 rounded-2xl bg-[#EDF5F0] border border-[#3F7356]/35 flex flex-wrap items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#3F7356] shrink-0" />
                <div>
                  <h4 className="font-serif font-bold text-sm text-[#3D1223]">
                    ¡Pedido {orderSuccess.code} confirmado!
                  </h4>
                  <p className="text-xs text-[#3F7356]">
                    Te estamos redirigiendo a WhatsApp para completar tu atención.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={orderSuccess.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold shadow-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Abrir WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setOrderSuccess(null)}
                  className="p-1.5 text-[#3F7356] hover:bg-white/60 rounded-full cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Visual Storefront */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 pt-5 pb-36 md:pb-28 space-y-8">
        {/* 1. Full-Bleed Animated Hero Showcase */}
        {showEditorialHero && (
          <HeroShowcase
            products={products}
            isCartaMode={channel === 'carta' || channel === 'mesa'}
            onSelectProduct={setSelectedProduct}
            onScrollToMenu={scrollToMenu}
          />
        )}

        {/* 1B. Native PWA Install App Strip (Auto-hides once installed in standalone mode) */}
        {showEditorialHero && <PWAInstallCard />}

        {/* 2. Best Sellers Horizontal Visual Carousel */}
        {showEditorialHero && activeCategory === 'todos' && (
          <FeaturedCarousel
            products={products}
            stock={stock}
            onSelect={setSelectedProduct}
            onQuickAdd={handleQuickAdd}
          />
        )}

        {/* 3. Visual Photo Category Grid + Catalog Anchor */}
        <div ref={menuSectionRef} className="scroll-mt-24 space-y-6">
          <CategoryGrid
            activeCategory={activeCategory}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              if (showFavoritesOnly) setShowFavoritesOnly(false);
            }}
          />

          {/* Catalog Section Heading */}
          <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B59C52] block">
                {showFavoritesOnly ? 'Tu Selección Guardada' : 'Vitrina Artesanal del Día'}
              </span>
              <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#3D1223] flex items-center gap-2 mt-0.5">
                <span>
                  {showFavoritesOnly
                    ? 'Tus Productos Favoritos'
                    : CATEGORY_TITLES[activeCategory]}
                </span>
              </h2>
            </div>

            <div className="flex items-center gap-2.5 text-sm text-[#7A5362]">
              <span className="tabular-nums font-medium">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}
              </span>
              {(activeCategory !== 'todos' || searchQuery || showFavoritesOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('todos');
                    setSearchQuery('');
                    setShowFavoritesOnly(false);
                  }}
                  className="text-[#983255] font-bold hover:underline ml-1 cursor-pointer"
                >
                  Ver toda la carta
                </button>
              )}
            </div>
          </div>

          {/* 4. Animated Lush Product Grid (Spacious 1-col on mobile for crisp readability & thumb ergonomics) */}
          {filteredProducts.length === 0 ? (
            <div className="py-16 px-6 rounded-[2rem] bg-white border border-[#EDD5DF] text-center space-y-3.5">
              <Heart className="w-10 h-10 text-[#E5C1D2] mx-auto" />
              <h3 className="font-serif font-bold text-xl text-[#3D1223]">
                {showFavoritesOnly
                  ? 'Aún no guardaste favoritos'
                  : 'No encontramos productos con esa búsqueda'}
              </h3>
              <p className="text-sm text-[#7A5362] max-w-sm mx-auto leading-relaxed">
                {showFavoritesOnly
                  ? 'Toca el corazón en cualquier torta, galleta Dubai o bebida para tenerla siempre a mano.'
                  : 'Prueba buscando Dubai, cheesecake, empanada, sándwich o café.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('todos');
                  setSearchQuery('');
                  setShowFavoritesOnly(false);
                }}
                className="inline-flex items-center gap-2 min-h-[48px] px-6 py-3 rounded-2xl bg-[#983255] hover:bg-[#7D2644] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Explorar toda la carta</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
            >
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    stock={stock[product.id] ?? 0}
                    cartQuantity={qtyByProductId[product.id] || 0}
                    isFavorite={favorites.includes(product.id)}
                    onToggleFavorite={toggleFavorite}
                    onSelect={setSelectedProduct}
                    onQuickAdd={handleQuickAdd}
                    onQuickDecrement={handleQuickDecrement}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* 5. Editorial Craftsmanship & Delivery Promise Band */}
        <section className="rounded-[2rem] bg-[#3D1223] text-white p-6 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#F3DA8D] text-sm font-semibold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Horneado cada mañana</span>
              </div>
              <p className="text-sm text-[#F9DFEA]/90 leading-relaxed">
                Trabajamos con mantequilla artesanal, pistacho puro, chocolate real y pan de masa madre de fermentación lenta.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#F3DA8D] text-sm font-semibold uppercase tracking-wider">
                <Clock className="w-4 h-4" />
                <span>Horario & Delivery</span>
              </div>
              <p className="text-sm text-[#F9DFEA]/90 leading-relaxed">
                {store.schedule}. Envío gratis por compras desde S/ {store.minFreeDelivery.toFixed(0)} en {store.city}.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#F3DA8D] text-sm font-semibold uppercase tracking-wider">
                <MapPin className="w-4 h-4" />
                <span>Pedidos Especiales</span>
              </div>
              <p className="text-sm text-[#F9DFEA]/90 leading-relaxed">
                ¿Tortas personalizadas o cajas de regalo? Escríbenos por WhatsApp al {store.phone} y lo coordinamos contigo.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Brand Footer (Desktop only / tucked nicely above mobile tab bar) */}
      <footer className="hidden md:block border-t border-[#EDD5DF] bg-white/80 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#7A5362]">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_LOGO_URL}
              alt="Amasando Bakehouse"
              className="w-9 h-9 rounded-xl bg-[#F9DFEA] p-0.5 object-contain border border-[#E5C1D2]"
            />
            <div>
              <span className="font-serif font-bold text-[#3D1223] block">{store.name}</span>
              <span className="text-xs text-[#9E7A88]">{store.tagline}</span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-[#983255]" />
              <span>{store.phone}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Instagram className="w-4 h-4 text-[#983255]" />
              <span>@amasandobakehouse</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Quick Added Micro-Toast */}
      <AnimatePresence>
        {addedToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            className="fixed bottom-[154px] md:bottom-24 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-2xl bg-[#3D1223] text-white text-sm font-medium shadow-xl flex items-center gap-2 border border-white/15 pointer-events-none whitespace-nowrap"
          >
            <CheckCircle2 className="w-4 h-4 text-[#F3DA8D]" />
            <span>Agregado: {addedToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated Floating Bottom Cart Bar (Positioned cleanly above mobile tab bar) */}
      <AnimatePresence>
        {cartCount > 0 && !isCartOpen && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="fixed bottom-[82px] md:bottom-5 inset-x-0 z-40 px-4 pointer-events-none"
          >
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="pointer-events-auto max-w-lg w-full mx-auto min-h-[56px] flex items-center justify-between gap-4 px-5 py-3.5 rounded-2xl bg-[#983255] hover:bg-[#7D2644] text-white shadow-2xl shadow-[#3D1223]/35 border border-white/15 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center font-bold text-base tabular-nums text-[#F3DA8D]">
                  {cartCount}
                </div>
                <div className="text-left leading-tight">
                  <span className="font-bold text-sm sm:text-base block">
                    {channel === 'delivery'
                      ? 'Ver Mi Pedido'
                      : channel === 'mesa'
                      ? `Comanda · Mesa ${tableNumber}`
                      : 'Ver Mi Selección'}
                  </span>
                  {channel === 'delivery' && (
                    <span className="text-xs text-[#F9DFEA]/90 block">
                      {freeDeliveryRemaining === 0
                        ? '¡Tienes envío gratis desbloqueado!'
                        : `Te faltan S/ ${freeDeliveryRemaining.toFixed(2)} para envío gratis`}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-serif font-bold text-lg sm:text-xl tabular-nums">
                  S/ {cartSubtotal.toFixed(2)}
                </span>
                <ShoppingBag className="w-5 h-5 text-[#F3DA8D]" />
              </div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Native Mobile App Bottom Tab Navigation Bar */}
      <MobileTabBar
        activeTab={
          (isCartOpen
            ? 'pedido'
            : showFavoritesOnly
            ? 'favoritos'
            : activeCategory !== 'todos'
            ? 'carta'
            : 'inicio') as MobileNavTab
        }
        favoritesCount={favorites.length}
        cartCount={cartCount}
        onSelectHome={() => {
          setShowFavoritesOnly(false);
          setActiveCategory('todos');
          setSearchQuery('');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCatalog={() => {
          setShowFavoritesOnly(false);
          scrollToMenu();
        }}
        onSelectFavorites={() => {
          setShowFavoritesOnly((v) => !v);
          scrollToMenu();
        }}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        stock={selectedProduct ? stock[selectedProduct.id] ?? 0 : 0}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        channel={channel}
        tableNumber={tableNumber}
        store={store}
        items={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onOrderSuccess={handleOrderSuccess}
      />

      <StaffPinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={handleStaffLoginSuccess}
      />
    </div>
  );
}
