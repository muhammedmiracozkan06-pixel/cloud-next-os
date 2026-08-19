import React, { useState, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { getLocalizedAppsList } from '../../utils/appsList';
import { Icon } from '../common/Icon';
import { AppIcon } from '../common/AppIcon';
import { getTranslation } from '../../utils/translations';

export const Taskbar: React.FC = () => {
  const {
    windows,
    activeWindowId,
    focusWindow,
    minimizeWindow,
    closeWindow,
    openWindow,
    minimizeAll,
    isStartMenuOpen,
    setIsStartMenuOpen,
    isControlCenterOpen,
    setIsControlCenterOpen,
    isCalendarOpen,
    setIsCalendarOpen,
    isNotificationCenterOpen,
    setIsNotificationCenterOpen,
    notifications,
    showContextMenu,
    settings,
    updateSettings
  } = useOS();

  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const localizedApps = getLocalizedAppsList(lang);
  const isLight = settings.themeMode === 'light';

  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  // Clock timer
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      const locale = lang === 'tr' ? 'tr-TR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-US';
      setDateStr(now.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [lang]);

  const pinnedApps = localizedApps.filter((a) => a.pinnedToTaskbar);

  // Group running windows
  const runningAppIds = new Set(windows.map((w) => w.appId));

  const handleTaskbarIconClick = (appId: string) => {
    const runningWins = windows.filter((w) => w.appId === appId);
    if (runningWins.length === 0) {
      openWindow(appId);
    } else if (runningWins.length === 1) {
      const target = runningWins[0];
      if (activeWindowId === target.id && !target.isMinimized) {
        minimizeWindow(target.id);
      } else {
        focusWindow(target.id);
      }
    } else {
      // If multiple, focus first non-active or top
      const nextWin = runningWins.find((w) => w.id !== activeWindowId) || runningWins[0];
      focusWindow(nextWin.id);
    }
  };

  const handleTaskbarIconContextMenu = (e: React.MouseEvent, appId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const appWins = windows.filter((w) => w.appId === appId);

    showContextMenu(e.clientX, e.clientY - 120, [
      {
        id: 'open_new',
        label: appWins.length > 0 ? t('openNewWindow', 'Open New Window') : t('open', 'Open'),
        icon: 'Play',
        action: () => openWindow(appId)
      },
      ...(appWins.length > 0
        ? [
            { id: 'div1', label: '', divider: true },
            {
              id: 'close_all',
              label: t('closeAllWindows', 'Close All Windows'),
              icon: 'X',
              danger: true,
              action: () => appWins.forEach((w) => closeWindow(w.id))
            }
          ]
        : [])
    ]);
  };

  const handleTaskbarContextMenu = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.taskbar-button')) return;
    e.preventDefault();

    showContextMenu(e.clientX, e.clientY - 130, [
      {
        id: 'toggle_theme',
        label: `${t('themeModeLabel', 'Theme')}: ${isLight ? t('themeDark', 'Dark') : t('themeLight', 'Light')}`,
        icon: isLight ? 'Moon' : 'Sun',
        action: () =>
          updateSettings({
            themeMode: isLight ? 'dark' : 'light',
            wallpaper: isLight ? 'elegant-dark' : 'nordic-frost'
          })
      },
      {
        id: 'taskmgr',
        label: `${t('app_taskmgr_name', 'Task Manager')} (taskmgr)`,
        icon: 'Activity',
        shortcut: 'Ctrl+Shift+Esc',
        action: () => openWindow('taskmgr')
      },
      {
        id: 'show_desktop',
        label: t('showDesktop', 'Show Desktop'),
        icon: 'Monitor',
        action: () => minimizeAll()
      },
      { id: 'div1', label: '', divider: true },
      {
        id: 'taskbar_settings',
        label: t('taskbarSettings', 'Taskbar Settings'),
        icon: 'Settings',
        action: () => openWindow('settings')
      }
    ]);
  };

  return (
    <div
      id="cloud-next-taskbar"
      onContextMenu={handleTaskbarContextMenu}
      className={`fixed bottom-0 left-0 right-0 h-12 z-[99990] backdrop-blur-2xl border-t flex items-center justify-between px-3 select-none text-xs shadow-2xl transition-colors ${
        isLight
          ? 'bg-white/85 border-slate-200/90 text-slate-800 shadow-slate-900/10'
          : 'bg-zinc-950/85 border-zinc-800/80 text-zinc-100 shadow-black/80'
      }`}
    >
      {/* Left side start / search button */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setIsStartMenuOpen((prev) => !prev)}
          className={`taskbar-button flex items-center justify-center w-10 h-10 rounded-xl transition-all ${
            isStartMenuOpen
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30 ring-1 ring-blue-400/40'
              : isLight
              ? 'hover:bg-slate-200/80 text-blue-600'
              : 'hover:bg-zinc-800/90 text-blue-400 hover:text-blue-300'
          }`}
          title={`${t('start', 'Start')} (Win)`}
        >
          <Icon name="Cloud" size={22} />
        </button>

        {/* Search Input in Taskbar */}
        <button
          onClick={() => setIsStartMenuOpen(true)}
          className={`taskbar-button hidden sm:flex items-center gap-2 px-3 py-1.5 border rounded-xl text-xs transition-colors ${
            isLight
              ? 'bg-slate-100/90 hover:bg-slate-200 border-slate-200 text-slate-500'
              : 'bg-zinc-900/90 hover:bg-zinc-800 border-zinc-800 text-zinc-400'
          }`}
        >
          <Icon name="Search" size={14} />
          <span className="text-[11px]">{t('searchPlaceholder', 'Type here to search...')}</span>
        </button>
      </div>

      {/* Center Apps List */}
      <div
        className={`flex items-center gap-1.5 ${
          settings.taskbarAlignment === 'center' ? 'absolute left-1/2 -translate-x-1/2' : ''
        }`}
      >
        {/* Pinned & Open Applications with Rich Colorful AppIcon */}
        {pinnedApps.map((app) => {
          const isRunning = runningAppIds.has(app.id);
          const appWins = windows.filter((w) => w.appId === app.id);
          const isFocused = appWins.some((w) => w.id === activeWindowId && !w.isMinimized);

          return (
            <button
              key={app.id}
              id={`taskbar-app-${app.id}`}
              onClick={() => handleTaskbarIconClick(app.id)}
              onContextMenu={(e) => handleTaskbarIconContextMenu(e, app.id)}
              className={`taskbar-button relative flex items-center justify-center w-10 h-10 rounded-xl transition-all group ${
                isFocused
                  ? isLight
                    ? 'bg-sky-500/20 shadow-sm border border-sky-400/50'
                    : 'bg-blue-600/25 text-white shadow-sm border border-blue-500/40'
                  : isRunning
                  ? isLight
                    ? 'bg-slate-200/80 hover:bg-slate-300'
                    : 'bg-zinc-900/80 hover:bg-zinc-800/90'
                  : isLight
                  ? 'hover:bg-slate-200/60'
                  : 'hover:bg-zinc-900/60'
              }`}
              title={app.name}
            >
              <div className="group-hover:scale-105 transition-transform">
                <AppIcon appId={app.id} size={24} />
              </div>

              {/* Running Status Dot / Bar */}
              {isRunning && (
                <div
                  className={`absolute bottom-0.5 h-1 rounded-full transition-all ${
                    isFocused
                      ? 'w-4 bg-blue-500 shadow-sm shadow-blue-400'
                      : isLight
                      ? 'w-1.5 bg-slate-400'
                      : 'w-1.5 bg-zinc-400'
                  }`}
                />
              )}
            </button>
          );
        })}

        {/* Non-pinned running windows */}
        {windows
          .filter((w) => !pinnedApps.some((p) => p.id === w.appId))
          .map((win) => {
            const isFocused = activeWindowId === win.id && !win.isMinimized;
            return (
              <button
                key={win.id}
                onClick={() => {
                  if (isFocused) minimizeWindow(win.id);
                  else focusWindow(win.id);
                }}
                className={`taskbar-button relative flex items-center justify-center w-10 h-10 rounded-xl transition-all ${
                  isFocused
                    ? isLight
                      ? 'bg-sky-500/20 shadow-sm border border-sky-400/50'
                      : 'bg-blue-600/25 text-white shadow-sm border border-blue-500/40'
                    : isLight
                    ? 'bg-slate-200/80 hover:bg-slate-300'
                    : 'bg-zinc-900/80 hover:bg-zinc-800/90'
                }`}
                title={win.title}
              >
                <AppIcon appId={win.appId} size={24} />
                <div
                  className={`absolute bottom-0.5 h-1 rounded-full ${
                    isFocused ? 'w-4 bg-blue-500 shadow-sm' : isLight ? 'w-1.5 bg-slate-400' : 'w-1.5 bg-zinc-400'
                  }`}
                />
              </button>
            );
          })}
      </div>

      {/* Right System Tray */}
      <div className="flex items-center gap-1">
        {/* Quick Controls Pill (WiFi, Volume, Battery) */}
        <button
          onClick={() => setIsControlCenterOpen((prev) => !prev)}
          className={`taskbar-button flex items-center gap-2 px-2.5 py-1.5 rounded-xl transition-colors ${
            isControlCenterOpen
              ? 'bg-blue-500/20 text-blue-500 border border-blue-500/30'
              : isLight
              ? 'hover:bg-slate-200 text-slate-700'
              : 'hover:bg-zinc-800 text-zinc-300'
          }`}
          title={t('quickControls', 'Quick Settings')}
        >
          <Icon name="Wifi" size={14} className="text-blue-500" />
          <Icon name={settings.soundEnabled ? 'Volume2' : 'VolumeX'} size={14} />
          <Icon name="BatteryCharging" size={14} className="text-emerald-500" />
        </button>

        {/* Clock & Calendar */}
        <button
          onClick={() => setIsCalendarOpen((prev) => !prev)}
          className={`taskbar-button flex flex-col items-end px-2.5 py-1 rounded-xl transition-colors ${
            isCalendarOpen
              ? 'bg-blue-500/20 text-blue-500 border border-blue-500/30'
              : isLight
              ? 'hover:bg-slate-200 text-slate-800'
              : 'hover:bg-zinc-800 text-zinc-200'
          }`}
          title={t('dateTimeTitle', 'Date & Time')}
        >
          <span className="text-xs font-semibold leading-none">{timeStr}</span>
          <span className={`text-[10px] leading-none mt-0.5 ${isLight ? 'text-slate-500' : 'text-zinc-400'}`}>
            {dateStr}
          </span>
        </button>

        {/* Notifications Icon Button */}
        <button
          onClick={() => setIsNotificationCenterOpen((prev) => !prev)}
          className={`taskbar-button relative flex items-center justify-center w-8 h-8 rounded-xl transition-colors ${
            isNotificationCenterOpen
              ? 'bg-blue-500/20 text-blue-500 border border-blue-500/30'
              : isLight
              ? 'hover:bg-slate-200 text-slate-700'
              : 'hover:bg-zinc-800 text-zinc-300'
          }`}
          title={t('notifications', 'Notifications')}
        >
          <Icon name="Bell" size={14} />
          {notifications.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 ring-2 ring-zinc-950" />
          )}
        </button>

        {/* Peek Desktop Strip */}
        <div
          onClick={minimizeAll}
          className={`w-1.5 h-6 ml-1 rounded cursor-pointer transition-colors ${
            isLight ? 'bg-slate-300 hover:bg-blue-500' : 'bg-zinc-700/40 hover:bg-blue-500/80'
          }`}
          title={t('showDesktop', 'Show Desktop')}
        />
      </div>
    </div>
  );
};
