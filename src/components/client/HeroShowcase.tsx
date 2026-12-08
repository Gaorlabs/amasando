import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag, Sparkles } from 'lucide-react';
import { Product } from '../../types';
import { IMAGES } from '../../data/initialData';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  productId?: string;
  priceLabel?: string;
  ctaLabel: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'slide-dubai-collection',
    eyebrow: 'Colección de Autor · Recién Horneado',
    title: 'Alta pastelería artesanal, pistacho y masa madre',
    subtitle:
      'Explora nuestra vitrina del día: Fatia Chocodubai, Galleta Dubai 130gr, cheesecakes horneados y bebidas de especialidad directos a tu puerta.',
    image: IMAGES.HERO_SHOWCASE,
    productId: 'fatia-chocodubai',
    priceLabel: 'Desde S/ 5.00',
    ctaLabel: 'Probar Fatia Chocodubai',
  },
  {
    id: 'slide-fatia',
    eyebrow: 'Tendencia de la Vitrina',
    title: 'Fatia Chocodubai de Pistacho & Kataifi',
    subtitle:
      'Keke húmedo de chocolate, brigadeiro cremoso de pistacho puro y nuestra crujiente capa dorada de relleno Dubai.',
    image: IMAGES.FATIA_CHOCODUBAI,
    productId: 'fatia-chocodubai',
    priceLabel: 'S/ 15.00',
    ctaLabel: 'Agregar al Pedido',
  },
  {
    id: 'slide-tres-leches',
    eyebrow: 'Copa Artesanal',
    title: 'Tres Leches de Coco y Maracuyá',
    subtitle:
      'Bizcocho suave de coco empapado en tres leches con maracuyá fresca y corona ligera de crema batida.',
    image: IMAGES.TRES_LECHES_MARACUYA,
    productId: 'tres-leches-coco-maracuya',
    priceLabel: 'S/ 20.00',
    ctaLabel: 'Pedir esta Copa',
  },
  {
    id: 'slide-desayuno',
    eyebrow: 'Masa Madre Viva · Incluye Café Gratis',
    title: 'Desayuno Completo Amasando',
    subtitle:
      'Pan de masa madre tostado en mantequilla, palta orgánica, tocino, huevos a la inglesa, jugo de naranja + café americano o infusión.',
    image: IMAGES.SANDWICHES,
    productId: 'desayuno-completo',
    priceLabel: 'S/ 32.00',
    ctaLabel: 'Personalizar Desayuno',
  },
];

interface Props {
  products: Product[];
  isCartaMode: boolean;
  onSelectProduct: (product: Product) => void;
  onScrollToMenu: () => void;
}

export const HeroShowcase: React.FC<Props> = ({
  products,
  isCartaMode,
  onSelectProduct,
  onScrollToMenu,
}) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[current];

  const handlePrimaryAction = () => {
    if (slide.productId) {
      const found = products.find((p) => p.id === slide.productId);
      if (found) {
        onSelectProduct(found);
        return;
      }
    }
    onScrollToMenu();
  };

  return (
    <section className="relative w-full overflow-hidden rounded-[2rem] bg-[#3D1223] shadow-xl border border-[#EDD5DF]">
      <div className="relative h-[400px] sm:h-[430px] lg:h-[460px] w-full">
        {/* Animated Background Image with subtle Ken Burns motion */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <img
              src={slide.image}
              alt={slide.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {/* Measured cinematic gradient scrim for WCAG AA contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#2A0B17]/95 via-[#3D1223]/55 to-[#3D1223]/15 lg:bg-gradient-to-r lg:from-[#2A0B17]/92 lg:via-[#3D1223]/65 lg:to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Content Overlay */}
        <div className="relative z-10 h-full flex flex-col justify-end lg:justify-center p-6 sm:p-8 lg:p-12 max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase text-[#F3DA8D]">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{isCartaMode ? 'Carta Digital en Salón' : slide.eyebrow}</span>
              </div>

              <h1
                className="font-serif font-bold text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] text-white"
                style={{ textWrap: 'balance' }}
              >
                {slide.title}
              </h1>

              <p className="text-sm sm:text-base text-[#F9DFEA]/95 max-w-xl leading-relaxed line-clamp-2 sm:line-clamp-3">
                {slide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2.5">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex items-center gap-2.5 min-h-[48px] px-5 sm:px-6 py-3 rounded-2xl bg-[#983255] hover:bg-[#AD3A62] text-white text-sm sm:text-base font-semibold shadow-lg shadow-[#2A0B17]/40 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-5 h-5 text-[#F3DA8D] shrink-0" />
                  <span>{slide.ctaLabel}</span>
                  {slide.priceLabel && (
                    <span className="ml-1 pl-2.5 border-l border-white/25 font-mono text-[#F3DA8D] tabular-nums">
                      {slide.priceLabel}
                    </span>
                  )}
                </motion.button>

                <button
                  type="button"
                  onClick={onScrollToMenu}
                  className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-sm sm:text-base font-medium border border-white/25 transition-colors cursor-pointer"
                >
                  <span>Explorar Carta</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Slide Controls */}
        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 mr-2">
            {SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrent(idx)}
                aria-label={`Ver destacado ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  current === idx ? 'w-8 bg-[#F3DA8D]' : 'w-2.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
            aria-label="Anterior"
            className="w-11 h-11 rounded-full bg-white/18 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setCurrent((prev) => (prev + 1) % SLIDES.length)}
            aria-label="Siguiente"
            className="w-11 h-11 rounded-full bg-white/18 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
