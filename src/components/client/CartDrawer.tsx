import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  Bike,
  UtensilsCrossed,
  Copy,
  Check,
  MessageCircle,
  Receipt,
  AlertCircle,
  CheckCircle2,
  QrCode,
} from 'lucide-react';
import { CartItem, OrderChannel, PaymentMethod, StoreConfig } from '../../types';
import { storageService } from '../../services/storage';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  channel: OrderChannel;
  tableNumber?: number;
  store: StoreConfig;
  items: CartItem[];
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onOrderSuccess: (code: string, whatsappUrl: string) => void;
}

export const CartDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  channel,
  tableNumber,
  store,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onOrderSuccess,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryReference, setDeliveryReference] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('Lo antes posible (~30-45 min)');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('yape');
  const [copiedYape, setCopiedYape] = useState(false);
  const [formError, setFormError] = useState('');
  const [billRequested, setBillRequested] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDelivery = channel === 'delivery';
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const isFreeDelivery = isDelivery && subtotal >= store.minFreeDelivery;
  const deliveryFee = isDelivery ? (isFreeDelivery ? 0 : store.deliveryFee) : 0;
  const cardSurcharge =
    isDelivery && paymentMethod === 'tarjeta'
      ? Number(((subtotal + deliveryFee) * (store.cardSurchargePercent / 100)).toFixed(2))
      : 0;
  const total = subtotal + deliveryFee + cardSurcharge;
  const freeDeliveryDifference = Math.max(0, store.minFreeDelivery - subtotal);

  const handleCopyYape = () => {
    navigator.clipboard.writeText(store.yapeNumber.replace(/\s+/g, ''));
    setCopiedYape(true);
    setTimeout(() => setCopiedYape(false), 2000);
  };

  const buildWhatsAppUrl = (orderCode?: string) => {
    let msg = `*¡HOLA AMASANDO BAKEHOUSE!* 🥐🍰\n`;
    if (orderCode) {
      msg += `*Pedido N°:* ${orderCode}\n`;
    }
    msg += isDelivery
      ? `Quisiera confirmar mi pedido por *Delivery*:\n\n`
      : `Mi pedido desde la *Carta del Local*${tableNumber ? ` (Mesa ${tableNumber})` : ''}:\n\n`;

    items.forEach((item, idx) => {
      msg += `*${idx + 1}. ${item.quantity}x ${item.name}* — S/ ${item.subtotal.toFixed(2)}\n`;
      if (item.selectedOption) msg += `   ▫ _Opción:_ ${item.selectedOption}\n`;
      if (item.dedication) msg += `   ▫ _Dedicatoria:_ "${item.dedication}"\n`;
    });

    msg += `\n*Subtotal:* S/ ${subtotal.toFixed(2)}\n`;
    if (isDelivery) {
      msg += `*Envío:* ${deliveryFee === 0 ? '¡GRATIS!' : `S/ ${deliveryFee.toFixed(2)}`}\n`;
      if (cardSurcharge > 0) {
        msg += `*Recargo tarjeta (${store.cardSurchargePercent}%):* S/ ${cardSurcharge.toFixed(2)}\n`;
      }
      msg += `*TOTAL A PAGAR:* S/ ${total.toFixed(2)}\n\n`;
      msg += `📍 *DATOS DE ENTREGA:*\n`;
      msg += `• Nombre: ${customerName || 'Cliente'}\n`;
      msg += `• Teléfono: ${customerPhone || '-'}\n`;
      msg += `• Dirección: ${deliveryAddress || '-'}\n`;
      if (deliveryReference) msg += `• Referencia: ${deliveryReference}\n`;
      msg += `• Horario: ${deliveryTime}\n`;
      msg += `• Pago: ${paymentMethod.toUpperCase()}\n`;
    } else {
      msg += `*TOTAL:* S/ ${total.toFixed(2)}\n`;
    }

    return `https://wa.me/${store.whatsappRaw}?text=${encodeURIComponent(msg)}`;
  };

  const handleConfirmOrder = () => {
    setFormError('');

    if (items.length === 0) {
      setFormError('Tu pedido está vacío.');
      return;
    }

    if (isDelivery) {
      if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
        setFormError('Por favor completa tu nombre, teléfono y dirección de entrega.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const newOrder = storageService.createOrder({
        channel,
        tableNumber: channel === 'mesa' ? tableNumber : undefined,
        customerName: isDelivery ? customerName.trim() : undefined,
        customerPhone: isDelivery ? customerPhone.trim() : undefined,
        deliveryAddress: isDelivery ? deliveryAddress.trim() : undefined,
        deliveryReference: isDelivery ? deliveryReference.trim() : undefined,
        deliveryTime: isDelivery ? deliveryTime : undefined,
        items,
        subtotal,
        deliveryFee,
        total,
        paymentMethod,
        paymentStatus: 'pendiente',
      });

      const waUrl = buildWhatsAppUrl(newOrder.code);

      // Direct redirect to WhatsApp inside user click gesture
      const link = document.createElement('a');
      link.href = waUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      onClearCart();
      onOrderSuccess(newOrder.code, waUrl);
    } catch {
      setFormError('Ocurrió un error al procesar tu pedido. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestBill = () => {
    if (channel === 'mesa' && tableNumber) {
      storageService.requestBill(tableNumber);
      setBillRequested(true);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-[#2A0B17]/65 backdrop-blur-xs"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-[#FDF6F9] border-b border-[#EDD5DF] shrink-0 pt-safe">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#3D1223] flex items-center justify-center text-white">
                  {isDelivery ? (
                    <Bike className="w-5 h-5 text-[#F9DFEA]" />
                  ) : channel === 'carta' ? (
                    <QrCode className="w-5 h-5 text-[#F3DA8D]" />
                  ) : (
                    <UtensilsCrossed className="w-5 h-5 text-[#F3DA8D]" />
                  )}
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-[#3D1223]">
                    {isDelivery
                      ? 'Tu Pedido a Delivery'
                      : channel === 'carta'
                      ? 'Mi Selección en el Local'
                      : `Comanda Mesa ${tableNumber}`}
                  </h3>
                  <p className="text-xs text-[#7A5362]">{store.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="w-10 h-10 rounded-full text-[#7A5362] hover:bg-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="py-16 text-center text-[#7A5362] space-y-2.5">
                  <p className="font-serif font-bold text-xl text-[#3D1223]">Tu canasta está vacía</p>
                  <p className="text-sm max-w-xs mx-auto leading-relaxed">
                    Explora nuestra vitrina artesanal y agrega tus tortas, galletas Dubai o bebidas favoritas.
                  </p>
                </div>
              ) : (
                <>
                  {isDelivery && (
                    <div className="p-4 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2] text-sm">
                      {isFreeDelivery ? (
                        <div className="flex items-center gap-2 text-[#3F7356] font-semibold">
                          <CheckCircle2 className="w-5 h-5 shrink-0" />
                          <span>¡Genial! Tienes ENVÍO GRATIS en este pedido</span>
                        </div>
                      ) : (
                        <div>
                          <div className="flex justify-between text-[#7A5362] mb-2">
                            <span>Envío gratis desde S/ {store.minFreeDelivery.toFixed(0)}</span>
                            <span className="font-bold text-[#983255] tabular-nums">
                              Faltan S/ {freeDeliveryDifference.toFixed(2)}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-[#F2DCE6] rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.min(100, (subtotal / store.minFreeDelivery) * 100)}%`,
                              }}
                              className="h-full bg-[#983255] rounded-full"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-3">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-[#FDF6F9] border border-[#EDD5DF]"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 bg-[#F9DFEA]"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-serif font-bold text-base text-[#3D1223] line-clamp-1">
                            {item.name}
                          </h4>
                          {item.selectedOption && (
                            <div className="text-xs text-[#7A5362] mt-0.5">
                              Opción: {item.selectedOption}
                            </div>
                          )}
                          {item.dedication && (
                            <div className="text-xs text-[#983255] italic mt-0.5">
                              "{item.dedication}"
                            </div>
                          )}

                          <div className="flex items-center justify-between mt-2.5">
                            <div className="flex items-center gap-2 bg-white rounded-xl border border-[#E5C1D2] p-0.5">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                                className="w-8 h-8 flex items-center justify-center text-[#3D1223] hover:bg-[#F9DFEA] rounded-lg cursor-pointer"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-6 text-center text-sm font-bold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                                className="w-8 h-8 flex items-center justify-center text-[#3D1223] hover:bg-[#F9DFEA] rounded-lg cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-serif font-bold text-base text-[#3D1223] tabular-nums">
                                S/ {item.subtotal.toFixed(2)}
                              </span>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.id)}
                                className="text-[#9E7A88] hover:text-[#983255] p-1.5 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Checkout Form (16px inputs prevent iOS auto-zoom) */}
                  {isDelivery && (
                    <div className="pt-4 border-t border-[#EDD5DF] space-y-3.5">
                      <h4 className="font-serif font-bold text-sm text-[#3D1223] uppercase tracking-wider">
                        Datos de Entrega
                      </h4>

                      <div className="space-y-2.5">
                        <input
                          type="text"
                          placeholder="Tu Nombre completo *"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2] text-base text-[#3D1223] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
                        />
                        <input
                          type="tel"
                          placeholder="Teléfono o WhatsApp *"
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2] text-base text-[#3D1223] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
                        />
                        <input
                          type="text"
                          placeholder="Dirección exacta (Calle, Nro, Dpto) *"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2] text-base text-[#3D1223] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
                        />
                        <input
                          type="text"
                          placeholder="Referencia (ej. Frente al parque / Puerta blanca)"
                          value={deliveryReference}
                          onChange={(e) => setDeliveryReference(e.target.value)}
                          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2] text-base text-[#3D1223] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
                        />
                        <input
                          type="text"
                          placeholder="Horario aproximado de entrega"
                          value={deliveryTime}
                          onChange={(e) => setDeliveryTime(e.target.value)}
                          className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2] text-base text-[#3D1223] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
                        />
                      </div>

                      <div className="space-y-2 pt-2">
                        <label className="text-sm font-bold text-[#3D1223] block">
                          Método de Pago
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(['yape', 'plin', 'efectivo', 'tarjeta'] as PaymentMethod[]).map((method) => (
                            <button
                              key={method}
                              type="button"
                              onClick={() => setPaymentMethod(method)}
                              className={`min-h-[44px] py-2.5 text-sm font-semibold rounded-xl uppercase transition-colors border cursor-pointer ${
                                paymentMethod === method
                                  ? 'bg-[#3D1223] text-white border-[#3D1223]'
                                  : 'bg-[#FDF6F9] text-[#3D1223] border-[#E5C1D2] hover:bg-[#F9DFEA]'
                              }`}
                            >
                              {method}
                            </button>
                          ))}
                        </div>
                        {paymentMethod === 'tarjeta' && (
                          <p className="text-xs text-[#8A7029] pt-1">
                            * Los pagos con tarjeta tienen un recargo del {store.cardSurchargePercent}% por costos de procesamiento.
                          </p>
                        )}
                      </div>

                      {paymentMethod === 'yape' && (
                        <div className="p-4 rounded-2xl bg-[#742384]/10 border border-[#742384]/30 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[#742384]">Yape Oficial</span>
                            <button
                              type="button"
                              onClick={handleCopyYape}
                              className="flex items-center gap-1.5 text-xs font-bold text-[#742384] hover:underline cursor-pointer"
                            >
                              {copiedYape ? (
                                <>
                                  <Check className="w-4 h-4" /> <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-4 h-4" /> <span>Copiar número</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="font-mono text-lg font-bold text-[#3D1223] tracking-wider">
                            {store.yapeNumber}
                          </div>
                          <div className="text-xs text-[#7A5362]">Titular: {store.yapeHolder}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* In-Store Carta / Mesa info */}
                  {!isDelivery && (
                    <div className="pt-4 border-t border-[#EDD5DF]">
                      <div className="p-4 rounded-2xl bg-[#FBF4E4] border border-[#DFC47B] flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-[#3D1223]">
                            {channel === 'mesa' ? `Atención en Mesa ${tableNumber}` : 'Carta Digital en el Local'}
                          </div>
                          <div className="text-xs text-[#7A5362] mt-0.5">
                            {channel === 'mesa' && store.tableMode === 'kitchen_order'
                              ? 'Confirma tu pedido o avisa al mozo para pedir la cuenta.'
                              : 'Confirma por WhatsApp o muestra tu selección al mozo.'}
                          </div>
                        </div>
                        {channel === 'mesa' && store.tableMode === 'kitchen_order' && (
                          <button
                            type="button"
                            onClick={handleRequestBill}
                            disabled={billRequested}
                            className={`flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors shrink-0 cursor-pointer ${
                              billRequested
                                ? 'bg-[#B59C52] text-white cursor-default'
                                : 'bg-[#3D1223] text-white hover:bg-[#571B33]'
                            }`}
                          >
                            <Receipt className="w-4 h-4" />
                            <span>{billRequested ? 'Mozo avisado' : 'Pedir Cuenta'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              {formError && (
                <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#F9DFEA] text-[#983255] text-sm border border-[#E5C1D2] font-semibold">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
            </div>

            {/* Bottom Summary & Single Confirm CTA */}
            {items.length > 0 && (
              <div className="p-5 bg-[#FDF6F9] border-t border-[#EDD5DF] shrink-0 space-y-3.5 pb-safe">
                <div className="space-y-1.5 text-sm text-[#7A5362]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#3D1223]">
                      S/ {subtotal.toFixed(2)}
                    </span>
                  </div>
                  {isDelivery && (
                    <div className="flex justify-between">
                      <span>Delivery</span>
                      <span className="font-mono tabular-nums text-[#3D1223]">
                        {deliveryFee === 0 ? 'Gratis' : `S/ ${deliveryFee.toFixed(2)}`}
                      </span>
                    </div>
                  )}
                  {cardSurcharge > 0 && (
                    <div className="flex justify-between">
                      <span>Recargo tarjeta ({store.cardSurchargePercent}%)</span>
                      <span className="font-mono tabular-nums text-[#3D1223]">
                        S/ {cardSurcharge.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-base sm:text-lg text-[#3D1223] pt-2 border-t border-[#EDD5DF]">
                    <span>Total</span>
                    <span className="font-serif font-bold text-xl text-[#983255] tabular-nums">
                      S/ {total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleConfirmOrder}
                    className="w-full min-h-[54px] py-3.5 px-5 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] disabled:bg-gray-400 text-white font-bold text-base transition-colors shadow-lg flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Confirmar Pedido por WhatsApp</span>
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
