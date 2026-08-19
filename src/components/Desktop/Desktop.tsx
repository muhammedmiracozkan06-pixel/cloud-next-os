import React, { useState, useRef } from 'react';
import { useOS } from '../../context/OSContext';
import { getLocalizedAppsList } from '../../utils/appsList';
import { WALLPAPERS } from '../../utils/themes';
import { Icon } from '../common/Icon';
import { AppIcon } from '../common/AppIcon';
import { FSItem } from '../../types';
import { getTranslation } from '../../utils/translations';

export const Desktop: React.FC = () => {
  const {
    openWindow,
    fileSystem,
    createFolder,
    createFile,
    deleteFSItem,
    showContextMenu,
    settings,
    updateSettings,
    stickyNotes,
    updateStickyNote,
    deleteStickyNote,
    addStickyNote
  } = useOS();

  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const localizedAppsList = getLocalizedAppsList(lang);
  const isLight = settings.themeMode === 'light';

  const [selectedDesktopId, setSelectedDesktopId] = useState<string | null>(null);

  // Marquee selection box
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectBox, setSelectBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const selectStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Get current wallpaper style
  const currentWallpaper = WALLPAPERS.find((w) => w.id === settings.wallpaper);
  const wallpaperBackground =
    settings.wallpaper === 'custom' && settings.customWallpaperUrl
      ? `url("${settings.customWallpaperUrl}") center/cover no-repeat`
      : currentWallpaper?.value || (isLight ? WALLPAPERS[5].value : WALLPAPERS[0].value);

  // Get desktop files from VFS
  const desktopFolder = fileSystem.find((f) => f.id === 'desktop');
  const desktopFiles = fileSystem.filter((f) => f.parentId === desktopFolder?.id);

  // Selection Marquee Mouse Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.desktop-interactive')) return;
    if (e.button !== 0) return; // Only left click

    setSelectedDesktopId(null);
    setIsSelecting(true);
    selectStart.current = { x: e.clientX, y: e.clientY };
    setSelectBox({ x: e.clientX, y: e.clientY, width: 0, height: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isSelecting) return;
    const currentX = e.clientX;
    const currentY = e.clientY;
    const x = Math.min(selectStart.current.x, currentX);
    const y = Math.min(selectStart.current.y, currentY);
    const width = Math.abs(currentX - selectStart.current.x);
    const height = Math.abs(currentY - selectStart.current.y);

    setSelectBox({ x, y, width, height });
  };

  const handleMouseUp = () => {
    setIsSelecting(false);
    setSelectBox(null);
  };

  // Right-click Context Menu on Desktop
  const handleDesktopContextMenu = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.desktop-interactive')) return;
    e.preventDefault();

    showContextMenu(e.clientX, e.clientY, [
      {
        id: 'view',
        label: t('view', 'View'),
        icon: 'Eye',
        submenu: [
          {
            id: 'toggle_icons',
            label: settings.showDesktopIcons ? t('hideDesktopIcons', 'Hide Desktop Icons') : t('showDesktopIcons', 'Show Desktop Icons'),
            icon: 'Grid',
            action: () => updateSettings({ showDesktopIcons: !settings.showDesktopIcons })
          }
        ]
      },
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
        id: 'refresh',
        label: t('refresh', 'Refresh'),
        icon: 'RotateCw',
        shortcut: 'F5',
        action: () => {}
      },
      { id: 'div1', label: '', divider: true },
      {
        id: 'new',
        label: t('new', 'New'),
        icon: 'Plus',
        submenu: [
          {
            id: 'new_folder',
            label: t('newFolder', 'New Folder'),
            icon: 'FolderPlus',
            action: () => {
              const name = `${t('newFolder', 'New Folder')} (${Math.floor(Math.random() * 100)})`;
              createFolder(name, 'desktop');
            }
          },
          {
            id: 'new_file',
            label: t('newTextDoc', 'New Text Document (.txt)'),
            icon: 'FileText',
            action: () => {
              const name = `Note_${Math.floor(Math.random() * 100)}.txt`;
              createFile(name, 'desktop', 'Note content...');
            }
          },
          {
            id: 'new_sticky',
            label: t('stickyNotes', 'Sticky Note'),
            icon: 'StickyNote',
            action: () => addStickyNote('Desktop note...', 'yellow')
          }
        ]
      },
      { id: 'div2', label: '', divider: true },
      {
        id: 'open_taskmgr',
        label: `${t('app_taskmgr_name', 'Task Manager')} (taskmgr)`,
        icon: 'Activity',
        shortcut: 'Ctrl+Shift+Esc',
        action: () => openWindow('taskmgr')
      },
      {
        id: 'open_terminal',
        label: `${t('app_terminal_name', 'Terminal CLI')}`,
        icon: 'Terminal',
        action: () => openWindow('terminal')
      },
      { id: 'div3', label: '', divider: true },
      {
        id: 'display_settings',
        label: t('displaySettings', 'Display Settings'),
        icon: 'Monitor',
        action: () => openWindow('settings')
      },
      {
        id: 'personalize',
        label: t('personalize', 'Personalize'),
        icon: 'Palette',
        action: () => openWindow('settings')
      }
    ]);
  };

  // Right-click on App Icon
  const handleAppIconContextMenu = (e: React.MouseEvent, appId: string) => {
    e.preventDefault();
    e.stopPropagation();

    showContextMenu(e.clientX, e.clientY, [
      {
        id: 'open_app',
        label: t('open', 'Open'),
        icon: 'Play',
        action: () => openWindow(appId)
      },
      {
        id: 'app_info',
        label: t('appInfo', 'App Info'),
        icon: 'Info',
        action: () => openWindow('settings')
      }
    ]);
  };

  // Right-click on Desktop VFS File
  const handleFileContextMenu = (e: React.MouseEvent, file: FSItem) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedDesktopId(file.id);

    showContextMenu(e.clientX, e.clientY, [
      {
        id: 'open_file',
        label: t('open', 'Open'),
        icon: 'Play',
        action: () => {
          if (file.type === 'folder') {
            openWindow('explorer', { folderId: file.id }, `${file.name} - ${t('app_explorer_name', 'File Explorer')}`);
          } else {
            openWindow('notepad', { fileId: file.id, initialContent: file.content, fileName: file.name }, `${file.name} - NextPad`);
          }
        }
      },
      { id: 'div1', label: '', divider: true },
      {
        id: 'delete_file',
        label: t('delete', 'Delete'),
        icon: 'Trash2',
        danger: true,
        disabled: file.isProtected,
        action: () => deleteFSItem(file.id)
      }
    ]);
  };

  return (
    <div
      id="cloud-desktop-surface"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={handleDesktopContextMenu}
      style={{
        background: wallpaperBackground,
        filter: settings.blueLightFilter ? 'sepia(0.3) saturate(0.9) brightness(0.95)' : undefined
      }}
      className="absolute inset-0 pb-12 overflow-hidden select-none transition-all duration-300"
    >
      {/* Selection Marquee Box */}
      {selectBox && (
        <div
          style={{
            left: `${selectBox.x}px`,
            top: `${selectBox.y}px`,
            width: `${selectBox.width}px`,
            height: `${selectBox.height}px`
          }}
          className="fixed pointer-events-none bg-blue-500/20 border border-blue-500/80 rounded z-30"
        />
      )}

      {/* Top-Right HUD Widget */}
      <div className="absolute top-4 right-5 text-right pointer-events-none drop-shadow-md z-10">
        <div className={`text-3xl font-light tracking-tight font-sans ${isLight ? 'text-slate-800' : 'text-zinc-100'}`}>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="text-xs text-blue-500 font-semibold">
          {new Date().toLocaleDateString(lang === 'tr' ? 'tr-TR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
          })}
        </div>
        <div className="mt-1 flex items-center justify-end gap-2 text-[10px]">
          <span
            className={`px-2 py-0.5 rounded-md backdrop-blur border ${
              isLight
                ? 'bg-white/80 text-slate-700 border-slate-300/80 shadow-sm'
                : 'bg-zinc-900/70 text-zinc-300 border-white/10 shadow-sm'
            }`}
          >
            Cloud next OS 7.0
          </span>
          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-600 font-medium backdrop-blur border border-emerald-500/30">
            10G Online
          </span>
        </div>
      </div>

      {/* Desktop Icons Grid */}
      {settings.showDesktopIcons && (
        <div className="p-4 grid grid-flow-col grid-rows-6 gap-2.5 w-fit max-h-[calc(100vh-60px)]">
          {/* Pinned Desktop Apps with Royalty-Free Rich Vibrant Icons */}
          {localizedAppsList
            .filter((app) => app.desktopIcon)
            .map((app) => {
              const isSelected = selectedDesktopId === app.id;
              return (
                <div
                  key={app.id}
                  id={`desktop-icon-${app.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDesktopId(app.id);
                  }}
                  onDoubleClick={() => openWindow(app.id)}
                  onContextMenu={(e) => handleAppIconContextMenu(e, app.id)}
                  className={`desktop-interactive w-22 h-24 flex flex-col items-center justify-center p-2 rounded-2xl text-center cursor-pointer transition-all border group ${
                    isSelected
                      ? isLight
                        ? 'bg-sky-500/25 border-sky-400/80 shadow-md ring-1 ring-sky-400'
                        : 'bg-blue-500/30 border-blue-400/60 shadow-lg ring-1 ring-blue-400'
                      : isLight
                      ? 'bg-transparent border-transparent hover:bg-white/60 hover:backdrop-blur-md hover:shadow-sm'
                      : 'bg-transparent border-transparent hover:bg-zinc-800/40 hover:backdrop-blur-sm'
                  }`}
                >
                  <div className="transition-transform group-hover:scale-110 mb-1.5 drop-shadow-md">
                    <AppIcon appId={app.id} size={42} />
                  </div>
                  <span
                    className={`text-[11px] font-semibold leading-tight line-clamp-2 px-1 py-0.5 rounded ${
                      isLight
                        ? 'text-slate-800 drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]'
                        : 'text-zinc-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]'
                    }`}
                  >
                    {app.name}
                  </span>
                </div>
              );
            })}

          {/* Desktop Files & Folders from VFS */}
          {desktopFiles.map((file) => {
            const isSelected = selectedDesktopId === file.id;
            const ext = file.name.split('.').pop();
            return (
              <div
                key={file.id}
                id={`desktop-file-${file.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDesktopId(file.id);
                }}
                onDoubleClick={() => {
                  if (file.type === 'folder') {
                    openWindow('explorer', { folderId: file.id }, `${file.name} - ${t('app_explorer_name', 'File Explorer')}`);
                  } else {
                    openWindow('notepad', { fileId: file.id, initialContent: file.content, fileName: file.name }, `${file.name} - NextPad`);
                  }
                }}
                onContextMenu={(e) => handleFileContextMenu(e, file)}
                className={`desktop-interactive w-22 h-24 flex flex-col items-center justify-center p-2 rounded-2xl text-center cursor-pointer transition-all border group ${
                  isSelected
                    ? isLight
                      ? 'bg-sky-500/25 border-sky-400/80 shadow-md ring-1 ring-sky-400'
                      : 'bg-blue-500/30 border-blue-400/60 shadow-lg ring-1 ring-blue-400'
                    : isLight
                    ? 'bg-transparent border-transparent hover:bg-white/60 hover:backdrop-blur-md hover:shadow-sm'
                    : 'bg-transparent border-transparent hover:bg-zinc-800/40 hover:backdrop-blur-sm'
                }`}
              >
                <div className="transition-transform group-hover:scale-110 mb-1.5 drop-shadow-md">
                  <AppIcon isFolder={file.type === 'folder'} fileExt={ext} size={42} />
                </div>
                <span
                  className={`text-[11px] font-semibold leading-tight line-clamp-2 px-1 py-0.5 rounded ${
                    isLight
                      ? 'text-slate-800 drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]'
                      : 'text-zinc-100 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]'
                  }`}
                >
                  {file.name}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Sticky Notes on Desktop */}
      {stickyNotes.map((note) => {
        const colorClasses =
          note.color === 'yellow'
            ? 'bg-amber-300/95 text-amber-950 border-amber-400 shadow-amber-500/20'
            : note.color === 'blue'
            ? 'bg-sky-300/95 text-sky-950 border-sky-400 shadow-sky-500/20'
            : note.color === 'green'
            ? 'bg-emerald-300/95 text-emerald-950 border-emerald-400 shadow-emerald-500/20'
            : note.color === 'pink'
            ? 'bg-pink-300/95 text-pink-950 border-pink-400 shadow-pink-500/20'
            : 'bg-purple-300/95 text-purple-950 border-purple-400 shadow-purple-500/20';

        return (
          <div
            key={note.id}
            style={{
              left: `${note.position.x}px`,
              top: `${note.position.y}px`,
              width: `${note.size.width}px`,
              height: `${note.size.height}px`,
              zIndex: note.zIndex
            }}
            className={`desktop-interactive absolute rounded-xl p-3 shadow-xl border backdrop-blur-sm flex flex-col transition-shadow hover:shadow-2xl ${colorClasses}`}
          >
            <div className="flex items-center justify-between pb-1 cursor-move">
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">{t('stickyNotes', 'Sticky Note')}</span>
              <button
                onClick={() => deleteStickyNote(note.id)}
                className="hover:bg-black/10 rounded p-0.5 transition-colors opacity-70 hover:opacity-100"
              >
                <Icon name="X" size={13} />
              </button>
            </div>
            <textarea
              value={note.text}
              onChange={(e) => updateStickyNote(note.id, { text: e.target.value })}
              className="flex-1 bg-transparent resize-none border-none outline-none text-xs leading-relaxed font-sans focus:ring-0 p-0"
              placeholder={t('stickyNotePlaceholder', 'Type note content...')}
            />
          </div>
        );
      })}
    </div>
  );
};
