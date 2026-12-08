import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#3D1223] text-[#F9DFEA] text-xs font-medium shadow-lg border border-[#B59C52]/50 animate-bounce">
      <WifiOff className="w-3.5 h-3.5 text-[#D4B865]" />
      <span>Modo sin conexión · Navegando con datos locales</span>
    </div>
  );
};
