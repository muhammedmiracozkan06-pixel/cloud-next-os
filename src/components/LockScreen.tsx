import React, { useState, useEffect } from 'react';
import { useOS } from '../context/OSContext';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { getTranslation } from '../utils/translations';
import { WALLPAPERS } from '../utils/themes';

export const LockScreen: React.FC = () => {
  const { isLocked, unlockScreen, settings, restartOS, setSleeping, openRecovery } = useOS();
  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);

  const [pin, setPin] = useState('');
  const [errorShake, setErrorShake] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // F8 on the lock screen opens the Recovery Menu
  useEffect(() => {
    if (!isLocked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F8') {
        e.preventDefault();
        openRecovery('manual');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLocked, openRecovery]);

  if (!isLocked) return null;

  const hasPin = Boolean(settings.lockPin && settings.lockPin.trim() !== '');

  const handleUnlock = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const success = unlockScreen(pin);
    if (!success) {
      setErrorShake(true);
      setPin('');
      setTimeout(() => setErrorShake(false), 600);
    }
  };

  const currentWallpaper = WALLPAPERS.find((w) => w.id === settings.wallpaper);
  const wallpaperBg =
    settings.wallpaper === 'custom' && settings.customWallpaperUrl
      ? `url("${settings.customWallpaperUrl}") center/cover no-repeat`
      : currentWallpaper?.value || WALLPAPERS[0].value;

  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateStr = time.toLocaleDateString(
    lang === 'tr' ? 'tr-TR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-US',
    {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }
  );

  return (
    <AnimatePresence>
      <motion.div
        id="lock-screen-overlay"
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        style={{
          background: wallpaperBg
        }}
        className="fixed inset-0 z-[999999] flex flex-col justify-between p-10 text-white select-none overflow-hidden font-sans"
      >
        {/* Frosted Liquid Glass Dimmer Layer */}
        <div className="absolute inset-0 bg-black/45 backdrop-blur-3xl backdrop-saturate-150 z-0" />

        {/* Top Clock & Date */}
        <div className="relative z-10 text-center pt-8">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-7xl md:text-8xl font-light tracking-tight text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] font-sans"
          >
            {timeStr}
          </motion.div>
          <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-lg md:text-xl text-sky-200/90 font-medium mt-3 drop-shadow-md capitalize tracking-wide"
          >
            {dateStr}
          </motion.div>
        </div>

        {/* Center Liquid Glass Login Card */}
        <div className="relative z-10 flex flex-col items-center justify-center my-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{
              scale: 1,
              opacity: 1,
              x: errorShake ? [-12, 12, -8, 8, -4, 4, 0] : 0
            }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-sm rounded-3xl p-8 bg-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl shadow-black/60 flex flex-col items-center text-center relative overflow-hidden"
          >
            {/* Specular Highlight */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

            {/* Avatar */}
            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-sky-400 to-indigo-500 shadow-xl mb-4 relative group">
              <div className="w-full h-full rounded-full bg-zinc-900/90 flex items-center justify-center text-3xl font-bold text-sky-400">
                {(settings.username || 'User').charAt(0).toUpperCase()}
              </div>
              <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-zinc-900 shadow" />
            </div>

            <h2 className="text-xl font-bold text-white tracking-wide mb-1 drop-shadow">
              {settings.username || 'Administrator'}
            </h2>
            <p className="text-xs text-sky-200/70 mb-6 flex items-center gap-1.5 font-medium">
              <Icon name="ShieldCheck" size={13} className="text-emerald-400" />
              {hasPin ? t('pinProtectedAccount', 'PIN Protected Account') : t('noPasswordSet', 'Passwordless Account')}
            </p>

            {/* Form */}
            {hasPin ? (
              <form onSubmit={handleUnlock} className="w-full space-y-3">
                <div className="relative w-full">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoFocus
                    maxLength={16}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder={t('enterPin', 'PIN / Password')}
                    className="w-full px-4 py-3 bg-black/40 border border-white/20 rounded-2xl text-center text-sm font-mono tracking-widest text-white placeholder:text-white/40 focus:outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30 transition-all shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-11 top-3 text-white/50 hover:text-white transition-colors p-1"
                    title={showPassword ? 'Hide' : 'Show'}
                  >
                    <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={16} />
                  </button>
                  <button
                    type="submit"
                    className="absolute right-2 top-2 p-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white transition-transform active:scale-95 shadow-md"
                    title={t('unlockButton', 'Sign In')}
                  >
                    <Icon name="ArrowRight" size={16} />
                  </button>
                </div>

                {errorShake && (
                  <p className="text-xs text-rose-300 font-semibold drop-shadow animate-pulse">
                    {t('wrongPin', 'Incorrect PIN! Please try again.')}
                  </p>
                )}
              </form>
            ) : (
              <button
                onClick={() => handleUnlock()}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold text-sm shadow-xl shadow-sky-500/30 flex items-center justify-center gap-2.5 transition-all transform hover:scale-[1.02] active:scale-95"
              >
                <Icon name="LogIn" size={18} />
                <span>{t('unlockButton', 'Sign In')}</span>
              </button>
            )}
          </motion.div>
        </div>

        {/* Bottom Bar: Security Info + Quick Power / Network toggles */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/70">
          <div className="flex items-center gap-2">
            <Icon name="Shield" size={16} className="text-sky-400" />
            <span className="font-medium">{t('securityGuardInfo', 'Axion OS 7.0 Axion Defender')}</span>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xl border border-white/15 px-4 py-2 rounded-2xl shadow-lg">
            <button
              onClick={() => setSleeping(true)}
              className="p-1.5 hover:bg-white/15 rounded-lg text-white/80 hover:text-white transition-colors"
              title={t('sleep', 'Sleep')}
            >
              <Icon name="Moon" size={16} />
            </button>
            <button
              onClick={() => restartOS()}
              className="p-1.5 hover:bg-white/15 rounded-lg text-white/80 hover:text-white transition-colors"
              title={t('restart', 'Restart')}
            >
              <Icon name="RotateCw" size={16} />
            </button>
            <button
              onClick={() => openRecovery('manual')}
              className="p-1.5 hover:bg-white/15 rounded-lg text-white/80 hover:text-white transition-colors"
              title={lang === 'tr' ? 'Kurtarma Menüsü (F8)' : 'Recovery Menu (F8)'}
            >
              <Icon name="LifeBuoy" size={16} />
            </button>
            <div className="w-px h-4 bg-white/20" />
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
              <Icon name="Wifi" size={15} />
              <span>10G</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-white/80">
              <Icon name="BatteryCharging" size={16} className="text-sky-400" />
              <span>100%</span>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
