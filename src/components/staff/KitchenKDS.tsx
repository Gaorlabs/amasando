import React from 'react';
import { Clock, ChefHat, CheckCircle2, Bike, UtensilsCrossed, PlusCircle } from 'lucide-react';
import { Order, OrderStatus, StoreConfig } from '../../types';
import { storageService } from '../../services/storage';

interface Props {
  store: StoreConfig;
  orders: Order[];
  onSimulateOrder: () => void;
}

export const KitchenKDS: React.FC<Props> = ({ store, orders, onSimulateOrder }) => {
  const pending = orders.filter((o) => o.status === 'pendiente');
  const preparing = orders.filter((o) => o.status === 'preparando');
  const ready = orders.filter((o) => o.status === 'listo');

  const moveOrder = (orderId: string, nextStatus: OrderStatus) => {
    storageService.updateOrderStatus(orderId, nextStatus);
  };

  const renderCard = (order: Order, nextStatus: OrderStatus, ctaLabel: string, ctaClass: string) => (
    <div
      key={order.id}
      className="rounded-2xl bg-white border border-[#EDD5DF] p-4 shadow-xs space-y-3"
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F4E3EC]">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-sm text-[#3D1223]">{order.code}</span>
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg ${
              order.channel === 'delivery'
                ? 'bg-[#F9DFEA] text-[#983255]'
                : 'bg-[#FBF4E4] text-[#8A7029]'
            }`}
          >
            {order.channel === 'delivery' ? (
              <>
                <Bike className="w-3 h-3" /> Delivery
              </>
            ) : (
              <>
                <UtensilsCrossed className="w-3 h-3" /> Mesa {order.tableNumber || '-'}
              </>
            )}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#9E7A88] font-mono">
          <Clock className="w-3 h-3" />
          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {order.customerName && (
        <div className="text-xs text-[#7A5362]">
          Cliente: <strong className="text-[#3D1223]">{order.customerName}</strong>
        </div>
      )}

      <ul className="space-y-1.5">
        {order.items.map((item) => (
          <li key={item.id} className="text-xs text-[#3D1223] flex items-start gap-2">
            <span className="font-mono font-bold text-[#983255] shrink-0">{item.quantity}x</span>
            <div>
              <span className="font-semibold">{item.name}</span>
              {item.selectedOption && (
                <div className="text-[11px] text-[#7A5362]">Opción: {item.selectedOption}</div>
              )}
              {item.dedication && (
                <div className="text-[11px] text-[#983255] italic">"{item.dedication}"</div>
              )}
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => moveOrder(order.id, nextStatus)}
        className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${ctaClass}`}
      >
        {ctaLabel}
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-[#3D1223]">
            Monitor de Cocina & Pastelería (KDS)
          </h2>
          <p className="text-xs text-[#7A5362]">
            {store.name} · Flujo en vivo de pedidos Delivery y Salón
          </p>
        </div>

        <button
          type="button"
          onClick={onSimulateOrder}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#983255] hover:bg-[#7D2644] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Simular Pedido Entrante</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Column 1: Pendiente */}
        <div className="rounded-3xl bg-[#FDF6F9] border border-[#EDD5DF] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-serif font-bold text-sm text-[#983255]">
              Por Preparar ({pending.length})
            </span>
            <Clock className="w-4 h-4 text-[#983255]" />
          </div>
          {pending.length === 0 ? (
            <p className="text-xs text-[#9E7A88] py-8 text-center">Sin comandas pendientes</p>
          ) : (
            pending.map((o) =>
              renderCard(
                o,
                'preparando',
                'Iniciar Preparación',
                'bg-[#983255] hover:bg-[#7D2644] text-white'
              )
            )
          )}
        </div>

        {/* Column 2: Preparando */}
        <div className="rounded-3xl bg-[#FBF4E4]/60 border border-[#EBDDB6] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-serif font-bold text-sm text-[#8A7029]">
              En Preparación ({preparing.length})
            </span>
            <ChefHat className="w-4 h-4 text-[#B59C52]" />
          </div>
          {preparing.length === 0 ? (
            <p className="text-xs text-[#9E7A88] py-8 text-center">Nada en horno / barra ahora</p>
          ) : (
            preparing.map((o) =>
              renderCard(
                o,
                'listo',
                'Marcar Listo para Servir',
                'bg-[#B59C52] hover:bg-[#9C843F] text-white'
              )
            )
          )}
        </div>

        {/* Column 3: Listo */}
        <div className="rounded-3xl bg-[#EDF5F0] border border-[#C6DFD0] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-serif font-bold text-sm text-[#3F7356]">
              Listo / Despacho ({ready.length})
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#3F7356]" />
          </div>
          {ready.length === 0 ? (
            <p className="text-xs text-[#7A5362] py-8 text-center">Sin pedidos esperando entrega</p>
          ) : (
            ready.map((o) =>
              renderCard(
                o,
                'entregado',
                'Confirmar Entregado',
                'bg-[#3F7356] hover:bg-[#335E46] text-white'
              )
            )
          )}
        </div>
      </div>
    </div>
  );
};
