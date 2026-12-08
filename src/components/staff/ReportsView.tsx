import React from 'react';
import { Download, TrendingUp, ShoppingBag, Receipt, AlertTriangle, Utensils } from 'lucide-react';
import { Order, Product, ProductCategory, StoreConfig, TableSession } from '../../types';

interface Props {
  store: StoreConfig;
  orders: Order[];
  tables: TableSession[];
  products: Product[];
  stock: Record<string, number>;
  onNavigateToStock: () => void;
}

const CATEGORY_LABELS: Record<Exclude<ProductCategory, 'todos'>, string> = {
  pasteleria: 'Pastelería & Tortas',
  galletas: 'Galletas Dubai',
  bolleria: 'Empanadas & Bollería',
  sandwiches: 'Sándwiches & Tostones',
  wraps_lasagnas: 'Wraps & Lasagna',
  bebidas: 'Bebidas & Café',
};

export const ReportsView: React.FC<Props> = ({
  store,
  orders,
  tables,
  products,
  stock,
  onNavigateToStock,
}) => {
  const validOrders = orders.filter((o) => o.status !== 'cancelado');
  const totalSales = validOrders.reduce((sum, o) => sum + o.total, 0);
  const avgTicket = validOrders.length > 0 ? totalSales / validOrders.length : 0;
  const activeTablesCount = tables.filter((t) => t.status !== 'libre').length;

  // Sales by Category
  const categoryTotals: Record<string, number> = {
    pasteleria: 0,
    galletas: 0,
    bolleria: 0,
    sandwiches: 0,
    wraps_lasagnas: 0,
    bebidas: 0,
  };

  // Top products
  const productCounts: Record<string, { name: string; qty: number; revenue: number }> = {};

  validOrders.forEach((order) => {
    order.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (prod && prod.category !== 'todos') {
        categoryTotals[prod.category] = (categoryTotals[prod.category] || 0) + item.subtotal;
      }
      if (!productCounts[item.productId]) {
        productCounts[item.productId] = { name: item.name, qty: 0, revenue: 0 };
      }
      productCounts[item.productId].qty += item.quantity;
      productCounts[item.productId].revenue += item.subtotal;
    });
  });

  const maxCatValue = Math.max(1, ...Object.values(categoryTotals));
  const topProducts = Object.values(productCounts)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const lowStockProducts = products.filter((p) => (stock[p.id] ?? 0) <= 3);

  const handleExportCSV = () => {
    const headers = ['Codigo', 'Canal', 'Mesa', 'Cliente', 'Estado', 'Pago', 'Total', 'Fecha'];
    const rows = validOrders.map((o) => [
      o.code,
      o.channel,
      o.tableNumber || '-',
      `"${(o.customerName || 'Salón').replace(/"/g, '""')}"`,
      o.status,
      o.paymentMethod,
      o.total.toFixed(2),
      o.createdAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-ventas-amasando-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-[#3D1223]">
            Reportes de Ventas & Inventario
          </h2>
          <p className="text-xs text-[#7A5362]">{store.name} · Resumen operativo del día</p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3D1223] hover:bg-[#571B33] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#F3DA8D]" />
          <span>Exportar CSV</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-[#EDD5DF]">
          <div className="flex items-center justify-between text-xs text-[#7A5362]">
            <span>Ventas del Día</span>
            <TrendingUp className="w-4 h-4 text-[#983255]" />
          </div>
          <div className="font-serif font-bold text-2xl text-[#3D1223] mt-2 tabular-nums">
            S/ {totalSales.toFixed(2)}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EDD5DF]">
          <div className="flex items-center justify-between text-xs text-[#7A5362]">
            <span>Pedidos Totales</span>
            <ShoppingBag className="w-4 h-4 text-[#B59C52]" />
          </div>
          <div className="font-serif font-bold text-2xl text-[#3D1223] mt-2 tabular-nums">
            {validOrders.length}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EDD5DF]">
          <div className="flex items-center justify-between text-xs text-[#7A5362]">
            <span>Ticket Promedio</span>
            <Receipt className="w-4 h-4 text-[#3F7356]" />
          </div>
          <div className="font-serif font-bold text-2xl text-[#3D1223] mt-2 tabular-nums">
            S/ {avgTicket.toFixed(2)}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EDD5DF]">
          <div className="flex items-center justify-between text-xs text-[#7A5362]">
            <span>Mesas Activas</span>
            <Utensils className="w-4 h-4 text-[#983255]" />
          </div>
          <div className="font-serif font-bold text-2xl text-[#3D1223] mt-2 tabular-nums">
            {activeTablesCount} / {tables.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Category Sales Chart */}
        <div className="p-5 rounded-3xl bg-white border border-[#EDD5DF] space-y-4">
          <h3 className="font-serif font-bold text-base text-[#3D1223]">Ventas por Categoría</h3>
          <div className="space-y-3">
            {(Object.keys(CATEGORY_LABELS) as Exclude<ProductCategory, 'todos'>[]).map((cat) => {
              const amount = categoryTotals[cat] || 0;
              const pct = Math.round((amount / maxCatValue) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#3D1223]">{CATEGORY_LABELS[cat]}</span>
                    <span className="font-mono font-bold text-[#983255] tabular-nums">
                      S/ {amount.toFixed(2)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#FDF6F9] overflow-hidden border border-[#F4E3EC]">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full bg-[#983255] rounded-full transition-all duration-500"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top 5 Products & Low Stock */}
        <div className="space-y-5">
          <div className="p-5 rounded-3xl bg-white border border-[#EDD5DF] space-y-3">
            <h3 className="font-serif font-bold text-base text-[#3D1223]">Top 5 Más Vendidos</h3>
            {topProducts.length === 0 ? (
              <p className="text-xs text-[#9E7A88]">Aún no hay ventas registradas.</p>
            ) : (
              <div className="space-y-2.5">
                {topProducts.map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs py-1.5 border-b border-[#F4E3EC] last:border-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#F9DFEA] text-[#983255] font-bold flex items-center justify-center text-[11px] tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-[#3D1223]">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[#7A5362] tabular-nums">{item.qty} uds</span>
                      <span className="font-mono font-bold text-[#983255] tabular-nums">
                        S/ {item.revenue.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-5 rounded-3xl bg-[#FDF6F9] border border-[#E5C1D2] space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-bold text-base text-[#983255] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span>Stock Crítico ({lowStockProducts.length})</span>
              </h3>
              <button
                type="button"
                onClick={onNavigateToStock}
                className="text-xs font-semibold text-[#983255] hover:underline cursor-pointer"
              >
                Reponer Stock →
              </button>
            </div>

            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-[#3F7356] font-medium">
                Toda la vitrina cuenta con stock saludable.
              </p>
            ) : (
              <div className="space-y-1.5">
                {lowStockProducts.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-xs">
                    <span className="text-[#3D1223] font-medium">{p.name}</span>
                    <span className="font-mono font-bold text-[#983255] tabular-nums">
                      {stock[p.id] ?? 0} uds
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="p-5 rounded-3xl bg-white border border-[#EDD5DF] space-y-3 overflow-x-auto">
        <h3 className="font-serif font-bold text-base text-[#3D1223]">Pedidos del Día</h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#EDD5DF] text-[#7A5362]">
              <th className="py-2 pr-3 font-semibold">Código</th>
              <th className="py-2 px-3 font-semibold">Canal</th>
              <th className="py-2 px-3 font-semibold">Cliente / Mesa</th>
              <th className="py-2 px-3 font-semibold">Pago</th>
              <th className="py-2 px-3 font-semibold">Estado</th>
              <th className="py-2 pl-3 font-semibold text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4E3EC]">
            {validOrders.slice(0, 15).map((order) => (
              <tr key={order.id} className="hover:bg-[#FDF6F9]/60">
                <td className="py-2.5 pr-3 font-mono font-bold text-[#3D1223]">{order.code}</td>
                <td className="py-2.5 px-3 capitalize text-[#7A5362]">{order.channel}</td>
                <td className="py-2.5 px-3 text-[#3D1223] font-medium">
                  {order.channel === 'delivery'
                    ? order.customerName || 'Delivery'
                    : `Mesa ${order.tableNumber || '-'}`}
                </td>
                <td className="py-2.5 px-3 uppercase text-[#7A5362]">{order.paymentMethod}</td>
                <td className="py-2.5 px-3 capitalize font-semibold text-[#983255]">
                  {order.status}
                </td>
                <td className="py-2.5 pl-3 text-right font-mono font-bold text-[#3D1223] tabular-nums">
                  S/ {order.total.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
