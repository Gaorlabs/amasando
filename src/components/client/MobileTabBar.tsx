import React from 'react';
import { motion } from 'motion/react';
import { Home, UtensilsCrossed, Heart, ShoppingBag } from 'lucide-react';

export type MobileNavTab = 'inicio' | 'carta' | 'favoritos' | 'pedido';

interface Props {
  activeTab: MobileNavTab;
  favoritesCount: number;
  cartCount: number;
  onSelectHome: () => void;
  onSelectCatalog: () => void;
  onSelectFavorites: () => void;
  onOpenCart: () => void;
}

export const MobileTabBar: React.FC<Props> = ({
  activeTab,
  favoritesCount,
  cartCount,
  onSelectHome,
  onSelectCatalog,
  onSelectFavorites,
  onOpenCart,
}) => {
  const items: {
    id: MobileNavTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    onClick: () => void;
  }[] = [
    {
      id: 'inicio',
      label: 'Inicio',
      icon: <Home className="w-5 h-5" />,
      onClick: onSelectHome,
    },
    {
      id: 'carta',
      label: 'Carta',
      icon: <UtensilsCrossed className="w-5 h-5" />,
      onClick: onSelectCatalog,
    },
    {
      id: 'favoritos',
      label: 'Favoritos',
      icon: <Heart className={`w-5 h-5 ${activeTab === 'favoritos' ? 'fill-[#983255]' : ''}`} />,
      badge: favoritesCount > 0 ? favoritesCount : undefined,
      onClick: onSelectFavorites,
    },
    {
      id: 'pedido',
      label: 'Pedido',
      icon: <ShoppingBag className="w-5 h-5" />,
      badge: cartCount > 0 ? cartCount : undefined,
      onClick: onOpenCart,
    },
  ];

  return (
    <nav
      aria-label="Navegación principal móvil"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#EDD5DF] shadow-[0_-6px_24px_rgba(61,18,35,0.08)] pb-safe"
    >
      <div className="grid grid-cols-4 h-[64px] px-2">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-2xl transition-colors cursor-pointer ${
                isActive ? 'text-[#983255]' : 'text-[#7A5362] hover:text-[#3D1223]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileActiveTabBar"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute top-0 w-9 h-[3px] rounded-b-full bg-[#983255]"
                />
              )}

              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#983255] text-white text-[11px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>

              <span className={`text-[12px] leading-none ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
