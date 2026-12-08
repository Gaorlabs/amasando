import React, { useEffect, useState, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { BRAND_LOGO_URL } from '../../constants/brand';
import { IMAGES } from '../../data/initialData';
import { soundService } from '../../services/sound';

interface Props {
  onComplete: () => void;
}

const BRAND_LETTERS = 'AMASANDO'.split('');

const TASTING_PREVIEW = [
  { id: 'dubai', src: IMAGES.FATIA_CHOCODUBAI, label: 'Chocodubai' },
  { id: 'galleta', src: IMAGES.GALLETA_DUBAI, label: 'Galleta Dubai' },
  { id: 'copa', src: IMAGES.TRES_LECHES_MARACUYA, label: 'Tres Leches' },
];

export const AppLaunchIntro: React.FC<Props> = ({ onComplete }) => {
  const [isOpeningCurtain, setIsOpeningCurtain] = useState(false);
  const [soundActive, setSoundActive] = useState(false);
  const soundMutedRef = useRef(false);
  const hasPlayedIntroRef = useRef(false);

  const playWelcomeAudio = useCallback(async () => {
    if (soundMutedRef.current) return;
    const played = await soundService.playPatisserieIntroChime();
    if (played) {
      hasPlayedIntroRef.current = true;
      setSoundActive(true);
    }
  }, []);

  const triggerExit = useCallback(() => {
    setIsOpeningCurtain((already) => {
      if (already) return true;
      if (!soundMutedRef.current) {
        soundService.playPatisserieDoorOpen();
      }
      setTimeout(() => onComplete(), 1150);
      return true;
    });
  }, [onComplete]);

  // Attempt automatic warm patisserie sound on mount, plus gentle unlock on first pointer event
  useEffect(() => {
    playWelcomeAudio();

    const unlockOnGesture = () => {
      if (!hasPlayedIntroRef.current && !soundMutedRef.current) {
        playWelcomeAudio();
      }
    };

    window.addEventListener('pointerdown', unlockOnGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
    };
  }, [playWelcomeAudio]);

  // Slower, unhurried 6.4s haute-pâtisserie reveal + 1.15s silky double-door opening
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const fastTimer = setTimeout(() => onComplete(), 550);
      return () => clearTimeout(fastTimer);
    }

    const timer = setTimeout(() => {
      triggerExit();
    }, 6400);

    return () => clearTimeout(timer);
  }, [onComplete, triggerExit]);

  const handleToggleSound = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (soundActive) {
      soundMutedRef.current = true;
      setSoundActive(false);
    } else {
      soundMutedRef.current = false;
      const played = await soundService.playPatisserieIntroChime();
      if (played) {
        hasPlayedIntroRef.current = true;
        setSoundActive(true);
      }
    }
  };

  return (
    <div
      onClick={triggerExit}
      role="presentation"
      className="fixed inset-0 z-[100] h-[100dvh] w-full overflow-hidden select-none cursor-pointer pointer-events-auto"
    >
      {/* Left Luxury Blush-Cotton Door Panel (Matches Logo #F9DFEA Pixel-for-Pixel) */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isOpeningCurtain ? '-102%' : '0%' }}
        transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-y-0 left-0 w-1/2 bg-[#F9DFEA] border-r border-[#983255]/10"
      />

      {/* Right Luxury Blush-Cotton Door Panel */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isOpeningCurtain ? '102%' : '0%' }}
        transition={{ duration: 1.15, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-y-0 right-0 w-1/2 bg-[#F9DFEA] border-l border-[#983255]/10"
      />

      {/* Editorial Content Layer */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{
          opacity: isOpeningCurtain ? 0 : 1,
          scale: isOpeningCurtain ? 0.985 : 1,
        }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 h-full w-full flex flex-col items-center justify-between py-9 sm:py-12 px-6 pt-safe pb-safe"
      >
        {/* Ultra-Refined Hairline Stationery Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2.0, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-4 sm:inset-7 rounded-[1.5rem] border border-[#983255]/18"
        />

        {/* Top Bar: Quiet Location & Acoustic Patisserie Sound Toggle */}
        <div className="relative z-20 w-full max-w-2xl flex items-center justify-between pt-2 px-2">
          <div className="w-10" aria-hidden="true" />

          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-3 text-[11px] sm:text-xs font-medium uppercase tracking-[0.32em] text-[#983255]/80"
          >
            <span>Huancayo</span>
            <span aria-hidden="true" className="text-[#B59C52]">
              ·
            </span>
            <span>Perú</span>
          </motion.div>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            type="button"
            onClick={handleToggleSound}
            aria-label={soundActive ? 'Silenciar sonido de bienvenida' : 'Activar melodía de bienvenida'}
            title={soundActive ? 'Sonido activo' : 'Tocar para escuchar melodía de bienvenida'}
            className="w-10 h-10 rounded-full bg-white/55 hover:bg-white/85 border border-[#983255]/20 flex items-center justify-center text-[#983255] transition-colors cursor-pointer"
          >
            {soundActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-70" />}
          </motion.button>
        </div>

        {/* Center Monolith: Seamless Monogram + Official Amasando Bakehouse Name */}
        <div className="flex flex-col items-center text-center max-w-md w-full">
          {/* Seamless Official Logo (Zero Card Box, Zero Clutter) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 2.0, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Amasando Bakehouse"
              className="w-full h-full object-contain"
            />
          </motion.div>

          {/* Explicit Full Brand Name: AMASANDO BAKEHOUSE */}
          <div className="mt-2 space-y-1.5">
            <h1
              aria-label="Amasando Bakehouse"
              className="font-serif font-bold text-3xl sm:text-5xl text-[#3D1223] tracking-[0.06em] flex items-center justify-center gap-[0.05em]"
            >
              {BRAND_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.9,
                    delay: 1.55 + idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </h1>

            <div className="flex items-center justify-center gap-3">
              <motion.span
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 0.7 }}
                transition={{ duration: 1.2, delay: 2.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'right center' }}
                className="w-8 sm:w-12 h-[1px] bg-[#B59C52]"
              />
              <motion.p
                initial={{ opacity: 0, letterSpacing: '0.2em' }}
                animate={{ opacity: 1, letterSpacing: '0.42em' }}
                transition={{ duration: 1.6, delay: 2.4, ease: [0.16, 1, 0.3, 1] }}
                className="text-xs sm:text-sm font-semibold uppercase text-[#B59C52] pl-[0.42em]"
              >
                BAKEHOUSE
              </motion.p>
              <motion.span
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 0.7 }}
                transition={{ duration: 1.2, delay: 2.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="w-8 sm:w-12 h-[1px] bg-[#B59C52]"
              />
            </div>
          </div>

          {/* Editorial Manifesto */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.3, delay: 3.1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 font-serif italic text-base sm:text-xl text-[#983255] tracking-tight"
          >
            Alta Pastelería Artesanal &amp; Café
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ duration: 1.2, delay: 3.6 }}
            className="mt-1 text-xs sm:text-sm text-[#7A5362] tracking-wide"
          >
            Horneado cada mañana con pistacho, mantequilla y masa madre
          </motion.p>

          {/* Subtle Art-Book 3-Frame Tasting Strip */}
          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3.5 w-full max-w-[300px] sm:max-w-[350px]">
            {TASTING_PREVIEW.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 1.05,
                  delay: 3.85 + idx * 0.24,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col items-center gap-1.5"
              >
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#983255]/15 shadow-xs bg-white">
                  <img
                    src={item.src}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-xs font-medium text-[#7A5362] tracking-wide">
                  {item.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom Fine Progress Thread + Quiet Skip Action */}
        <div className="flex flex-col items-center gap-3 pb-1">
          <div className="w-44 sm:w-52 h-[2px] rounded-full bg-[#983255]/15 overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 6.1, delay: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-[#983255]"
            />
          </div>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.78 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 1.6 }}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerExit();
            }}
            className="min-h-[44px] px-5 text-xs font-semibold uppercase tracking-[0.26em] text-[#983255] cursor-pointer"
          >
            Entrar a la carta
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};
