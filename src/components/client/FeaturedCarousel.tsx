import React from 'react';
import { motion } from 'motion/react';
import { Plus, Flame } from 'lucide-react';
import { Product } from '../../types';

interface Props {
  products: Product[];
  stock: Record<string, number>;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const FeaturedCarousel: React.FC<Props> = ({
  products,
  stock,
  onSelect,
  onQuickAdd,
}) => {
  const featured = products.filter((p) => p.featured);
  if (featured.length === 0) return null;

  return (
    <section className="space-y-3.5">
      <div className="flex items-end justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B59C52] block">
            Selección del Maestro Pastelero
          </span>
          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-[#3D1223] flex items-center gap-2 mt-0.5">
            <span>Los Más Pedidos Hoy</span>
            <Flame className="w-6 h-6 text-[#983255]" />
          </h2>
        </div>
        <span className="text-sm text-[#7A5362] hidden sm:inline">
          Desliza para descubrir →
        </span>
      </div>

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-3 pt-1 snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0">
        {featured.map((prod, idx) => {
          const qtyLeft = stock[prod.id] ?? 0;
          const isOut = qtyLeft <= 0;
          return (
            <motion.div
              key={prod.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => onSelect(prod)}
              className="snap-start shrink-0 w-[265px] sm:w-[285px] rounded-3xl bg-white border border-[#EDD5DF] hover:border-[#983255]/50 shadow-xs hover:shadow-lg transition-shadow overflow-hidden cursor-pointer flex flex-col justify-between group"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F9DFEA]">
                <img
                  src={prod.imageUrl}
                  alt={prod.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2A0B17]/80 to-transparent" />
                {prod.highlightTag && (
                  <span className="absolute bottom-3 left-3.5 text-xs font-semibold text-[#F3DA8D] tracking-wide">
                    {prod.highlightTag}
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-serif font-bold text-base sm:text-lg text-[#3D1223] line-clamp-1 group-hover:text-[#983255] transition-colors">
                    {prod.name}
                  </h3>
                  <p className="text-sm text-[#7A5362] line-clamp-2 mt-1 leading-snug">
                    {prod.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#F4E3EC]">
                  <span className="font-serif font-bold text-lg sm:text-xl text-[#3D1223] tabular-nums">
                    <span className="text-sm font-sans text-[#9E7A88] mr-0.5">S/</span>
                    {prod.price.toFixed(2)}
                  </span>

                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    disabled={isOut}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isOut) onQuickAdd(prod);
                    }}
                    className={`inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                      isOut
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-[#983255] hover:bg-[#7D2644] text-white shadow-xs'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isOut ? 'Agotado' : 'Pedir'}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
