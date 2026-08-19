import React from 'react';
import { useOS } from '../context/OSContext';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'motion/react';

export const AltTabSwitcher: React.FC = () => {
  const { isAltTabOpen, altTabIndex, windows } = useOS();

  if (!isAltTabOpen || windows.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        id="alt-tab-switcher-modal"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.1 }}
        className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-md flex items-center justify-center pointer-events-none select-none"
      >
        <div className="bg-zinc-900/95 border border-zinc-800 rounded-2xl p-4 shadow-2xl flex items-center gap-3 max-w-4xl overflow-x-auto">
          {windows.map((win, idx) => {
            const isSelected = (altTabIndex % windows.length) === idx;
            return (
              <div
                key={win.id}
                className={`w-40 h-32 rounded-xl p-3 flex flex-col items-center justify-between border transition-all ${
                  isSelected
                    ? 'bg-blue-500/25 border-blue-400 ring-2 ring-blue-500/50 scale-105 shadow-xl text-white'
                    : 'bg-zinc-950/70 border-zinc-800 text-zinc-400'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400">
                  <Icon name={win.icon} size={24} />
                </div>
                <span className="text-xs font-semibold text-center truncate w-full text-zinc-200">
                  {win.title}
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">
                  Alt+Tab
                </span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
