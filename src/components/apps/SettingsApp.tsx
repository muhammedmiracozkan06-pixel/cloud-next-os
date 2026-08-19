import React, { useState, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { WALLPAPERS } from '../../utils/themes';
import { Icon } from '../common/Icon';
import { sounds } from '../../utils/audio';
import { SUPPORTED_LANGUAGES, getTranslation } from '../../utils/translations';
import { getSystemStorageInfo, StorageInfo } from '../../utils/storageHelper';
import { MousePointer2, AlertTriangle, RefreshCcw, Sun, Moon } from 'lucide-react';

const CURSOR_OPTIONS: Array<{
  id: 'default' | 'neon-cyan' | 'dark-stealth' | 'cyberpunk-amber' | 'emerald-matrix' | 'rose-crystal';
  nameKey: string;
  defaultName: string;
  color: string;
  borderColor: string;
}> = [
  { id: 'default', nameKey: 'cursorDefault', defaultName: 'Aero White (Modern)', color: '#ffffff', borderColor: '#000000' },
  { id: 'neon-cyan', nameKey: 'cursorCyan', defaultName: 'Neon Cyan (Glow)', color: '#06b6d4', borderColor: '#ffffff' },
  { id: 'dark-stealth', nameKey: 'cursorDark', defaultName: 'Matte Stealth (Dark)', color: '#18181b', borderColor: '#71717a' },
  { id: 'cyberpunk-amber', nameKey: 'cursorAmber', defaultName: 'Cyberpunk Gold', color: '#f59e0b', borderColor: '#000000' },
  { id: 'emerald-matrix', nameKey: 'cursorEmerald', defaultName: 'Matrix Emerald Green', color: '#10b981', borderColor: '#ffffff' },
  { id: 'rose-crystal', nameKey: 'cursorRose', defaultName: 'Crystal Rose Glass', color: '#ec4899', borderColor: '#ffffff' },
];

export const SettingsApp: React.FC = () => {
  const { settings, updateSettings, triggerSystemReset, fileSystem, addNotification } = useOS();
  const [activeNav, setActiveNav] = useState<'personalization' | 'cursor' | 'display' | 'sound' | 'storage' | 'account' | 'language' | 'about'>('personalization');
  const [customUrl, setCustomUrl] = useState(settings.customWallpaperUrl || '');

  // Reset Modal State
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetPin1, setResetPin1] = useState('');
  const [resetPin2, setResetPin2] = useState('');
  const [resetError, setResetError] = useState('');
  const [isSubmittingReset, setIsSubmittingReset] = useState(false);

  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const isLight = settings.themeMode === 'light';

  // Storage calculation
  const [storageInfo, setStorageInfo] = useState<StorageInfo>({
    usedBytes: 0,
    totalBytes: 0,
    freeBytes: 0,
    formattedUsed: '0 MB',
    formattedTotal: '0 MB',
    formattedFree: '0 MB',
    usedPercentage: 0,
    isRealQuota: false,
    fileCount: 0,
    folderCount: 0
  });

  useEffect(() => {
    let isMounted = true;
    getSystemStorageInfo(fileSystem).then((info) => {
      if (isMounted) setStorageInfo(info);
    });
    return () => { isMounted = false; };
  }, [fileSystem]);

  const handleCustomWallpaper = (e: React.FormEvent) => {
    e.preventDefault();
    if (customUrl.trim()) {
      updateSettings({ wallpaper: 'custom', customWallpaperUrl: customUrl.trim() });
      addNotification(t('wallpaperUpdated', 'Wallpaper Updated'), t('wallpaperUpdatedDesc', 'Custom wallpaper successfully applied.'), 'success', 'Image');
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setIsSubmittingReset(true);

    const result = await triggerSystemReset(resetPin1, resetPin2);
    if (!result.success) {
      setIsSubmittingReset(false);
      setResetError(t('resetPinMismatch', 'PINs do not match or are incorrect!'));
      sounds.playError();
    } else {
      setIsResetModalOpen(false);
    }
  };

  return (
    <div
      id="settings-app"
      className={`h-full flex select-none text-xs font-sans relative transition-colors ${
        isLight ? 'bg-slate-50 text-slate-800' : 'bg-zinc-950 text-zinc-100'
      }`}
    >
      {/* Left Sidebar */}
      <div
        className={`w-56 border-r p-2 space-y-1 shrink-0 transition-colors ${
          isLight ? 'bg-white/80 border-slate-200' : 'bg-zinc-900/40 border-zinc-800'
        }`}
      >
        <div className={`px-3 py-2 text-sm font-semibold flex items-center gap-2 ${isLight ? 'text-slate-800' : 'text-white'}`}>
          <Icon name="Settings" size={16} className="text-blue-500" />
          <span>{t('settingsTitle', 'Settings')}</span>
        </div>

        <button
          onClick={() => setActiveNav('personalization')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'personalization'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <Icon name="Palette" size={15} className="text-blue-500" />
          <span>{t('tabPersonalization', 'Personalization')}</span>
        </button>

        <button
          onClick={() => setActiveNav('cursor')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'cursor'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <MousePointer2 className="w-[15px] h-[15px] text-pink-500" />
          <span>{t('mouseCursor', 'Mouse Cursor Theme')}</span>
        </button>

        <button
          onClick={() => setActiveNav('display')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'display'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <Icon name="Monitor" size={15} className="text-purple-500" />
          <span>{t('tabDisplay', 'Display & Effects')}</span>
        </button>

        <button
          onClick={() => setActiveNav('language')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'language'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <Icon name="Languages" size={15} className="text-amber-500" />
          <span>{t('tabLanguage', 'Language & Region')}</span>
        </button>

        <button
          onClick={() => setActiveNav('sound')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'sound'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <Icon name="Volume2" size={15} className="text-emerald-500" />
          <span>{t('tabSound', 'Sound & Audio')}</span>
        </button>

        <button
          onClick={() => setActiveNav('storage')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'storage'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <Icon name="HardDrive" size={15} className="text-sky-500" />
          <span>{t('tabStorage', 'Storage & VFS')}</span>
        </button>

        <button
          onClick={() => setActiveNav('account')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'account'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <Icon name="Shield" size={15} className="text-rose-500" />
          <span>{t('tabSecurity', 'Security & PIN')}</span>
        </button>

        <button
          onClick={() => setActiveNav('about')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
            activeNav === 'about'
              ? isLight
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'bg-blue-600/20 text-blue-300 font-medium'
              : isLight
              ? 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
          }`}
        >
          <Icon name="Info" size={15} className="text-cyan-500" />
          <span>{t('tabAbout', 'About & Reset')}</span>
        </button>
      </div>

      {/* Right Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {/* PERSONALIZATION (WALLPAPER & THEME MODE) */}
        {activeNav === 'personalization' && (
          <div className="space-y-6">
            {/* Theme Mode Selector (Dark / Light) */}
            <div className={`p-4 rounded-2xl border transition-colors ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-900/60 border-zinc-800'
            }`}>
              <h3 className={`text-base font-semibold mb-1 ${isLight ? 'text-slate-800' : 'text-white'}`}>
                {t('themeModeLabel', 'Theme & Color Mode')}
              </h3>
              <p className={`text-xs mb-3 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                {t('setupThemeSubtitle', 'Choose between deep midnight dark mode or crisp daylight workspace.')}
              </p>

              <div className="grid grid-cols-2 gap-3">
                {/* Dark Mode */}
                <button
                  onClick={() => {
                    updateSettings({ themeMode: 'dark', wallpaper: 'elegant-dark' });
                    sounds.playClick();
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                    !isLight
                      ? 'bg-zinc-950 border-blue-500 ring-2 ring-blue-500/40 text-white shadow-md'
                      : 'bg-slate-100 border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-blue-400 shrink-0 shadow">
                    <Moon size={18} />
                  </div>
                  <div>
                    <div className="font-semibold text-xs">{t('themeDark', 'Dark Mode')}</div>
                    <div className="text-[10px] opacity-70">{t('themeDarkDesc', 'Deep contrast, sleek midnight aesthetic')}</div>
                  </div>
                  {!isLight && (
                    <div className="ml-auto w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-white">
                      <Icon name="Check" size={10} />
                    </div>
                  )}
                </button>

                {/* Light Mode */}
                <button
                  onClick={() => {
                    updateSettings({ themeMode: 'light', wallpaper: 'nordic-frost' });
                    sounds.playClick();
                  }}
                  className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                    isLight
                      ? 'bg-white border-sky-500 ring-2 ring-sky-500/40 text-slate-900 shadow-md'
                      : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0 shadow">
                    <Sun size={18} />
                  </div>
                  <div>
                    <div className="font-semibold text-xs">{t('themeLight', 'Light Mode')}</div>
                    <div className="text-[10px] opacity-70">{t('themeLightDesc', 'Bright, modern daylight workspace')}</div>
                  </div>
                  {isLight && (
                    <div className="ml-auto w-4 h-4 rounded-full bg-sky-500 flex items-center justify-center text-white">
                      <Icon name="Check" size={10} />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Desktop Wallpapers */}
            <div>
              <h3 className={`text-base font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>
                {t('desktopWallpaperTitle', 'Desktop Wallpaper')}
              </h3>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                {t('desktopWallpaperSubtitle', 'Choose a background theme for your desktop.')}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {WALLPAPERS.map((wp) => {
                const isSelected = settings.wallpaper === wp.id;
                return (
                  <button
                    key={wp.id}
                    onClick={() => {
                      updateSettings({ wallpaper: wp.id });
                      sounds.playClick();
                    }}
                    className={`group relative rounded-2xl overflow-hidden border transition-all text-left ${
                      isSelected
                        ? 'border-blue-500 ring-2 ring-blue-500/40 shadow-xl'
                        : isLight
                        ? 'border-slate-200 hover:border-slate-300 bg-white'
                        : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900'
                    }`}
                  >
                    <div className={`h-24 w-full ${wp.value} transition-transform group-hover:scale-105`} />
                    <div className={`p-2.5 flex items-center justify-between ${
                      isLight ? 'bg-white text-slate-800' : 'bg-zinc-900/90 text-zinc-200'
                    }`}>
                      <span className="font-semibold text-xs">{t(`wp_${wp.id.replace(/-/g, '_')}`, wp.name)}</span>
                      {isSelected && (
                        <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-white">
                          <Icon name="Check" size={10} />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={`p-4 rounded-2xl border ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-900/60 border-zinc-800'
            }`}>
              <h4 className={`font-semibold text-sm mb-2 ${isLight ? 'text-slate-800' : 'text-white'}`}>
                {t('customWallpaperLabel', 'Custom Wallpaper URL')}
              </h4>
              <form onSubmit={handleCustomWallpaper} className="flex gap-2">
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder={t('customWallpaperPlaceholder', 'https://example.com/wallpaper.jpg')}
                  className={`flex-1 px-3 py-2 rounded-xl text-xs focus:outline-none focus:border-blue-500 ${
                    isLight
                      ? 'bg-slate-100 border border-slate-200 text-slate-800 placeholder-slate-400'
                      : 'bg-zinc-950 border border-zinc-700 text-white placeholder-zinc-600'
                  }`}
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition shadow"
                >
                  {t('applyWallpaper', 'Apply Wallpaper')}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* CURSOR THEME */}
        {activeNav === 'cursor' && (
          <div className="space-y-6">
            <div>
              <h3 className={`text-base font-semibold flex items-center gap-2 ${isLight ? 'text-slate-800' : 'text-white'}`}>
                <MousePointer2 className="w-5 h-5 text-pink-500" />
                <span>{t('mouseCursor', 'Mouse Cursor Theme')}</span>
              </h3>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
                {t('mouseCursorDesc', 'Select custom mouse pointer styling for desktop and windows.')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CURSOR_OPTIONS.map((cur) => {
                const isSelected = (settings.cursorStyle || 'default') === cur.id;
                return (
                  <button
                    key={cur.id}
                    onClick={() => {
                      updateSettings({ cursorStyle: cur.id });
                      sounds.playClick();
                    }}
                    className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                      isSelected
                        ? 'bg-blue-600/15 border-blue-500 shadow-md ring-1 ring-blue-500/40'
                        : isLight
                        ? 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                        : 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border shadow-md"
                      style={{ backgroundColor: cur.color, borderColor: cur.borderColor }}
                    >
                      <MousePointer2
                        className="w-5 h-5"
                        style={{
                          color: cur.id === 'default' ? '#000000' : cur.id === 'dark-stealth' ? '#ffffff' : '#000000',
                          fill: cur.color
                        }}
                      />
                    </div>
                    <div>
                      <div className={`font-semibold text-sm ${isLight ? 'text-slate-800' : 'text-zinc-100'}`}>
                        {t(cur.nameKey, cur.defaultName)}
                      </div>
                      <div className={`text-[11px] font-mono ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>
                        cursor: {cur.id}
                      </div>
                    </div>
                    {isSelected && (
                      <div className="ml-auto w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white">
                        <Icon name="Check" size={12} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* DISPLAY & EFFECTS */}
        {activeNav === 'display' && (
          <div className="space-y-6">
            <div>
              <h3 className={`text-base font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('tabDisplay', 'Display & Effects')}</h3>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>Configure Liquid Glass translucency and animations.</p>
            </div>

            <div className={`p-4 rounded-2xl border space-y-4 ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-900/60 border-zinc-800'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>{t('liquidGlassToggle', 'Liquid Glass Effect')}</div>
                  <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>{t('liquidGlassDesc', 'Translucent glass styling for windows and menus.')}</div>
                </div>
                <button
                  onClick={() => updateSettings({ liquidGlass: !settings.liquidGlass })}
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    settings.liquidGlass ? 'bg-blue-600' : 'bg-zinc-400 dark:bg-zinc-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.liquidGlass ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className={`flex items-center justify-between pt-3 border-t ${isLight ? 'border-slate-200' : 'border-zinc-800'}`}>
                <div>
                  <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>{t('visualEffectsToggle', 'Fluid Animations & Effects')}</div>
                  <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>{t('visualEffectsDesc', 'Window transitions and hover animations.')}</div>
                </div>
                <button
                  onClick={() => updateSettings({ visualEffects: !settings.visualEffects })}
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    settings.visualEffects ? 'bg-blue-600' : 'bg-zinc-400 dark:bg-zinc-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.visualEffects ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* LANGUAGE */}
        {activeNav === 'language' && (
          <div className="space-y-6">
            <div>
              <h3 className={`text-base font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('systemLanguage', 'System Language')}</h3>
              <p className={`text-xs mt-1 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>{t('changeLanguage', 'Change OS interface language:')}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SUPPORTED_LANGUAGES.map((item) => {
                const isSelected = (settings.language || 'tr') === item.code;
                return (
                  <button
                    key={item.code}
                    onClick={() => {
                      updateSettings({ language: item.code });
                      addNotification(t('languageChangedNotice', 'Language Updated'), `${item.nativeName} active.`, 'success', 'Languages');
                      sounds.playClick();
                    }}
                    className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all text-left ${
                      isSelected
                        ? 'bg-blue-600/15 border-blue-500 shadow-md ring-1 ring-blue-500/40'
                        : isLight
                        ? 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                        : 'bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    <span className="text-2xl">{item.flag}</span>
                    <div>
                      <div className={`font-semibold text-sm ${isLight ? 'text-slate-800' : 'text-white'}`}>{item.nativeName}</div>
                      <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>{item.name}</div>
                    </div>
                    {isSelected && (
                      <div className="ml-auto w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white">
                        <Icon name="Check" size={12} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SOUND */}
        {activeNav === 'sound' && (
          <div className="space-y-5">
            <h3 className={`text-base font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('soundsTitle', 'Sounds and Alerts')}</h3>

            <div className={`p-4 rounded-2xl border space-y-4 ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-900/60 border-zinc-800'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>WebAudio Synth Audio</div>
                  <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>System chime, clicks, and alert tones</div>
                </div>
                <button
                  onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    settings.soundEnabled ? 'bg-blue-600' : 'bg-zinc-400 dark:bg-zinc-700'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={isLight ? 'text-slate-600' : 'text-zinc-300'}>{t('volumeLevel', 'Volume Level')}</span>
                  <span className="font-mono text-blue-500 font-semibold">%{Math.round(settings.volume * 100)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={settings.volume}
                  onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer"
                />
              </div>

              <div className="pt-2">
                <button
                  onClick={() => sounds.playStartup()}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-colors ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-800' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                  }`}
                >
                  <Icon name="Volume2" size={14} className="text-blue-500" />
                  <span>Test Startup Sound</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STORAGE */}
        {activeNav === 'storage' && (
          <div className="space-y-5">
            <h3 className={`text-base font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('storageUsageTitle', 'Actual IndexedDB Storage Usage')}</h3>

            <div className={`p-4 rounded-2xl border space-y-4 ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-900/60 border-zinc-800'
            }`}>
              <div>
                <div className="flex justify-between mb-1">
                  <span className={`font-semibold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>{t('cloudDriveName', 'Cloud Drive (C:)')} - IndexedDB</span>
                  <span className={`font-mono ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>{storageInfo.formattedUsed} / {storageInfo.formattedTotal}</span>
                </div>
                <div className={`w-full h-3 rounded-full overflow-hidden ${isLight ? 'bg-slate-200' : 'bg-zinc-800'}`}>
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.max(2, Math.min(100, storageInfo.usedPercentage))}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                <div className={`p-3 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-zinc-950 border-zinc-800'
                }`}>
                  <div className={isLight ? 'text-slate-500' : 'text-zinc-500'}>{t('totalFilesCount', 'Total Virtual Files')}</div>
                  <div className={`font-bold mt-0.5 ${isLight ? 'text-slate-800' : 'text-zinc-100'}`}>{storageInfo.fileCount} {t('itemCount', 'files')} ({storageInfo.folderCount} folders)</div>
                </div>
                <div className={`p-3 rounded-xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-zinc-950 border-zinc-800'
                }`}>
                  <div className={isLight ? 'text-slate-500' : 'text-zinc-500'}>{t('freeLabel', 'Free Storage')}</div>
                  <div className="font-bold text-emerald-500 mt-0.5">{storageInfo.formattedFree}</div>
                </div>
              </div>

              <div className={`pt-3 border-t flex items-center justify-between ${isLight ? 'border-slate-200' : 'border-zinc-800'}`}>
                <div>
                  <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>{t('resetStorage', 'Reset System (Factory Reset)')}</div>
                  <div className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-500'}`}>{t('resetStorageDesc', 'Wipes user files, settings and restarts setup.')}</div>
                </div>
                <button
                  onClick={() => setIsResetModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-500 hover:text-white font-semibold text-xs transition flex items-center gap-2"
                >
                  <RefreshCcw size={14} />
                  <span>{t('resetStorage', 'Reset System')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ACCOUNT & PIN */}
        {activeNav === 'account' && (
          <div className="space-y-5">
            <h3 className={`text-base font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('tabSecurity', 'Security & PIN')}</h3>

            <div className={`p-4 rounded-2xl border space-y-4 ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-900/60 border-zinc-800'
            }`}>
              <div>
                <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>{t('usernameLabel', 'Username:')}</label>
                <input
                  type="text"
                  value={settings.username}
                  onChange={(e) => updateSettings({ username: e.target.value })}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs focus:outline-none focus:border-blue-500 ${
                    isLight ? 'bg-slate-50 border border-slate-200 text-slate-800' : 'bg-zinc-950 border border-zinc-700 text-white'
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={`text-xs ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>{t('passwordLabel', 'PIN / Password (Optional):')}</label>
                  {settings.lockPin && (
                    <button
                      onClick={() => {
                        updateSettings({ lockPin: '' });
                        addNotification('PIN Removed', 'System can now be unlocked without password.', 'info', 'Unlock');
                      }}
                      className="text-[11px] text-rose-500 hover:underline"
                    >
                      Remove PIN
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  maxLength={8}
                  value={settings.lockPin || ''}
                  onChange={(e) => updateSettings({ lockPin: e.target.value })}
                  placeholder={t('passwordPlaceholder', 'Leave empty for passwordless account')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono focus:outline-none focus:border-blue-500 ${
                    isLight ? 'bg-slate-50 border border-slate-200 text-slate-800' : 'bg-zinc-950 border border-zinc-700 text-white'
                  }`}
                />
              </div>
            </div>
          </div>
        )}

        {/* ABOUT & SYSTEM RESET */}
        {activeNav === 'about' && (
          <div className="space-y-5">
            <h3 className={`text-base font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('aboutOSTitle', 'Cloud next OS 7.0 Enterprise')}</h3>

            <div className={`p-4 rounded-2xl border space-y-3 ${
              isLight ? 'bg-white border-slate-200 shadow-sm' : 'bg-zinc-900/60 border-zinc-800'
            }`}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                  <Icon name="Cloud" size={26} />
                </div>
                <div>
                  <h4 className={`font-bold text-sm ${isLight ? 'text-slate-800' : 'text-white'}`}>Cloud next OS 7.0</h4>
                  <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>Enterprise Cloud Edition x64</p>
                </div>
              </div>

              <div className={`divide-y text-xs ${isLight ? 'divide-slate-200 text-slate-600' : 'divide-zinc-800 text-zinc-300'}`}>
                <div className="py-2 flex justify-between">
                  <span className={isLight ? 'text-slate-500' : 'text-zinc-500'}>Version:</span>
                  <span className="font-mono">7.0.0 (Build 22631.7000)</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className={isLight ? 'text-slate-500' : 'text-zinc-500'}>Security Engine:</span>
                  <span className="font-mono text-emerald-500">NextDefender Active Guard</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className={isLight ? 'text-slate-500' : 'text-zinc-500'}>Storage Architecture:</span>
                  <span className="font-mono">IndexedDB Persistent NVMe VFS</span>
                </div>
                <div className="py-2 flex justify-between">
                  <span className={isLight ? 'text-slate-500' : 'text-zinc-500'}>Graphics & Engine:</span>
                  <span className="font-mono">Liquid Glass + WebGPU Motion Core</span>
                </div>
              </div>

              <div className={`pt-4 border-t flex gap-2 ${isLight ? 'border-slate-200' : 'border-zinc-800'}`}>
                <button
                  onClick={() => setIsResetModalOpen(true)}
                  className="flex-1 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600 border border-rose-500/40 text-rose-500 hover:text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow"
                >
                  <RefreshCcw size={14} />
                  <span>{t('resetStorage', 'Reset System (Factory Reset)')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reset Confirmation Modal */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
          <div className={`w-full max-w-md border rounded-2xl shadow-2xl p-6 ${
            isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-zinc-900 border-zinc-700 text-zinc-100'
          }`}>
            <div className="flex items-center gap-3 mb-4 text-rose-500">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h4 className={`font-bold text-base ${isLight ? 'text-slate-800' : 'text-white'}`}>{t('resetModalTitle', 'Reset System (Security Verification)')}</h4>
                <p className={`text-[11px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>Cloud next OS 7.0</p>
              </div>
            </div>

            <p className={`text-xs mb-4 leading-relaxed ${isLight ? 'text-slate-600' : 'text-zinc-300'}`}>
              {t('resetModalDesc', 'This will revert Cloud next OS to factory defaults. Please confirm your PIN twice for security:')}
            </p>

            {resetError && (
              <div className="mb-4 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-400 text-xs flex items-center gap-2">
                <AlertTriangle size={14} className="shrink-0" />
                <span>{resetError}</span>
              </div>
            )}

            <form onSubmit={handleResetSubmit} className="space-y-3">
              <div>
                <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>{t('resetPin1', 'PIN / Password:')}</label>
                <input
                  type="password"
                  required={Boolean(settings.lockPin)}
                  value={resetPin1}
                  onChange={(e) => setResetPin1(e.target.value)}
                  placeholder={settings.lockPin ? '••••' : 'Leave blank if no PIN'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono focus:outline-none focus:border-rose-500 ${
                    isLight ? 'bg-slate-50 border border-slate-200 text-slate-800' : 'bg-zinc-950 border border-zinc-700 text-white'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-xs mb-1 ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>{t('resetPin2', 'Confirm PIN / Password:')}</label>
                <input
                  type="password"
                  required={Boolean(settings.lockPin)}
                  value={resetPin2}
                  onChange={(e) => setResetPin2(e.target.value)}
                  placeholder={settings.lockPin ? '••••' : 'Leave blank if no PIN'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono focus:outline-none focus:border-rose-500 ${
                    isLight ? 'bg-slate-50 border border-slate-200 text-slate-800' : 'bg-zinc-950 border border-zinc-700 text-white'
                  }`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  disabled={isSubmittingReset}
                  onClick={() => {
                    setIsResetModalOpen(false);
                    setResetError('');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition ${
                    isLight ? 'bg-slate-100 hover:bg-slate-200 text-slate-700' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  }`}
                >
                  {t('cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReset}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shadow-lg transition flex items-center gap-2"
                >
                  {isSubmittingReset && <RefreshCcw size={13} className="animate-spin" />}
                  <span>{t('confirmResetBtn', 'Confirm Reset & Restart')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
