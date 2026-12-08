import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Search, Heart, X, QrCode } from 'lucide-react';
import { OrderChannel, StoreConfig } from '../../types';
import { PWAInstallButton } from '../pwa/PWAInstallButton';
import { BRAND_LOGO_URL } from '../../constants/brand';

interface Props {
  channel: OrderChannel;
  tableNumber?: number;
  store: StoreConfig;
  cartCount: number;
  favoritesCount: number;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  onOpenCart: () => void;
  onOpenStaffPin: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const ClientHeader: React.FC<Props> = ({
  channel,
  tableNumber,
  store,
  cartCount,
  favoritesCount,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  onOpenCart,
  onOpenStaffPin,
  searchQuery,
  onSearchChange,
}) => {
  const [searchExpanded, setSearchExpanded] = useState(false);

  // Secret 3-tap on logo for staff login
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleLogoTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);

    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onOpenStaffPin();
    } else {
      tapTimerRef.current = setTimeout(() => {
        tapCountRef.current = 0;
      }, 1200);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FDF6F9]/92 backdrop-blur-xl border-b border-[#EDD5DF] pt-safe">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Brand Zone: Official Logo (with 3-tap secret staff access) */}
        <button
          onClick={handleLogoTap}
          type="button"
          className="flex items-center gap-2.5 text-left group shrink-0 cursor-pointer min-h-[44px]"
          title={store.name}
        >
          <motion.img
            whileTap={{ scale: 0.92 }}
            src={BRAND_LOGO_URL}
            alt="Amasando Bakehouse"
            className="w-11 h-11 object-contain rounded-2xl bg-[#F9DFEA] p-0.5 border border-[#E5C1D2] shadow-2xs"
          />
          <div className="leading-tight">
            <span className="font-serif font-bold text-lg sm:text-xl text-[#983255] block tracking-tight whitespace-nowrap">
              Amasando
            </span>
            <span className="text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-[#B59C52] font-semibold block whitespace-nowrap">
              Bakehouse
            </span>
          </div>
        </button>

        {/* Center Desktop Search Input */}
        <div className="hidden md:block flex-1 max-w-md mx-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A5362]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar Dubai, cheesecake, empanadas, cafés..."
              className="w-full min-h-[44px] pl-11 pr-10 py-2.5 rounded-2xl bg-white border border-[#EDD5DF] text-sm text-[#3D1223] placeholder:text-[#9E7A88] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#9E7A88] hover:text-[#3D1223] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Interactive Controls (Clean & spacious on mobile — Favorites & Bag live in native bottom tab bar on mobile!) */}
        <div className="flex items-center gap-2 shrink-0">
          {channel === 'carta' && (
            <span className="hidden lg:inline-flex items-center gap-1.5 text-sm font-medium text-[#8A7029] px-3 py-1.5 rounded-xl bg-[#FBF4E4] border border-[#EBDDB6] whitespace-nowrap">
              <QrCode className="w-4 h-4" />
              <span>Carta Local</span>
            </span>
          )}
          {channel === 'mesa' && tableNumber && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#983255] px-3 py-1.5 rounded-xl bg-[#F9DFEA] border border-[#E5C1D2] whitespace-nowrap">
              <span>Mesa {tableNumber}</span>
            </span>
          )}

          {/* Smart PWA Install — Prominent & legible on Mobile & Desktop */}
          <PWAInstallButton variant="header" />

          {/* Mobile Search Toggle (44x44 touch target) */}
          <button
            type="button"
            onClick={() => setSearchExpanded((v) => !v)}
            className="md:hidden w-11 h-11 rounded-2xl bg-white border border-[#EDD5DF] flex items-center justify-center text-[#3D1223] hover:bg-[#F9DFEA] transition-colors cursor-pointer"
            aria-label="Buscar en la carta"
          >
            {searchExpanded ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          {/* Desktop Favorites Toggle */}
          <button
            type="button"
            onClick={onToggleFavoritesOnly}
            className={`hidden md:flex relative w-11 h-11 rounded-2xl border items-center justify-center transition-colors cursor-pointer ${
              showFavoritesOnly
                ? 'bg-[#983255] border-[#983255] text-white'
                : 'bg-white border-[#EDD5DF] text-[#983255] hover:bg-[#F9DFEA]'
            }`}
            title="Ver mis favoritos"
            aria-label="Ver favoritos"
          >
            <Heart className={`w-5 h-5 ${showFavoritesOnly ? 'fill-white' : ''}`} />
            {favoritesCount > 0 && !showFavoritesOnly && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B59C52] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {favoritesCount}
              </span>
            )}
          </button>

          {/* Desktop Shopping Bag Button */}
          <motion.button
            key={cartCount}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onOpenCart}
            className="hidden md:flex relative items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#3D1223] hover:bg-[#571B33] text-white transition-colors shadow-sm cursor-pointer"
            aria-label="Abrir mi pedido"
          >
            <ShoppingBag className="w-4 h-4 text-[#F3DA8D]" />
            <span className="text-sm font-semibold whitespace-nowrap">
              {channel === 'carta' ? 'Mi Selección' : 'Mi Pedido'}
            </span>
            {cartCount > 0 && (
              <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#983255] text-white text-xs font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </motion.button>
        </div>
      </div>

      {/* Expandable Mobile Search Bar (16px font size prevents iOS Safari auto-zoom) */}
      <AnimatePresence>
        {searchExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-[#F4E3EC] px-4 py-3 bg-[#FDF6F9]"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7A5362]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar tortas, galletas Dubai, cafés..."
                className="w-full min-h-[48px] pl-12 pr-10 py-3 rounded-2xl bg-white border border-[#EDD5DF] text-base text-[#3D1223] placeholder:text-[#9E7A88] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#9E7A88]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
