import React from 'react';
import { useOS } from '../context/OSContext';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { getTranslation } from '../utils/translations';

export const ControlCenter: React.FC = () => {
  const { isControlCenterOpen, setIsControlCenterOpen, settings, updateSettings, openWindow } = useOS();
  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const isLight = settings.themeMode === 'light';

  if (!isControlCenterOpen) return null;

  const toggleTheme = () => {
    updateSettings({
      themeMode: isLight ? 'dark' : 'light',
      wallpaper: isLight ? 'elegant-dark' : 'nordic-frost'
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        id="control-center-panel"
        initial={{ opacity: 0, y: 15, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 15, scale: 0.96 }}
        transition={{ duration: 0.15 }}
        className={`fixed bottom-14 right-4 z-[9999] w-80 backdrop-blur-3xl border rounded-3xl shadow-2xl p-4 select-none text-xs space-y-4 transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200/90 text-slate-800 shadow-slate-900/15'
            : 'bg-zinc-900/95 border-zinc-800/90 text-zinc-100 shadow-black/80'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className={`font-bold text-sm ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>
            {t('quickControls', 'Quick Settings')}
          </span>
          <button
            onClick={() => setIsControlCenterOpen(false)}
            className={`p-1.5 rounded-xl transition-colors ${
              isLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-zinc-800 text-zinc-400'
            }`}
          >
            <Icon name="X" size={15} />
          </button>
        </div>

        {/* Quick Toggles Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Theme Mode Toggle (Dark / Light) */}
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all ${
              isLight
                ? 'bg-sky-500/15 border-sky-400/50 shadow-sm'
                : 'bg-indigo-500/20 border-indigo-500/40 shadow-sm'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow ${
              isLight ? 'bg-sky-500' : 'bg-indigo-600'
            }`}>
              <Icon name={isLight ? 'Sun' : 'Moon'} size={16} />
            </div>
            <div>
              <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>
                {isLight ? t('themeLight', 'Light') : t('themeDark', 'Dark')}
              </div>
              <div className={`text-[10px] ${isLight ? 'text-sky-600' : 'text-indigo-300'}`}>
                {t('themeModeLabel', 'Theme')}
              </div>
            </div>
          </button>

          {/* Wi-Fi */}
          <button className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-colors ${
            isLight ? 'bg-blue-500/10 border-blue-400/40' : 'bg-blue-500/20 border-blue-500/40'
          }`}>
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow">
              <Icon name="Wifi" size={16} />
            </div>
            <div>
              <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>Wi-Fi 6E</div>
              <div className={`text-[10px] ${isLight ? 'text-blue-600' : 'text-blue-300'}`}>CloudNet_5G</div>
            </div>
          </button>

          {/* Night Light */}
          <button
            onClick={() => updateSettings({ blueLightFilter: !settings.blueLightFilter })}
            className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-colors ${
              settings.blueLightFilter
                ? 'bg-amber-500/20 border-amber-500/40'
                : isLight
                ? 'bg-slate-100 border-slate-200 hover:bg-slate-200'
                : 'bg-zinc-800/80 border-zinc-700/60 hover:bg-zinc-800'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow ${
              settings.blueLightFilter ? 'bg-amber-500' : isLight ? 'bg-slate-400' : 'bg-zinc-700'
            }`}>
              <Icon name="Eye" size={16} />
            </div>
            <div>
              <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('nightLight', 'Night Light')}</div>
              <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                {settings.blueLightFilter ? t('enabled', 'On') : t('disabled', 'Off')}
              </div>
            </div>
          </button>

          {/* Sound Mute Toggle */}
          <button
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-colors ${
              settings.soundEnabled
                ? 'bg-emerald-500/20 border-emerald-500/40'
                : isLight
                ? 'bg-slate-100 border-slate-200 hover:bg-slate-200'
                : 'bg-zinc-800/80 border-zinc-700/60 hover:bg-zinc-800'
            }`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow ${
              settings.soundEnabled ? 'bg-emerald-500' : isLight ? 'bg-slate-400' : 'bg-zinc-700'
            }`}>
              <Icon name={settings.soundEnabled ? 'Volume2' : 'VolumeX'} size={16} />
            </div>
            <div>
              <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('sound', 'Sound')}</div>
              <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                {settings.soundEnabled ? t('enabled', 'On') : t('muted', 'Muted')}
              </div>
            </div>
          </button>
        </div>

        {/* Brightness Slider */}
        <div className={`space-y-1.5 p-3 rounded-2xl border transition-colors ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-zinc-950/70 border-zinc-800'
        }`}>
          <div className={`flex items-center justify-between text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
            <span className="flex items-center gap-1.5">
              <Icon name="Sun" size={14} className="text-amber-500" />
              <span>{t('brightness', 'Brightness')}</span>
            </span>
            <span className="font-mono font-semibold">100%</span>
          </div>
          <input
            type="range"
            min="20"
            max="100"
            defaultValue="100"
            className="w-full accent-blue-500 h-1.5 rounded-lg cursor-pointer bg-slate-300 dark:bg-zinc-800"
          />
        </div>

        {/* Volume Slider */}
        <div className={`space-y-1.5 p-3 rounded-2xl border transition-colors ${
          isLight ? 'bg-slate-50 border-slate-200' : 'bg-zinc-950/70 border-zinc-800'
        }`}>
          <div className={`flex items-center justify-between text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
            <span className="flex items-center gap-1.5">
              <Icon name="Volume2" size={14} className="text-blue-500" />
              <span>{t('volume', 'Volume')}</span>
            </span>
            <span className="font-mono font-semibold">{settings.soundEnabled ? '80%' : '0%'}</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            defaultValue={settings.soundEnabled ? 80 : 0}
            className="w-full accent-blue-500 h-1.5 rounded-lg cursor-pointer bg-slate-300 dark:bg-zinc-800"
          />
        </div>

        {/* Footer Quick Settings Button */}
        <div className={`pt-2 border-t flex items-center justify-between ${isLight ? 'border-slate-200' : 'border-zinc-800'}`}>
          <div className={`flex items-center gap-2 text-[11px] ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
            <Icon name="BatteryCharging" size={15} className="text-emerald-500" />
            <span>100% ({t('batteryPluggedIn', 'Plugged in')})</span>
          </div>
          <button
            onClick={() => {
              setIsControlCenterOpen(false);
              openWindow('settings');
            }}
            className={`p-2 rounded-xl transition-colors ${
              isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
            title={t('allSettings', 'All Settings')}
          >
            <Icon name="Settings" size={16} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
