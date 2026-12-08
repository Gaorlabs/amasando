import React from 'react';
import {
  Bell,
  Volume2,
  VolumeX,
  LogOut,
  ChefHat,
  UtensilsCrossed,
  Grid,
  Settings,
  BarChart3,
} from 'lucide-react';
import { StaffSession, StoreConfig } from '../../types';
import { BRAND_LOGO_URL } from '../../constants/brand';

export type StaffTab = 'cocina' | 'mozo' | 'mesas' | 'admin' | 'reportes';

interface Props {
  session: StaffSession;
  store: StoreConfig;
  activeTab: StaffTab;
  onSelectTab: (tab: StaffTab) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitStaff: () => void;
}

export const StaffHeader: React.FC<Props> = ({
  session,
  store,
  activeTab,
  onSelectTab,
  unreadCount,
  onOpenNotifications,
  soundEnabled,
  onToggleSound,
  onExitStaff,
}) => {
  const isAdmin = session.role === 'admin';
  const isCocina = session.role === 'cocina';
  const isMozo = session.role === 'mozo';

  const tabs: { id: StaffTab; label: string; icon: React.ReactNode; visible: boolean }[] = [
    {
      id: 'cocina',
      label: 'Cocina KDS',
      icon: <ChefHat className="w-4 h-4" />,
      visible: isAdmin || isCocina,
    },
    {
      id: 'mozo',
      label: 'Atención Mozos',
      icon: <UtensilsCrossed className="w-4 h-4" />,
      visible: isAdmin || isMozo,
    },
    {
      id: 'mesas',
      label: 'Mapa 12 Mesas',
      icon: <Grid className="w-4 h-4" />,
      visible: isAdmin || isMozo,
    },
    {
      id: 'admin',
      label: 'Admin, Stock & QR',
      icon: <Settings className="w-4 h-4" />,
      visible: isAdmin,
    },
    {
      id: 'reportes',
      label: 'Ventas & Reportes',
      icon: <BarChart3 className="w-4 h-4" />,
      visible: isAdmin,
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#3D1223] text-white border-b border-white/10 shadow-lg pt-safe">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand + Role */}
        <div className="flex items-center gap-3">
          <img
            src={BRAND_LOGO_URL}
            alt="Amasando Bakehouse"
            className="w-9 h-9 rounded-xl bg-[#F9DFEA] p-0.5 object-contain shrink-0"
          />
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm sm:text-base text-white">
                {store.name}
              </span>
              <span className="text-[11px] font-semibold text-[#F3DA8D] px-2 py-0.5 rounded-lg bg-white/10">
                {session.roleName}
              </span>
            </div>
            <span className="text-[11px] text-[#F9DFEA]/70 block">{store.city}</span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Silenciar alertas' : 'Activar alertas sonoras'}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#F3DA8D]" />
            ) : (
              <VolumeX className="w-4 h-4 text-white/50" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Abrir notificaciones"
          >
            <Bell className="w-4 h-4 text-[#F9DFEA]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#983255] ring-2 ring-[#3D1223] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onExitStaff}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#983255] hover:bg-[#AD3A62] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Modo Cliente</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 pb-2 flex items-center gap-1.5 overflow-x-auto">
        {tabs
          .filter((t) => t.visible)
          .map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#F9DFEA] text-[#3D1223]'
                    : 'text-[#F9DFEA]/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
      </div>
    </header>
  );
};
