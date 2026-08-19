import React from 'react';
import { useOS } from '../context/OSContext';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { getTranslation } from '../utils/translations';

export const NotificationCenter: React.FC = () => {
  const {
    isNotificationCenterOpen,
    setIsNotificationCenterOpen,
    notifications,
    removeNotification,
    clearNotifications,
    settings
  } = useOS();

  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const isLight = settings.themeMode === 'light';

  return (
    <>
      {/* Toast Popups (Bottom Right) */}
      <div className="fixed bottom-14 right-4 z-[99990] flex flex-col-reverse gap-2 pointer-events-none max-w-sm">
        <AnimatePresence>
          {notifications.slice(0, 3).map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className={`pointer-events-auto w-80 backdrop-blur-2xl border rounded-2xl p-3 shadow-2xl flex items-start gap-3 select-none text-xs ${
                isLight
                  ? 'bg-white/95 border-slate-200 text-slate-800 shadow-slate-900/10'
                  : 'bg-zinc-900/95 border-zinc-800 text-zinc-100 shadow-black/80'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                  n.type === 'success'
                    ? 'bg-emerald-500/20 text-emerald-500'
                    : n.type === 'warning'
                    ? 'bg-amber-500/20 text-amber-500'
                    : n.type === 'error'
                    ? 'bg-rose-500/20 text-rose-500'
                    : 'bg-blue-500/20 text-blue-500'
                }`}
              >
                <Icon name={n.appIcon || 'Bell'} size={15} />
              </div>
              <div className="flex-1 truncate">
                <div className={`font-semibold ${isLight ? 'text-slate-900' : 'text-zinc-100'}`}>{n.title}</div>
                <div className={`text-[11px] leading-relaxed break-words line-clamp-2 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                  {n.message}
                </div>
              </div>
              <button
                onClick={() => removeNotification(n.id)}
                className={`p-1 rounded-lg ${isLight ? 'text-slate-400 hover:text-slate-700' : 'text-zinc-500 hover:text-zinc-200'}`}
              >
                <Icon name="X" size={13} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Full Notification Center Drawer */}
      <AnimatePresence>
        {isNotificationCenterOpen && (
          <motion.div
            id="notification-center-drawer"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.15 }}
            className={`fixed bottom-14 right-2 z-[9999] w-84 h-[460px] backdrop-blur-3xl border rounded-3xl shadow-2xl p-4 flex flex-col select-none text-xs transition-colors ${
              isLight
                ? 'bg-white/95 border-slate-200/90 text-slate-800 shadow-slate-900/15'
                : 'bg-zinc-900/95 border-zinc-800/90 text-zinc-100 shadow-black/80'
            }`}
          >
            <div className={`flex items-center justify-between pb-3 border-b ${isLight ? 'border-slate-200' : 'border-zinc-800'}`}>
              <span className={`font-bold text-sm ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>
                {t('notifications', 'Notifications')} ({notifications.length})
              </span>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <button
                    onClick={clearNotifications}
                    className="text-[11px] text-blue-500 hover:underline font-medium"
                  >
                    {t('clearAll', 'Clear All')}
                  </button>
                )}
                <button
                  onClick={() => setIsNotificationCenterOpen(false)}
                  className={`p-1.5 rounded-xl transition-colors ${
                    isLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-zinc-800 text-zinc-400'
                  }`}
                >
                  <Icon name="X" size={15} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-2 space-y-2">
              {notifications.length === 0 ? (
                <div className={`h-full flex flex-col items-center justify-center ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>
                  <Icon name="BellOff" size={32} className="mb-2 opacity-40" />
                  <p>{t('noNotifications', 'No new notifications')}</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 border rounded-2xl space-y-1 relative group ${
                      isLight
                        ? 'bg-slate-50 border-slate-200'
                        : 'bg-zinc-950/70 border-zinc-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon name={n.appIcon || 'Bell'} size={14} className="text-blue-500" />
                        <span className={`font-semibold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>{n.title}</span>
                      </div>
                      <span className={`text-[10px] font-mono ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>
                        {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className={`text-[11px] leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>{n.message}</p>
                    <button
                      onClick={() => removeNotification(n.id)}
                      className={`absolute top-2.5 right-2.5 p-1 rounded-lg opacity-0 group-hover:opacity-100 transition ${
                        isLight ? 'hover:bg-slate-200 text-slate-400 hover:text-slate-700' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Icon name="X" size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
