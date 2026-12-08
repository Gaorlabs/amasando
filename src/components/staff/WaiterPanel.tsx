import React from 'react';
import { Bell, CheckCircle2, Receipt, UtensilsCrossed, Bike } from 'lucide-react';
import { Order, PaymentMethod, StoreConfig, TableSession } from '../../types';
import { storageService } from '../../services/storage';

interface Props {
  store: StoreConfig;
  orders: Order[];
  tables: TableSession[];
  onOpenTakeOrder: (tableNumber: number) => void;
}

export const WaiterPanel: React.FC<Props> = ({
  store,
  orders,
  tables,
  onOpenTakeOrder,
}) => {
  const readyOrders = orders.filter((o) => o.status === 'listo');
  const billTables = tables.filter((t) => t.status === 'cuenta_pedida');
  const occupiedTables = tables.filter((t) => t.status === 'ocupada');

  const handleCloseTable = (tableNumber: number, method: PaymentMethod) => {
    storageService.closeTable(tableNumber, method);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif font-bold text-xl text-[#3D1223]">
          Panel de Atención a Mozos y Barra
        </h2>
        <p className="text-xs text-[#7A5362]">
          {store.name} · Pedidos listos en cocina y cuentas solicitadas en salón
        </p>
      </div>

      {/* Priority 1: Ready Orders */}
      <section className="space-y-3">
        <h3 className="font-serif font-bold text-base text-[#3F7356] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Pedidos Listos para Retirar ({readyOrders.length})</span>
        </h3>

        {readyOrders.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-[#EDD5DF] text-xs text-[#9E7A88] text-center">
            No hay pedidos esperando retiro en este momento.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {readyOrders.map((order) => (
              <div
                key={order.id}
                className="p-4 rounded-2xl bg-[#EDF5F0] border border-[#C6DFD0] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-sm text-[#3D1223]">{order.code}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F7356]">
                    {order.channel === 'delivery' ? (
                      <>
                        <Bike className="w-3.5 h-3.5" /> Delivery
                      </>
                    ) : (
                      <>
                        <UtensilsCrossed className="w-3.5 h-3.5" /> Mesa {order.tableNumber}
                      </>
                    )}
                  </span>
                </div>

                <ul className="space-y-1 text-xs text-[#3D1223]">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      <strong>{item.quantity}x</strong> {item.name}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => storageService.updateOrderStatus(order.id, 'entregado')}
                  className="w-full py-2.5 rounded-xl bg-[#3F7356] hover:bg-[#335E46] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Confirmar Entregado
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Priority 2: Bill Requested */}
      <section className="space-y-3">
        <h3 className="font-serif font-bold text-base text-[#8A7029] flex items-center gap-2">
          <Receipt className="w-4 h-4 text-[#B59C52]" />
          <span>Mesas Solicitando Cuenta ({billTables.length})</span>
        </h3>

        {billTables.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-[#EDD5DF] text-xs text-[#9E7A88] text-center">
            Ninguna mesa ha solicitado la cuenta todavía.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {billTables.map((table) => (
              <div
                key={table.tableNumber}
                className="p-4 rounded-2xl bg-[#FBF4E4] border border-[#DFC47B] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#983255]" />
                    <span className="font-serif font-bold text-base text-[#3D1223]">
                      Mesa {table.tableNumber}
                    </span>
                  </div>
                  <span className="font-serif font-bold text-lg text-[#983255] tabular-nums">
                    S/ {table.totalAmount.toFixed(2)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(['yape', 'efectivo', 'tarjeta'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => handleCloseTable(table.tableNumber, method)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#3D1223] hover:bg-[#571B33] text-white text-xs font-semibold uppercase transition-colors cursor-pointer"
                    >
                      Cobrar {method}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Occupied Tables */}
      <section className="space-y-3">
        <h3 className="font-serif font-bold text-base text-[#3D1223]">
          Mesas Ocupadas Activas ({occupiedTables.length})
        </h3>
        {occupiedTables.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-[#EDD5DF] text-xs text-[#9E7A88] text-center">
            No hay mesas ocupadas en este momento.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {occupiedTables.map((table) => (
              <div
                key={table.tableNumber}
                className="p-4 rounded-2xl bg-white border border-[#EDD5DF] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="font-serif font-bold text-base text-[#3D1223]">
                    Mesa {table.tableNumber}
                  </div>
                  <div className="text-xs text-[#7A5362] mt-0.5">
                    {table.rounds.length} comanda(s) ·{' '}
                    <strong className="text-[#983255] tabular-nums">
                      S/ {table.totalAmount.toFixed(2)}
                    </strong>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenTakeOrder(table.tableNumber)}
                  className="w-full py-2 rounded-xl bg-[#F9DFEA] hover:bg-[#983255] text-[#983255] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  + Agregar Productos
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
