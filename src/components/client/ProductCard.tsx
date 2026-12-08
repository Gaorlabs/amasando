import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, Heart, Clock } from 'lucide-react';
import { Product } from '../../types';

interface Props {
  product: Product;
  stock: number;
  cartQuantity: number;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onQuickDecrement: (productId: string) => void;
}

export const ProductCard: React.FC<Props> = ({
  product,
  stock,
  cartQuantity,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onQuickAdd,
  onQuickDecrement,
}) => {
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 3;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      onClick={() => onSelect(product)}
      className="group relative flex flex-col justify-between rounded-[1.75rem] bg-white border border-[#EDD5DF] hover:border-[#983255]/50 overflow-hidden shadow-xs hover:shadow-xl hover:shadow-[#983255]/10 transition-shadow cursor-pointer select-none"
    >
      {/* Lush Large Image Showcase */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F9DFEA]">
        <img
          src={product.imageUrl}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-108"
        />

        {/* Subtle bottom scrim for legibility */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2A0B17]/80 via-[#2A0B17]/25 to-transparent pointer-events-none" />

        {/* Favorite Heart Button (42px touch target) */}
        <motion.button
          whileTap={{ scale: 0.82 }}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(product.id);
          }}
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-md hover:bg-white transition-colors cursor-pointer"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isFavorite ? 'fill-[#983255] text-[#983255]' : 'text-[#7A5362]'
            }`}
          />
        </motion.button>

        {/* Subtle Editorial Overlay Text */}
        {!isOutOfStock && (product.highlightTag || isLowStock) && (
          <span className="absolute bottom-3 left-3.5 z-10 text-xs font-semibold text-[#F3DA8D] drop-shadow-sm">
            {isLowStock ? `Últimas ${stock} porciones` : product.highlightTag}
          </span>
        )}

        {/* Out of stock veil */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-[#3D1223]/72 backdrop-blur-xs flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full text-sm font-bold text-white bg-[#983255]">
              Agotado hoy
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#9E7A88] mb-1">
            <span className="uppercase tracking-wider font-semibold">
              {product.category === 'wraps_lasagnas' ? 'Wraps & Lasagna' : product.category}
            </span>
            {product.prepTime && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {product.prepTime}
              </span>
            )}
          </div>

          <h3 className="font-serif font-bold text-base sm:text-lg text-[#3D1223] leading-snug line-clamp-2 group-hover:text-[#983255] transition-colors">
            {product.name}
          </h3>

          <p className="text-sm text-[#7A5362] line-clamp-2 mt-1.5 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price + Thumb-Friendly Interactive Stepper / Add Button */}
        <div className="flex items-center justify-between pt-3 border-t border-[#F4E3EC]">
          <div>
            <span className="text-sm text-[#9E7A88] mr-0.5">S/</span>
            <span className="font-serif font-bold text-xl text-[#3D1223] tabular-nums">
              {product.price.toFixed(2)}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {cartQuantity > 0 ? (
              <motion.div
                key="stepper"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2 bg-[#F9DFEA] border border-[#983255]/30 rounded-2xl p-1"
              >
                <button
                  type="button"
                  onClick={() => onQuickDecrement(product.id)}
                  aria-label="Quitar uno"
                  className="w-9 h-9 rounded-xl bg-white text-[#983255] flex items-center justify-center hover:bg-[#983255] hover:text-white transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center text-sm font-bold text-[#3D1223] tabular-nums">
                  {cartQuantity}
                </span>
                <button
                  type="button"
                  disabled={cartQuantity >= stock}
                  onClick={() => onQuickAdd(product)}
                  aria-label="Agregar uno más"
                  className="w-9 h-9 rounded-xl bg-[#983255] text-white flex items-center justify-center hover:bg-[#7D2644] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="add-btn"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                disabled={isOutOfStock}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isOutOfStock) {
                    if (product.options?.length) {
                      onSelect(product);
                    } else {
                      onQuickAdd(product);
                    }
                  }
                }}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                  isOutOfStock
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-[#983255] hover:bg-[#7D2644] text-white shadow-sm'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>Agregar</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};
