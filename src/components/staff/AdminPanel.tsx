import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  Package,
  Store,
  QrCode,
  Plus,
  Minus,
  Save,
  Download,
  Copy,
  Check,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { GlobalSettings, Product, StoreConfig } from '../../types';
import { storageService } from '../../services/storage';

interface Props {
  store: StoreConfig;
  products: Product[];
  stock: Record<string, number>;
  settings: GlobalSettings;
  onRefresh: () => void;
}

type AdminSubTab = 'stock' | 'qr' | 'store';
type QRMode = 'carta' | 'mesa' | 'delivery';

export const AdminPanel: React.FC<Props> = ({
  store,
  products,
  stock,
  settings,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<AdminSubTab>('stock');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');

  // Store settings form
  const [storeForm, setStoreForm] = useState<StoreConfig>(store);
  const [adminPinDraft, setAdminPinDraft] = useState(settings.adminPin);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // QR Generator state (Default: QR Carta del Local!)
  const [qrMode, setQrMode] = useState<QRMode>('carta');
  const [qrTable, setQrTable] = useState<number>(1);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setStoreForm(store);
  }, [store]);

  const buildTargetUrl = () => {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://amasando.pe';
    if (qrMode === 'carta') return `${base}/?mode=carta`;
    if (qrMode === 'mesa') return `${base}/?mesa=${qrTable}`;
    return `${base}/?mode=delivery`;
  };

  const targetUrl = buildTargetUrl();

  useEffect(() => {
    QRCode.toDataURL(targetUrl, {
      width: 360,
      margin: 2,
      color: {
        dark: '#3D1223',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [targetUrl]);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSavePrice = (productId: string) => {
    const num = parseFloat(priceDraft);
    if (!isNaN(num) && num > 0) {
      storageService.updateProductPrice(productId, num);
      onRefresh();
    }
    setEditingPriceId(null);
  };

  const handleSaveStore = () => {
    storageService.updateStore(storeForm);
    if (/^\d{4}$/.test(adminPinDraft)) {
      storageService.updateSettings({ adminPin: adminPinDraft });
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
    onRefresh();
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(targetUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-xl text-[#3D1223]">
            Administración, Stock & Códigos QR
          </h2>
          <p className="text-xs text-[#7A5362]">
            Control en vivo de vitrina, precios, configuración del local y QR de Carta Digital
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-[#EDD5DF]">
          <button
            type="button"
            onClick={() => setSubTab('stock')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'stock'
                ? 'bg-[#983255] text-white'
                : 'text-[#7A5362] hover:bg-[#FDF6F9]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Stock & Precios</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('qr')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'qr'
                ? 'bg-[#983255] text-white'
                : 'text-[#7A5362] hover:bg-[#FDF6F9]'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR Carta & Mesas</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('store')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              subTab === 'store'
                ? 'bg-[#983255] text-white'
                : 'text-[#7A5362] hover:bg-[#FDF6F9]'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Configuración Local</span>
          </button>
        </div>
      </div>

      {/* SUBTAB 1: STOCK & PRICES */}
      {subTab === 'stock' && (
        <div className="space-y-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filtrar producto por nombre o categoría..."
            className="w-full max-w-md px-4 py-2.5 rounded-2xl bg-white border border-[#EDD5DF] text-xs text-[#3D1223] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredProducts.map((prod) => {
              const qty = stock[prod.id] ?? 0;
              const isLow = qty <= 2;
              return (
                <div
                  key={prod.id}
                  className={`p-3.5 rounded-2xl bg-white border flex items-center gap-3 ${
                    isLow ? 'border-[#983255]/60 bg-[#FDF6F9]' : 'border-[#EDD5DF]'
                  }`}
                >
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#F9DFEA]"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-bold text-xs sm:text-sm text-[#3D1223] truncate">
                      {prod.name}
                    </h4>

                    {editingPriceId === prod.id ? (
                      <div className="flex items-center gap-1.5 mt-1">
                        <input
                          type="number"
                          step="0.5"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          className="w-20 px-2 py-1 rounded-lg border border-[#983255] text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => handleSavePrice(prod.id)}
                          className="px-2 py-1 rounded-lg bg-[#3F7356] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          OK
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(prod.id);
                          setPriceDraft(prod.price.toFixed(2));
                        }}
                        className="text-xs font-mono font-bold text-[#983255] hover:underline mt-0.5 cursor-pointer"
                        title="Clic para editar precio"
                      >
                        S/ {prod.price.toFixed(2)}
                      </button>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      <span
                        className={`text-[11px] font-semibold ${
                          qty === 0
                            ? 'text-[#983255]'
                            : isLow
                            ? 'text-[#8A7029]'
                            : 'text-[#3F7356]'
                        }`}
                      >
                        {qty === 0 ? 'Agotado' : `Stock: ${qty}`}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => storageService.adjustStock(prod.id, -1)}
                          className="w-7 h-7 rounded-lg bg-[#FDF6F9] hover:bg-[#F9DFEA] border border-[#E5C1D2] flex items-center justify-center text-[#3D1223] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => storageService.adjustStock(prod.id, 1)}
                          className="w-7 h-7 rounded-lg bg-[#983255] hover:bg-[#7D2644] text-white flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => storageService.adjustStock(prod.id, 5)}
                          className="px-2 h-7 rounded-lg bg-[#3D1223] hover:bg-[#571B33] text-white text-[10px] font-bold cursor-pointer"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUBTAB 2: QR GENERATOR */}
      {subTab === 'qr' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="p-6 rounded-3xl bg-white border border-[#EDD5DF] space-y-5">
            <div>
              <h3 className="font-serif font-bold text-lg text-[#3D1223]">
                Generador de Códigos QR del Local
              </h3>
              <p className="text-xs text-[#7A5362] mt-1">
                Imprime el QR de la <strong>Carta Digital en el Local</strong> para mesas o vitrina,
                o genera enlaces directos por mesa y delivery.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#3D1223] block">Tipo de Código QR</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setQrMode('carta')}
                  className={`p-3 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                    qrMode === 'carta'
                      ? 'bg-[#983255] text-white border-[#983255] shadow-sm'
                      : 'bg-[#FDF6F9] text-[#3D1223] border-[#E5C1D2] hover:bg-[#F9DFEA]'
                  }`}
                >
                  QR Carta Local
                </button>
                <button
                  type="button"
                  onClick={() => setQrMode('mesa')}
                  className={`p-3 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                    qrMode === 'mesa'
                      ? 'bg-[#983255] text-white border-[#983255] shadow-sm'
                      : 'bg-[#FDF6F9] text-[#3D1223] border-[#E5C1D2] hover:bg-[#F9DFEA]'
                  }`}
                >
                  QR por Mesa
                </button>
                <button
                  type="button"
                  onClick={() => setQrMode('delivery')}
                  className={`p-3 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${
                    qrMode === 'delivery'
                      ? 'bg-[#983255] text-white border-[#983255] shadow-sm'
                      : 'bg-[#FDF6F9] text-[#3D1223] border-[#E5C1D2] hover:bg-[#F9DFEA]'
                  }`}
                >
                  QR Delivery
                </button>
              </div>
            </div>

            {qrMode === 'mesa' && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#3D1223] block">
                  Selecciona el Número de Mesa (1–12)
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQrTable(n)}
                      className={`py-2 rounded-xl text-xs font-bold tabular-nums border cursor-pointer ${
                        qrTable === n
                          ? 'bg-[#3D1223] text-[#F3DA8D] border-[#3D1223]'
                          : 'bg-[#FDF6F9] text-[#3D1223] border-[#E5C1D2] hover:bg-[#F9DFEA]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-[#FDF6F9] border border-[#EDD5DF] space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#9E7A88] block">
                Enlace directo generado
              </span>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-xs font-mono text-[#3D1223] truncate bg-white px-3 py-2 rounded-xl border border-[#E5C1D2]">
                  {targetUrl}
                </code>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="px-3 py-2 rounded-xl bg-[#3D1223] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Printable QR Card Preview */}
          <div className="p-6 rounded-3xl bg-[#F9DFEA] border border-[#E5C1D2] flex flex-col items-center text-center space-y-4 shadow-md">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B59C52] block">
                {store.name}
              </span>
              <h4 className="font-serif font-bold text-2xl text-[#3D1223] mt-0.5">
                {qrMode === 'carta'
                  ? 'Carta Digital en el Local'
                  : qrMode === 'mesa'
                  ? `Mesa ${qrTable}`
                  : 'Pide Delivery a Casa'}
              </h4>
              <p className="text-xs text-[#7A5362] mt-1">
                Escanea con la cámara de tu celular para ver el catálogo completo
              </p>
            </div>

            {qrDataUrl && (
              <div className="p-4 bg-white rounded-3xl shadow-md border border-[#EDD5DF]">
                <img src={qrDataUrl} alt="Código QR Amasando" className="w-56 h-56" />
              </div>
            )}

            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`amasando-qr-${qrMode}${qrMode === 'mesa' ? `-mesa-${qrTable}` : ''}.png`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#983255] hover:bg-[#7D2644] text-white text-xs font-semibold shadow-md transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Descargar QR en PNG para Imprimir</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: STORE SETTINGS */}
      {subTab === 'store' && (
        <div className="p-6 rounded-3xl bg-white border border-[#EDD5DF] space-y-5 max-w-2xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">Nombre del Local</label>
              <input
                type="text"
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">Horario de Atención</label>
              <input
                type="text"
                value={storeForm.schedule}
                onChange={(e) => setStoreForm({ ...storeForm, schedule: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">WhatsApp (formato 51...)</label>
              <input
                type="text"
                value={storeForm.whatsappRaw}
                onChange={(e) => setStoreForm({ ...storeForm, whatsappRaw: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">Número Yape</label>
              <input
                type="text"
                value={storeForm.yapeNumber}
                onChange={(e) => setStoreForm({ ...storeForm, yapeNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">Costo Delivery (S/)</label>
              <input
                type="number"
                value={storeForm.deliveryFee}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, deliveryFee: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">
                Mínimo Envío Gratis (S/)
              </label>
              <input
                type="number"
                value={storeForm.minFreeDelivery}
                onChange={(e) =>
                  setStoreForm({ ...storeForm, minFreeDelivery: Number(e.target.value) || 0 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">PIN Admin (4 dígitos)</label>
              <input
                type="text"
                maxLength={4}
                value={adminPinDraft}
                onChange={(e) => setAdminPinDraft(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#3D1223]">PIN Cocina / Mozo</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={storeForm.kitchenPin}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, kitchenPin: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="Cocina"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs font-mono"
                />
                <input
                  type="text"
                  maxLength={4}
                  value={storeForm.waiterPin}
                  onChange={(e) =>
                    setStoreForm({ ...storeForm, waiterPin: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="Mozo"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FDF6F9] border border-[#E5C1D2] text-xs font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F4E3EC]">
            <button
              type="button"
              onClick={handleSaveStore}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#983255] hover:bg-[#7D2644] text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Cambios</span>
            </button>

            {savedToast && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3F7356]">
                <CheckCircle2 className="w-4 h-4" /> Cambios guardados
              </span>
            )}
          </div>

          {/* Demo Reset */}
          <div className="pt-4 border-t border-[#F4E3EC] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#7A5362]">
              Restaurar stock, pedidos y mesas a los datos iniciales de demostración.
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    storageService.resetAll();
                    setConfirmReset(false);
                    onRefresh();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#983255] text-white text-xs font-semibold cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Sí, reiniciar todo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-2 rounded-xl bg-[#FDF6F9] text-xs font-semibold text-[#7A5362] cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF6F9] hover:bg-[#F9DFEA] border border-[#E5C1D2] text-xs font-semibold text-[#983255] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reiniciar Datos Demo</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
