import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Delete, ShieldCheck, ChefHat, UtensilsCrossed } from 'lucide-react';
import { StaffSession } from '../../types';
import { storageService } from '../../services/storage';
import { BRAND_LOGO_URL } from '../../constants/brand';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: StaffSession) => void;
}

export const StaffPinModal: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
    }
  }, [isOpen]);

  const validatePin = (code: string) => {
    const settings = storageService.getSettings();
    const store = storageService.getStore();

    if (code === settings.adminPin) {
      onSuccess({
        role: 'admin',
        authenticatedAt: new Date().toISOString(),
        roleName: 'Administración',
      });
      return;
    }

    if (code === store.kitchenPin) {
      onSuccess({
        role: 'cocina',
        authenticatedAt: new Date().toISOString(),
        roleName: 'Taller / Cocina',
      });
      return;
    }

    if (code === store.waiterPin) {
      onSuccess({
        role: 'mozo',
        authenticatedAt: new Date().toISOString(),
        roleName: 'Atención Salón',
      });
      return;
    }

    setError('PIN incorrecto. Intenta nuevamente.');
    setTimeout(() => setPin(''), 550);
  };

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    setError('');
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      setTimeout(() => validatePin(next), 120);
    }
  };

  const handleBackspace = () => {
    setError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const quickLogin = (code: string) => {
    setPin(code);
    setTimeout(() => validatePin(code), 100);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2A0B17]/75 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-[2rem] border border-[#EDD5DF] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 bg-[#FDF6F9] border-b border-[#EDD5DF] relative text-center">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-full text-[#7A5362] hover:bg-white transition-colors cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>

              <img
                src={BRAND_LOGO_URL}
                alt="Amasando Bakehouse"
                className="w-12 h-12 rounded-2xl bg-[#F9DFEA] p-1 border border-[#E5C1D2] mx-auto mb-2.5 object-contain"
              />
              <h2 className="font-serif font-bold text-lg text-[#3D1223]">Acceso de Personal</h2>
              <p className="text-xs text-[#7A5362] mt-0.5">
                Ingresa tu código PIN de 4 dígitos
              </p>

              {/* PIN Dots */}
              <div className="flex items-center justify-center gap-3.5 mt-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                      pin.length > i
                        ? 'bg-[#983255] scale-110'
                        : 'bg-[#F2DCE6] border border-[#E5C1D2]'
                    }`}
                  />
                ))}
              </div>

              {error && (
                <p className="text-xs text-[#983255] font-semibold mt-2.5">{error}</p>
              )}
            </div>

            {/* Keypad */}
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleDigit(digit)}
                    className="h-12 rounded-2xl bg-[#FDF6F9] hover:bg-[#F9DFEA] active:scale-95 border border-[#EDD5DF] text-lg font-bold text-[#3D1223] tabular-nums transition-all cursor-pointer"
                  >
                    {digit}
                  </button>
                ))}
                <div />
                <button
                  type="button"
                  onClick={() => handleDigit('0')}
                  className="h-12 rounded-2xl bg-[#FDF6F9] hover:bg-[#F9DFEA] active:scale-95 border border-[#EDD5DF] text-lg font-bold text-[#3D1223] tabular-nums transition-all cursor-pointer"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="h-12 rounded-2xl bg-[#FDF6F9] hover:bg-[#F9DFEA] active:scale-95 border border-[#EDD5DF] flex items-center justify-center text-[#7A5362] transition-all cursor-pointer"
                  aria-label="Borrar dígito"
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>

              {/* Quick Demo Access */}
              <div className="pt-3 border-t border-[#F4E3EC]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E7A88] text-center mb-2">
                  Acceso rápido de prueba
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => quickLogin('1234')}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#FDF6F9] hover:bg-[#F9DFEA] border border-[#EDD5DF] text-[#3D1223] transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#983255]" />
                    <span className="text-[11px] font-semibold">Admin</span>
                    <span className="text-[10px] font-mono text-[#7A5362]">1234</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLogin('1111')}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#FDF6F9] hover:bg-[#F9DFEA] border border-[#EDD5DF] text-[#3D1223] transition-colors cursor-pointer"
                  >
                    <ChefHat className="w-4 h-4 text-[#B59C52]" />
                    <span className="text-[11px] font-semibold">Cocina</span>
                    <span className="text-[10px] font-mono text-[#7A5362]">1111</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => quickLogin('2222')}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl bg-[#FDF6F9] hover:bg-[#F9DFEA] border border-[#EDD5DF] text-[#3D1223] transition-colors cursor-pointer"
                  >
                    <UtensilsCrossed className="w-4 h-4 text-[#3F7356]" />
                    <span className="text-[11px] font-semibold">Mozo</span>
                    <span className="text-[10px] font-mono text-[#7A5362]">2222</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
