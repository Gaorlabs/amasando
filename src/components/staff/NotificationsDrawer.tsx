import React from 'react';
import { X, CheckCheck, Trash2, ShoppingBag, Receipt, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { StaffNotification } from '../../types';
import { storageService } from '../../services/storage';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  notifications: StaffNotification[];
}

export const NotificationsDrawer: React.FC<Props> = ({ isOpen, onClose, notifications }) => {
  if (!isOpen) return null;

  const getIcon = (type: StaffNotification['type']) => {
    switch (type) {
      case 'nuevo_pedido':
        return <ShoppingBag className="w-4 h-4 text-[#983255]" />;
      case 'pedido_listo':
        return <CheckCircle2 className="w-4 h-4 text-[#3F7356]" />;
      case 'cuenta_pedida':
        return <Receipt className="w-4 h-4 text-[#B59C52]" />;
      case 'stock_bajo':
        return <AlertTriangle className="w-4 h-4 text-[#983255]" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#2A0B17]/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#FDF6F9] border-b border-[#EDD5DF] flex items-center justify-between pt-safe">
          <div>
            <h3 className="font-serif font-bold text-base text-[#3D1223]">
              Alertas Operativas
            </h3>
            <p className="text-[11px] text-[#7A5362]">
              Notificaciones en tiempo real para cocina y salón
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-[#7A5362] hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-white border-b border-[#F4E3EC] flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => storageService.markAllNotificationsRead()}
            className="inline-flex items-center gap-1.5 font-semibold text-[#3F7356] hover:underline cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Marcar todas leídas</span>
          </button>
          <button
            type="button"
            onClick={() => storageService.clearNotifications()}
            className="inline-flex items-center gap-1.5 font-semibold text-[#9E7A88] hover:text-[#983255] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Limpiar</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {notifications.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#9E7A88]">
              Sin notificaciones pendientes por ahora.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-2xl border transition-colors ${
                  n.read
                    ? 'bg-white border-[#F4E3EC] opacity-75'
                    : 'bg-[#FDF6F9] border-[#E5C1D2]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white border border-[#EDD5DF] flex items-center justify-center shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-xs text-[#3D1223] truncate">{n.title}</h4>
                      <span className="text-[10px] font-mono text-[#9E7A88] shrink-0">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#7A5362] mt-0.5 leading-snug">{n.description}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
