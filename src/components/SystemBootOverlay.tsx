import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cloud } from 'lucide-react';
import { useOS } from '../context/OSContext';
import { getTranslation } from '../utils/translations';

export const SystemBootOverlay: React.FC = () => {
  const { isRestarting, isResetting, settings } = useOS();

  if (!isRestarting && !isResetting) return null;

  const isReset = isResetting;
  const lang = settings.language || 'en';

  return (
    <AnimatePresence>
      <motion.div
        id="system-boot-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[99999999] bg-[#09090b] flex flex-col items-center justify-center select-none cursor-wait"
      >
        {/* Ambient Subtle Background Glow */}
        <div className="absolute w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col items-center justify-center space-y-6">
          {/* Cloud Icon */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-24 h-24 rounded-2xl bg-zinc-900/80 border border-zinc-700/60 shadow-2xl flex items-center justify-center text-blue-400 backdrop-blur-xl"
          >
            <Cloud className="w-14 h-14 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
          </motion.div>

          {/* Dotted Spinning Loader */}
          <div className="relative flex items-center justify-center w-12 h-12">
            <svg
              className="animate-spin w-10 h-10 text-blue-500"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle
                className="opacity-20"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="4 4"
              />
              <circle
                className="opacity-90"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="3"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Center Text */}
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center space-y-1"
          >
            <p className="text-xl font-medium tracking-wide text-zinc-100 font-sans">
              {isReset
                ? getTranslation(lang, 'preparingForReset', 'Preparing for reset...')
                : getTranslation(lang, 'restartingCenter', 'Restarting...')}
            </p>
            {isReset && (
              <p className="text-xs text-zinc-400 font-mono tracking-wider">
                Cloud Next OS 7.0 Enterprise System Reset
              </p>
            )}
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
