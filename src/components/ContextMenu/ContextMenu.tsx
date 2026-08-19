import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../../context/OSContext';
import { ContextMenuItem } from '../../types';
import { Icon } from '../common/Icon';
import { motion, AnimatePresence } from 'motion/react';

export const ContextMenu: React.FC = () => {
  const { contextMenu, closeContextMenu, settings } = useOS();
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeSubmenuId, setActiveSubmenuId] = useState<string | null>(null);

  const isLight = settings.themeMode === 'light';
  const isLiquidGlass = settings.liquidGlassEffect ?? true;

  // Reposition if menu overflows screen
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!contextMenu.isOpen) {
      setActiveSubmenuId(null);
      return;
    }

    const menuW = 240;
    const menuH = contextMenu.items.length * 34 + 20;
    const maxX = window.innerWidth - menuW - 12;
    const maxY = window.innerHeight - menuH - 12;

    setPos({
      x: Math.max(10, Math.min(contextMenu.x, maxX)),
      y: Math.max(10, Math.min(contextMenu.y, maxY))
    });
  }, [contextMenu.isOpen, contextMenu.x, contextMenu.y, contextMenu.items.length]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeContextMenu();
      }
    };
    if (contextMenu.isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [contextMenu.isOpen, closeContextMenu]);

  if (!contextMenu.isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        ref={menuRef}
        id="os-context-menu"
        initial={{ opacity: 0, scale: 0.96, y: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.12, ease: 'easeOut' }}
        style={{ left: pos.x, top: pos.y }}
        className={`fixed z-[999999] min-w-[230px] rounded-2xl p-1.5 select-none text-xs font-normal transition-colors border shadow-2xl ${
          isLiquidGlass
            ? isLight
              ? 'bg-white/85 backdrop-blur-2xl backdrop-saturate-150 border-white/70 shadow-blue-900/15 text-slate-800 ring-1 ring-black/5'
              : 'bg-zinc-900/80 backdrop-blur-2xl backdrop-saturate-150 border-white/15 shadow-black/80 text-zinc-100 ring-1 ring-white/10'
            : isLight
            ? 'bg-white border-slate-200 shadow-xl text-slate-800'
            : 'bg-zinc-900 border-zinc-800 shadow-2xl text-zinc-100'
        }`}
      >
        {/* Specular Top Reflection */}
        {isLiquidGlass && (
          <div className="absolute top-0 inset-x-3 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none" />
        )}

        {contextMenu.items.map((item, idx) => {
          if (item.divider) {
            return (
              <div
                key={`divider-${idx}`}
                className={`h-px my-1 mx-2 ${isLight ? 'bg-slate-200/80' : 'bg-white/10'}`}
              />
            );
          }

          const hasSubmenu = Boolean(item.submenu && item.submenu.length > 0);
          const isSubmenuActive = activeSubmenuId === (item.id || String(idx));

          return (
            <div
              key={item.id || idx}
              className="relative"
              onMouseEnter={() => {
                if (hasSubmenu) setActiveSubmenuId(item.id || String(idx));
                else setActiveSubmenuId(null);
              }}
            >
              <button
                id={`context-item-${item.id || idx}`}
                disabled={item.disabled}
                onClick={() => {
                  if (item.action && !item.disabled && !hasSubmenu) {
                    item.action();
                    closeContextMenu();
                  }
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left transition-all duration-100 group ${
                  item.disabled
                    ? 'opacity-40 cursor-not-allowed'
                    : item.danger
                    ? isLight
                      ? 'hover:bg-rose-500/15 text-rose-600 hover:text-rose-700'
                      : 'hover:bg-rose-500/20 text-rose-300 hover:text-rose-200'
                    : isLight
                    ? isSubmenuActive
                      ? 'bg-sky-500/15 text-sky-700'
                      : 'hover:bg-slate-100 hover:text-slate-900 text-slate-700'
                    : isSubmenuActive
                    ? 'bg-white/15 text-white'
                    : 'hover:bg-white/10 hover:text-white text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon && (
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center ${
                        item.danger
                          ? 'text-rose-500'
                          : isLight
                          ? 'text-sky-600 group-hover:scale-110 transition-transform'
                          : 'text-sky-400 group-hover:scale-110 transition-transform'
                      }`}
                    >
                      <Icon name={item.icon} size={15} />
                    </div>
                  )}
                  <span className="font-medium">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.shortcut && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isLight
                          ? 'bg-slate-100 text-slate-500 border border-slate-200'
                          : 'bg-zinc-800/80 text-zinc-400 border border-zinc-700/50'
                      }`}
                    >
                      {item.shortcut}
                    </span>
                  )}
                  {hasSubmenu && (
                    <Icon
                      name="ChevronRight"
                      size={14}
                      className={isLight ? 'text-slate-400' : 'text-zinc-500'}
                    />
                  )}
                </div>
              </button>

              {/* Submenu Popup */}
              {hasSubmenu && isSubmenuActive && item.submenu && (
                <motion.div
                  initial={{ opacity: 0, x: -6, scale: 0.97 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.1 }}
                  className={`absolute left-full top-0 ml-1.5 min-w-[210px] rounded-2xl p-1.5 border shadow-2xl z-50 ${
                    isLiquidGlass
                      ? isLight
                        ? 'bg-white/85 backdrop-blur-2xl backdrop-saturate-150 border-white/70 shadow-blue-900/15 text-slate-800 ring-1 ring-black/5'
                        : 'bg-zinc-900/80 backdrop-blur-2xl backdrop-saturate-150 border-white/15 shadow-black/80 text-zinc-100 ring-1 ring-white/10'
                      : isLight
                      ? 'bg-white border-slate-200 shadow-xl text-slate-800'
                      : 'bg-zinc-900 border-zinc-800 shadow-2xl text-zinc-100'
                  }`}
                >
                  {item.submenu.map((sub, sIdx) => {
                    if (sub.divider) {
                      return (
                        <div
                          key={`sdiv-${sIdx}`}
                          className={`h-px my-1 mx-2 ${isLight ? 'bg-slate-200/80' : 'bg-white/10'}`}
                        />
                      );
                    }
                    return (
                      <button
                        key={sub.id || sIdx}
                        disabled={sub.disabled}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (sub.action && !sub.disabled) {
                            sub.action();
                            closeContextMenu();
                          }
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left transition-colors ${
                          sub.disabled
                            ? 'opacity-40 cursor-not-allowed'
                            : isLight
                            ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-900'
                            : 'hover:bg-white/10 text-zinc-200 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {sub.icon && (
                            <div className="w-5 h-5 flex items-center justify-center text-sky-500">
                              <Icon name={sub.icon} size={14} />
                            </div>
                          )}
                          <span className="font-medium">{sub.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </div>
          );
        })}
      </motion.div>
    </AnimatePresence>
  );
};
