import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Minus, Plus, MessageSquare, Check, Clock } from 'lucide-react';
import { Product } from '../../types';

interface Props {
  product: Product | null;
  stock: number;
  onClose: () => void;
  onAddToCart: (item: {
    product: Product;
    quantity: number;
    selectedOption?: string;
    dedication?: string;
  }) => void;
}

export const ProductModal: React.FC<Props> = ({
  product,
  stock,
  onClose,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [dedication, setDedication] = useState('');

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setSelectedOption(product.options?.[0]?.defaultValue || '');
      setDedication('');
    }
  }, [product]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#2A0B17]/75 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-white rounded-t-[2rem] sm:rounded-[2rem] shadow-2xl border border-[#EDD5DF] overflow-hidden max-h-[92dvh] flex flex-col"
          >
            {/* Native mobile grab handle */}
            <div className="sm:hidden absolute top-2.5 left-1/2 -translate-x-1/2 z-30 w-12 h-1.5 rounded-full bg-white/80 shadow-xs" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#3D1223] shadow-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="overflow-y-auto flex-1">
              <div className="relative aspect-[16/11] w-full bg-[#F9DFEA]">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#2A0B17]/80 to-transparent" />
                {product.highlightTag && (
                  <span className="absolute bottom-3.5 left-5 text-sm font-semibold text-[#F3DA8D] tracking-wide">
                    {product.highlightTag}
                  </span>
                )}
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif font-bold text-2xl text-[#3D1223] leading-snug">
                      {product.name}
                    </h2>
                    <div className="text-right shrink-0">
                      <span className="text-sm text-[#7A5362] mr-0.5">S/</span>
                      <span className="font-serif font-bold text-2xl text-[#983255] tabular-nums">
                        {product.price.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#7A5362] mt-2 leading-relaxed">
                    {product.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#7A5362]">
                    {stock <= 0 ? (
                      <span className="font-semibold text-[#983255]">Agotado por hoy</span>
                    ) : stock <= 3 ? (
                      <span className="font-semibold text-[#8A7029]">
                        ¡Últimas {stock} unidades disponibles!
                      </span>
                    ) : (
                      <span className="text-[#3F7356] font-semibold">
                        Disponible ahora · {stock} en vitrina
                      </span>
                    )}
                    {product.prepTime && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#983255]" />
                          Preparación {product.prepTime}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {product.options?.map((opt, idx) => (
                  <div key={idx} className="space-y-2.5 pt-4 border-t border-[#F4E3EC]">
                    <label className="text-sm font-bold text-[#3D1223] uppercase tracking-wider block">
                      {opt.name}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {opt.choices.map((choice) => (
                        <button
                          key={choice}
                          type="button"
                          onClick={() => setSelectedOption(choice)}
                          className={`flex items-center justify-between min-h-[48px] px-4 py-3 rounded-2xl text-sm font-medium transition-all text-left border cursor-pointer ${
                            selectedOption === choice
                              ? 'bg-[#F9DFEA] border-[#983255] text-[#983255] font-bold'
                              : 'bg-[#FDF6F9] border-[#E5C1D2] text-[#3D1223] hover:bg-[#F9DFEA]/60'
                          }`}
                        >
                          <span>{choice}</span>
                          {selectedOption === choice && <Check className="w-5 h-5 text-[#983255]" />}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="space-y-2 pt-4 border-t border-[#F4E3EC]">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-[#3D1223] flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-[#983255]" />
                      <span>Dedicatoria o Nota Especial</span>
                    </label>
                    <span className="text-xs text-[#9E7A88]">Opcional</span>
                  </div>
                  <input
                    type="text"
                    value={dedication}
                    onChange={(e) => setDedication(e.target.value)}
                    maxLength={80}
                    placeholder="Ej. Feliz Cumpleaños Sofía / Con velita / Sin cebolla"
                    className="w-full min-h-[48px] px-4 py-3 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2] text-base text-[#3D1223] placeholder:text-[#9E7A88] focus:outline-none focus:ring-2 focus:ring-[#983255]/25 focus:border-[#983255]"
                  />
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-[#F4E3EC]">
                  <span className="text-base font-bold text-[#3D1223]">Cantidad</span>
                  <div className="flex items-center gap-3 p-1.5 rounded-2xl bg-[#FDF6F9] border border-[#E5C1D2]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || stock <= 0}
                      className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-[#3D1223] disabled:opacity-40 hover:bg-[#F9DFEA] transition-colors cursor-pointer"
                    >
                      <Minus className="w-5 h-5" />
                    </button>
                    <span className="w-8 text-center font-bold text-lg text-[#3D1223] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                      disabled={quantity >= Math.max(1, stock) || stock <= 0}
                      className="w-11 h-11 rounded-xl bg-white flex items-center justify-center text-[#3D1223] disabled:opacity-40 hover:bg-[#F9DFEA] transition-colors cursor-pointer"
                    >
                      <Plus className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#FDF6F9] border-t border-[#EDD5DF] shrink-0 pb-safe">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                disabled={stock <= 0}
                onClick={() => {
                  onAddToCart({
                    product,
                    quantity,
                    selectedOption: selectedOption || undefined,
                    dedication: dedication.trim() || undefined,
                  });
                  onClose();
                }}
                className="w-full min-h-[54px] py-3.5 px-5 rounded-2xl bg-[#983255] hover:bg-[#7D2644] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-base transition-colors shadow-lg flex items-center justify-between cursor-pointer"
              >
                <span>{stock <= 0 ? 'Producto Agotado' : 'Agregar a Mi Pedido'}</span>
                <span className="font-mono tabular-nums text-lg font-bold">
                  S/ {(product.price * quantity).toFixed(2)}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
