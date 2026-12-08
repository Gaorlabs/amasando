import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, WifiOff, Zap, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { PWAInstallButton } from './PWAInstallButton';
import { BRAND_LOGO_URL } from '../../constants/brand';

export const PWAInstallCard: React.FC = () => {
  const { isInstalled } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-[#3D1223] via-[#591A34] to-[#983255] text-white p-5 sm:p-6 shadow-lg border border-[#B34369]/40"
      >
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Ocultar aviso de instalación"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-8 sm:pr-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#F9DFEA] p-1 shadow-md border border-[#F3DA8D]/70 shrink-0">
              <img
                src={BRAND_LOGO_URL}
                alt="App Amasando Bakehouse"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif font-bold text-lg sm:text-xl leading-tight text-white">
                Instala nuestra App Oficial
              </h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#F9DFEA]/95">
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#F3DA8D]" />
                  <span>App pantalla completa</span>
                </span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#F3DA8D]" />
                  <span>Pide en 1 toque</span>
                </span>
                <span aria-hidden="true" className="opacity-40 hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5">
                  <WifiOff className="w-4 h-4 text-[#F3DA8D]" />
                  <span>Funciona sin internet</span>
                </span>
              </div>
            </div>
          </div>

          <PWAInstallButton variant="banner" className="w-full sm:w-auto" />
        </div>
      </motion.section>
    </AnimatePresence>
  );
};
