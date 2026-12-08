import React from 'react';
import { motion } from 'motion/react';
import { ProductCategory } from '../../types';
import { IMAGES } from '../../data/initialData';

interface Props {
  activeCategory: ProductCategory;
  onSelectCategory: (category: ProductCategory) => void;
}

interface CategoryItem {
  id: ProductCategory;
  name: string;
  image: string;
}

const CATEGORIES: CategoryItem[] = [
  {
    id: 'todos',
    name: 'Toda la Carta',
    image: IMAGES.HERO_SHOWCASE,
  },
  {
    id: 'pasteleria',
    name: 'Pastelería',
    image: IMAGES.FATIA_CHOCODUBAI,
  },
  {
    id: 'galletas',
    name: 'Galletas Dubai',
    image: IMAGES.GALLETA_DUBAI,
  },
  {
    id: 'bolleria',
    name: 'Empanadas',
    image: IMAGES.BOLLERIA_EMPANADAS,
  },
  {
    id: 'sandwiches',
    name: 'Sándwiches',
    image: IMAGES.SANDWICHES,
  },
  {
    id: 'wraps_lasagnas',
    name: 'Wraps & Lasagna',
    image: IMAGES.LASAGNA_WRAP,
  },
  {
    id: 'bebidas',
    name: 'Bebidas & Café',
    image: IMAGES.MILKSHAKE_BUMBLE,
  },
];

export const CategoryGrid: React.FC<Props> = ({ activeCategory, onSelectCategory }) => {
  return (
    <section className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B59C52]">
          Categorías Visuales
        </span>
        <span className="text-xs text-[#9E7A88] lg:hidden">Desliza →</span>
      </div>

      {/* Horizontal native app rail on mobile/tablet, crisp 7-column grid on desktop */}
      <div className="flex lg:grid lg:grid-cols-7 gap-3 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 lg:mx-0 lg:px-0 snap-x snap-mandatory">
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <motion.button
              key={cat.id}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectCategory(cat.id)}
              className="snap-start shrink-0 w-[124px] sm:w-[136px] lg:w-auto group relative aspect-square rounded-3xl overflow-hidden text-left focus:outline-none cursor-pointer shadow-sm"
            >
              <img
                src={cat.image}
                alt={cat.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />

              <div
                className={`absolute inset-0 transition-opacity duration-300 ${
                  isActive
                    ? 'bg-gradient-to-t from-[#3D1223]/94 via-[#983255]/35 to-transparent'
                    : 'bg-gradient-to-t from-[#2A0B17]/88 via-[#2A0B17]/25 to-transparent group-hover:from-[#3D1223]/90'
                }`}
              />

              {isActive && (
                <motion.div
                  layoutId="activeCategoryBorder"
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className="absolute inset-0 rounded-3xl ring-3 ring-inset ring-[#F3DA8D] pointer-events-none"
                />
              )}

              <div className="absolute inset-x-0 bottom-0 p-3 z-10">
                <span
                  className={`text-sm font-bold leading-tight block drop-shadow-md ${
                    isActive ? 'text-[#F3DA8D]' : 'text-white'
                  }`}
                >
                  {cat.name}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="activeCategoryBar"
                    className="inline-block w-6 h-1 bg-[#F3DA8D] rounded-full mt-1.5"
                  />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};
