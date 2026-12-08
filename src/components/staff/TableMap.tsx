import React, { useState } from 'react';
import { UtensilsCrossed, Receipt, Plus, X } from 'lucide-react';
import { PaymentMethod, StoreConfig, TableSession } from '../../types';
import { storageService } from '../../services/storage';

interface Props {
  store: StoreConfig;
  tables: TableSession[];
  onTakeOrderForTable: (tableNumber: number) => void;
}

export const TableMap: React.FC<Props> = ({ store, tables, onTakeOrderForTable }) => {
  const [selectedTableNum, setSelectedTableNum] = useState<number | null>(null);

  const selectedTable = tables.find((t) => t.tableNumber === selectedTableNum) || null;

  const getStatusStyle = (status: TableSession['status']) => {
    switch (status) {
      case 'libre':
        return 'bg-white border-[#EDD5DF] hover:border-[#3F7356] text-[#3D1223]';
      case 'ocupada':
        return 'bg-[#F9DFEA] border-[#983255]/45 text-[#3D1223]';
      case 'cuenta_pedida':
        return 'bg-[#FBF4E4] border-[#B59C52] text-[#3D1223] ring-2 ring-[#B59C52]/30';
    }
  };

  const getStatusLabel = (status: TableSession['status']) => {
    switch (status) {
      case 'libre':
        return 'Libre';
      case 'ocupada':
        return 'Ocupada';
      case 'cuenta_pedida':
        return 'Pide Cuenta';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-[#3D1223]">
            Mapa Interactivo de 12 Mesas
          </h2>
          <p className="text-xs text-[#7A5362]">
            {store.name} · Toca una mesa para tomar pedido, ver rondas o cerrar cuenta
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[#3F7356]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3F7356]" /> Libre
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#983255]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#983255]" /> Ocupada
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#8A7029]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#B59C52]" /> Pide Cuenta
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
        {tables.map((table) => (
          <button
            key={table.tableNumber}
            type="button"
            onClick={() => setSelectedTableNum(table.tableNumber)}
            className={`p-4 rounded-3xl border text-left transition-all hover:-translate-y-0.5 shadow-xs cursor-pointer ${getStatusStyle(
              table.status
            )}`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-serif font-bold text-lg">Mesa {table.tableNumber}</span>
              <span className="text-[11px] font-semibold opacity-80">
                {getStatusLabel(table.status)}
              </span>
            </div>

            {table.status === 'libre' ? (
              <div className="text-xs text-[#9E7A88]">Disponible para clientes</div>
            ) : (
              <div className="flex items-end justify-between">
                <span className="text-xs text-[#7A5362]">{table.rounds.length} ronda(s)</span>
                <span className="font-serif font-bold text-base text-[#983255] tabular-nums">
                  S/ {table.totalAmount.toFixed(2)}
                </span>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Table Detail Modal */}
      {selectedTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2A0B17]/65 backdrop-blur-xs"
          onClick={() => setSelectedTableNum(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-[2rem] border border-[#EDD5DF] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#FDF6F9] border-b border-[#EDD5DF] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#3D1223] text-[#F3DA8D] flex items-center justify-center">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-[#3D1223]">
                    Mesa {selectedTable.tableNumber}
                  </h3>
                  <p className="text-xs text-[#7A5362]">{getStatusLabel(selectedTable.status)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTableNum(null)}
                className="p-1.5 rounded-full text-[#7A5362] hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[60dvh] overflow-y-auto">
              {selectedTable.rounds.length === 0 ? (
                <p className="text-xs text-[#9E7A88] text-center py-6">
                  Esta mesa está libre. Abre la carta para tomar su primer pedido.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedTable.rounds.map((round, idx) => (
                    <div
                      key={round.id}
                      className="p-3.5 rounded-2xl bg-[#FDF6F9] border border-[#EDD5DF] space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#7A5362]">
                        <span>Ronda #{idx + 1} · {round.timestamp}</span>
                        <span className="font-mono tabular-nums text-[#3D1223]">
                          S/ {round.total.toFixed(2)}
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-[#3D1223]">
                        {round.items.map((item) => (
                          <li key={item.id} className="flex justify-between gap-2">
                            <span>
                              <strong>{item.quantity}x</strong> {item.name}
                            </span>
                            <span className="font-mono tabular-nums">
                              S/ {item.subtotal.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {selectedTable.totalAmount > 0 && (
                <div className="flex items-center justify-between pt-3 border-t border-[#EDD5DF]">
                  <span className="font-semibold text-sm text-[#3D1223]">Total Acumulado</span>
                  <span className="font-serif font-bold text-xl text-[#983255] tabular-nums">
                    S/ {selectedTable.totalAmount.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            <div className="p-4 bg-[#FDF6F9] border-t border-[#EDD5DF] space-y-2">
              <button
                type="button"
                onClick={() => {
                  const num = selectedTable.tableNumber;
                  setSelectedTableNum(null);
                  onTakeOrderForTable(num);
                }}
                className="w-full py-3 rounded-xl bg-[#983255] hover:bg-[#7D2644] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tomar Pedido para Mesa {selectedTable.tableNumber}</span>
              </button>

              {selectedTable.status !== 'libre' && (
                <div className="grid grid-cols-3 gap-2">
                  {(['yape', 'efectivo', 'tarjeta'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => {
                        storageService.closeTable(selectedTable.tableNumber, method);
                        setSelectedTableNum(null);
                      }}
                      className="py-2 rounded-xl bg-[#3D1223] hover:bg-[#571B33] text-white text-[11px] font-semibold uppercase flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Receipt className="w-3 h-3 text-[#F3DA8D]" />
                      <span>{method}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
