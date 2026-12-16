import React, { useState } from 'react';
import { useOS } from '../../context/OSContext';
import { getLocalizedAppsList } from '../../utils/appsList';
import { Icon } from '../common/Icon';
import { AppIcon } from '../common/AppIcon';
import { motion, AnimatePresence } from 'motion/react';
import { getTranslation } from '../../utils/translations';

export const StartMenu: React.FC = () => {
  const {
    isStartMenuOpen,
    setIsStartMenuOpen,
    openWindow,
    fileSystem,
    settings,
    lockScreen,
    setSleeping,
    restartOS
  } = useOS();

  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const localizedApps = getLocalizedAppsList(lang);
  const isLight = settings.themeMode === 'light';

  const [search, setSearch] = useState('');
  const [showPowerMenu, setShowPowerMenu] = useState(false);
  const [viewMode, setViewMode] = useState<'pinned' | 'all'>('pinned');

  if (!isStartMenuOpen) return null;

  const filteredApps = localizedApps.filter(
    (app) =>
      app.name.toLowerCase().includes(search.toLowerCase()) ||
      app.description.toLowerCase().includes(search.toLowerCase())
  );

  const recentFiles = fileSystem.filter((f) => f.type === 'file').slice(0, 6);

  const handleAppClick = (appId: string) => {
    openWindow(appId);
    setIsStartMenuOpen(false);
  };

  return (
    <AnimatePresence>
      <motion.div
        id="start-menu-panel"
        initial={{ opacity: 0, y: 15, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 15, scale: 0.96 }}
        transition={{ duration: 0.15 }}
        style={{
          left: settings.taskbarAlignment === 'center' ? 'calc(50% - 280px)' : '12px'
        }}
        className={`fixed bottom-14 z-[9999] w-[560px] h-[580px] backdrop-blur-3xl border rounded-3xl shadow-2xl flex flex-col overflow-hidden select-none text-xs transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200/90 text-slate-800 shadow-slate-900/15'
            : 'bg-zinc-900/95 border-zinc-800/90 text-zinc-100 shadow-black/80'
        }`}
      >
        {/* Search Bar */}
        <div className="p-4 pb-2">
          <div className="relative">
            <Icon name="Search" size={16} className={`absolute left-3.5 top-3 ${isLight ? 'text-slate-400' : 'text-zinc-400'}`} />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder', 'Type here to search...')}
              className={`w-full pl-10 pr-4 py-2.5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner transition-colors ${
                isLight
                  ? 'bg-slate-100 border border-slate-200 text-slate-800 placeholder-slate-400'
                  : 'bg-zinc-950/80 border border-zinc-800 text-zinc-100 placeholder-zinc-500'
              }`}
            />
          </div>
        </div>

        {/* Apps Section */}
        <div className="flex-1 px-5 py-2 overflow-y-auto">
          {search.trim() ? (
            <div>
              <div className={`text-[11px] font-semibold uppercase tracking-wider mb-2 ${isLight ? 'text-slate-400' : 'text-zinc-400'}`}>
                {t('searchResults', 'Search Results')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {filteredApps.map((app) => (
                  <button
                    key={app.id}
                    onClick={() => handleAppClick(app.id)}
                    className={`flex items-center gap-3 p-2.5 rounded-2xl border transition-all text-left group ${
                      isLight
                        ? 'bg-slate-50 hover:bg-white border-slate-200 hover:shadow-md hover:border-sky-400'
                        : 'bg-zinc-950/50 hover:bg-zinc-800/80 border-zinc-800/80 hover:border-blue-500/40'
                    }`}
                  >
                    <div className="group-hover:scale-105 transition-transform shrink-0">
                      <AppIcon appId={app.id} size={36} />
                    </div>
                    <div className="flex-1 truncate">
                      <div className={`font-semibold text-xs ${isLight ? 'text-slate-800' : 'text-zinc-100'}`}>{app.name}</div>
                      <div className={`text-[10px] truncate ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>{app.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Pinned Header & Toggle */}
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-semibold uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-zinc-400'}`}>
                  {viewMode === 'pinned' ? t('pinnedApps', 'Pinned') : t('allApps', 'All Apps')}
                </span>
                <button
                  onClick={() => setViewMode((v) => (v === 'pinned' ? 'all' : 'pinned'))}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-medium transition-colors ${
                    isLight
                      ? 'bg-slate-100 hover:bg-slate-200 text-blue-600'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-blue-400'
                  }`}
                >
                  {viewMode === 'pinned' ? t('all', 'All') : t('pinned', 'Pinned')}
                </button>
              </div>

              {/* Pinned Grid */}
              {viewMode === 'pinned' ? (
                <div className="grid grid-cols-4 gap-3">
                  {localizedApps.map((app) => (
                    <button
                      key={app.id}
                      onClick={() => handleAppClick(app.id)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-2xl transition-all text-center group ${
                        isLight ? 'hover:bg-slate-100/90' : 'hover:bg-zinc-800/60'
                      }`}
                    >
                      <div className="mb-1.5 transition-transform group-hover:scale-110 drop-shadow-md">
                        <AppIcon appId={app.id} size={42} />
                      </div>
                      <span className={`text-xs font-medium truncate w-full ${isLight ? 'text-slate-700' : 'text-zinc-200'}`}>
                        {app.name}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-1">
                  {localizedApps.map((app) => (
                    <button
                      key={app.id}
                      onClick={() => handleAppClick(app.id)}
                      className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors ${
                        isLight ? 'hover:bg-slate-100' : 'hover:bg-zinc-800/80'
                      }`}
                    >
                      <AppIcon appId={app.id} size={28} />
                      <div>
                        <div className={`font-semibold ${isLight ? 'text-slate-800' : 'text-zinc-100'}`}>{app.name}</div>
                        <div className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>{app.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Recommended / Recent Files */}
              <div className={`pt-3 border-t ${isLight ? 'border-slate-200' : 'border-zinc-800'}`}>
                <div className={`text-[11px] font-semibold uppercase tracking-wider mb-2 ${isLight ? 'text-slate-400' : 'text-zinc-400'}`}>
                  {t('recentFiles', 'Recent Files')}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {recentFiles.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => {
                        openWindow('notepad', { fileId: file.id, initialContent: file.content, fileName: file.name }, `${file.name} - AxionPad`);
                        setIsStartMenuOpen(false);
                      }}
                      className={`flex items-center gap-2.5 p-2 rounded-xl text-left transition-all border ${
                        isLight
                          ? 'bg-slate-50 hover:bg-white border-slate-200 hover:shadow-sm'
                          : 'bg-zinc-950/50 hover:bg-zinc-800 border-zinc-800/80'
                      }`}
                    >
                      <AppIcon fileExt={file.name.split('.').pop()} size={28} />
                      <div className="truncate">
                        <div className={`font-medium text-xs truncate ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>{file.name}</div>
                        <div className={`text-[10px] ${isLight ? 'text-slate-400' : 'text-zinc-500'}`}>{t('desktopDocuments', 'Desktop / Documents')}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer User & Power */}
        <div
          className={`p-3.5 border-t flex items-center justify-between transition-colors ${
            isLight
              ? 'bg-slate-100/90 border-slate-200 text-slate-800'
              : 'bg-zinc-950/85 border-zinc-800 text-zinc-100'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow">
              {(settings.username || 'A').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className={`font-semibold text-xs ${isLight ? 'text-slate-800' : 'text-zinc-100'}`}>
                {settings.username || 'Administrator'}
              </div>
              <div className="text-[10px] text-emerald-500 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                Cloud Administrator
              </div>
            </div>
          </div>

          {/* Power Menu Button & Popup */}
          <div className="relative">
            <button
              onClick={() => setShowPowerMenu(!showPowerMenu)}
              className={`p-2 rounded-xl transition-colors ${
                isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-zinc-800 text-zinc-400'
              }`}
              title={t('powerOptions', 'Power')}
            >
              <Icon name="Power" size={18} className="text-rose-500" />
            </button>

            {showPowerMenu && (
              <div
                className={`absolute right-0 bottom-12 w-48 border rounded-2xl p-1.5 shadow-2xl space-y-0.5 z-50 ${
                  isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-zinc-900 border-zinc-800 text-zinc-200'
                }`}
              >
                <button
                  onClick={() => {
                    lockScreen();
                    setIsStartMenuOpen(false);
                    setShowPowerMenu(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left ${
                    isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-zinc-800 text-zinc-200'
                  }`}
                >
                  <Icon name="Lock" size={14} className="text-amber-500" />
                  <span>{t('lock', 'Lock')}</span>
                </button>
                <button
                  onClick={() => {
                    setSleeping(true);
                    setIsStartMenuOpen(false);
                    setShowPowerMenu(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left ${
                    isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-zinc-800 text-zinc-200'
                  }`}
                >
                  <Icon name="Moon" size={14} className="text-purple-500" />
                  <span>{t('sleep', 'Sleep')}</span>
                </button>
                <button
                  onClick={() => {
                    restartOS();
                    setIsStartMenuOpen(false);
                    setShowPowerMenu(false);
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left ${
                    isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-zinc-800 text-zinc-200'
                  }`}
                >
                  <Icon name="RotateCw" size={14} className="text-blue-500" />
                  <span>{t('restart', 'Restart')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
