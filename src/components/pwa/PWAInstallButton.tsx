import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download,
  Share2,
  PlusSquare,
  ExternalLink,
  X,
  Smartphone,
  MoreVertical,
  CheckCircle2,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { BRAND_LOGO_URL } from '../../constants/brand';

interface Props {
  variant?: 'header' | 'banner';
  className?: string;
}

export const PWAInstallButton: React.FC<Props> = ({ variant = 'header', className = '' }) => {
  const { isInstallable, isInstalled, isIOS, isIframe, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Automatically suppress once running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable && !isIframe) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={handleClick}
          aria-label="Instalar App Amasando"
          className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-semibold text-white bg-[#983255] hover:bg-[#7D2644] shadow-md shadow-[#983255]/25 border border-[#B34369] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          <Download className="w-4 h-4 text-[#F3DA8D] shrink-0" />
          <span>Instalar App</span>
        </motion.button>
      ) : (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={handleClick}
          className={`inline-flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3 rounded-2xl text-sm sm:text-base font-bold text-[#3D1223] bg-[#F3DA8D] hover:bg-[#F7E3A8] shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
        >
          <Download className="w-5 h-5 text-[#3D1223] shrink-0" />
          <span>{isInstallable && !isIframe ? 'Instalar App Gratis' : 'Instalar App'}</span>
        </motion.button>
      )}

      {/* Native-App Style Bottom Sheet / Modal Install Guide */}
      <AnimatePresence>
        {showGuideModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGuideModal(false)}
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:p-4 bg-[#230813]/75 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 35, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-white rounded-t-[2rem] sm:rounded-[2rem] p-6 shadow-2xl border border-[#EDD5DF] pb-safe"
            >
              {/* Native Drag Handle */}
              <div className="sm:hidden w-11 h-1.5 rounded-full bg-[#E5C1D2] mx-auto mb-4" />

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Cerrar"
                className="absolute top-5 right-5 w-10 h-10 rounded-full bg-[#FDF6F9] hover:bg-[#F9DFEA] text-[#7A5362] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* App Identity Header */}
              <div className="flex items-center gap-4 mb-5 pr-8">
                <img
                  src={BRAND_LOGO_URL}
                  alt="Amasando Bakehouse"
                  className="w-16 h-16 rounded-2xl object-contain bg-[#F9DFEA] p-1 shadow-md border border-[#E5C1D2] shrink-0"
                />
                <div>
                  <h3 className="font-serif font-bold text-xl text-[#3D1223] leading-tight">
                    Amasando Bakehouse
                  </h3>
                  <p className="text-sm text-[#7A5362] mt-0.5">
                    App Oficial · Pantalla completa sin navegador
                  </p>
                </div>
              </div>

              {isIframe ? (
                <div className="space-y-4">
                  <p className="text-sm sm:text-base text-[#4A182B] leading-relaxed">
                    Para instalarla como una <strong>App nativa en tu celular o PC</strong> (con ícono
                    en tu pantalla de inicio y sin barra de navegador), ábrela en su enlace directo:
                  </p>

                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[52px] py-3.5 px-5 rounded-2xl bg-[#983255] hover:bg-[#7D2644] text-white font-semibold text-base flex items-center justify-center gap-2.5 shadow-lg transition-colors"
                  >
                    <ExternalLink className="w-5 h-5 text-[#F3DA8D]" />
                    <span>Abrir App para Instalar</span>
                  </a>

                  <div className="flex items-start gap-2.5 text-sm text-[#7A5362] bg-[#FDF6F9] p-3.5 rounded-2xl border border-[#EDD5DF]">
                    <CheckCircle2 className="w-5 h-5 text-[#3F7356] shrink-0 mt-0.5" />
                    <span>
                      En la pestaña directa, presiona <strong>"Instalar App"</strong> y aparecerá el
                      cuadro nativo de instalación en 1 toque.
                    </span>
                  </div>
                </div>
              ) : isIOS ? (
                <div className="space-y-3 my-4 text-sm sm:text-base text-[#4A182B]">
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FDF6F9] border border-[#EDD5DF]">
                    <Share2 className="w-5 h-5 text-[#983255] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#3D1223]">Paso 1:</span> Toca el botón{' '}
                      <strong>Compartir</strong> en la barra inferior de Safari.
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FDF6F9] border border-[#EDD5DF]">
                    <PlusSquare className="w-5 h-5 text-[#983255] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#3D1223]">Paso 2:</span> Elige{' '}
                      <strong>"Agregar a pantalla de inicio"</strong> y luego <strong>Agregar</strong>.
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 my-4 text-sm sm:text-base text-[#4A182B]">
                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FDF6F9] border border-[#EDD5DF]">
                    <MoreVertical className="w-5 h-5 text-[#983255] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#3D1223]">Paso 1:</span> Toca el menú{' '}
                      <strong>⋮</strong> de Chrome (o el ícono de instalación en la barra superior).
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FDF6F9] border border-[#EDD5DF]">
                    <Smartphone className="w-5 h-5 text-[#983255] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#3D1223]">Paso 2:</span> Toca{' '}
                      <strong>"Instalar aplicación"</strong> para añadir Amasando a tu inicio.
                    </div>
                  </div>
                </div>
              )}

              {!isIframe && (
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="mt-5 w-full min-h-[48px] py-3 px-5 rounded-2xl bg-[#3D1223] text-white font-semibold text-base hover:bg-[#571B33] transition-colors cursor-pointer"
                >
                  Entendido
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
