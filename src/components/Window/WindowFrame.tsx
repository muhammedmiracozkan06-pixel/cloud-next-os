import React, { useState, useRef, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { WindowState } from '../../types';
import { Icon } from '../common/Icon';
import { AppIcon } from '../common/AppIcon';
import { TaskManagerApp } from '../apps/TaskManagerApp';
import { FileExplorerApp } from '../apps/FileExplorerApp';
import { TerminalApp } from '../apps/TerminalApp';
import { NotepadApp } from '../apps/NotepadApp';
import { BrowserApp } from '../apps/BrowserApp';
import { CalculatorApp } from '../apps/CalculatorApp';
import { PaintApp } from '../apps/PaintApp';
import { SettingsApp } from '../apps/SettingsApp';
import { MusicPlayerApp } from '../apps/MusicPlayerApp';
import { MinesweeperApp } from '../apps/MinesweeperApp';
import { StickyNotesApp } from '../apps/StickyNotesApp';
import { DefenderApp } from '../apps/DefenderApp';

interface WindowFrameProps {
  window: WindowState;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({ window: win }) => {
  const {
    activeWindowId,
    focusWindow,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    updateWindowPosition,
    updateWindowSize,
    snapWindow,
    settings
  } = useOS();

  const isFocused = activeWindowId === win.id;
  const isLight = settings.themeMode === 'light';
  const isLiquidGlass = settings.liquidGlassEffect ?? true;
  const frameRef = useRef<HTMLDivElement>(null);

  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Resizing state
  const [isResizing, setIsResizing] = useState(false);
  const resizeDirection = useRef<string | null>(null);
  const resizeStart = useRef<{ x: number; y: number; width: number; height: number; posX: number; posY: number }>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    posX: 0,
    posY: 0
  });

  // Snap menu popup hover state
  const [showSnapMenu, setShowSnapMenu] = useState(false);

  // Drag Handlers
  const handleTitleMouseDown = (e: React.MouseEvent) => {
    if (win.isMaximized) return;
    if ((e.target as HTMLElement).closest('button')) return;

    setIsDragging(true);
    focusWindow(win.id);
    dragOffset.current = {
      x: e.clientX - win.position.x,
      y: e.clientY - win.position.y
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging && !win.isMaximized) {
        const newX = Math.max(0, Math.min(window.innerWidth - 100, e.clientX - dragOffset.current.x));
        const newY = Math.max(0, Math.min(window.innerHeight - 80, e.clientY - dragOffset.current.y));
        updateWindowPosition(win.id, { x: newX, y: newY });
      } else if (isResizing && resizeDirection.current) {
        const dx = e.clientX - resizeStart.current.x;
        const dy = e.clientY - resizeStart.current.y;
        const dir = resizeDirection.current;

        let newW = resizeStart.current.width;
        let newH = resizeStart.current.height;
        let newX = resizeStart.current.posX;
        let newY = resizeStart.current.posY;

        if (dir.includes('e')) newW = Math.max(320, resizeStart.current.width + dx);
        if (dir.includes('s')) newH = Math.max(220, resizeStart.current.height + dy);
        if (dir.includes('w')) {
          const possibleW = resizeStart.current.width - dx;
          if (possibleW >= 320) {
            newW = possibleW;
            newX = resizeStart.current.posX + dx;
          }
        }
        if (dir.includes('n')) {
          const possibleH = resizeStart.current.height - dy;
          if (possibleH >= 220) {
            newH = possibleH;
            newY = resizeStart.current.posY + dy;
          }
        }

        updateWindowSize(win.id, { width: newW, height: newH });
        if (newX !== resizeStart.current.posX || newY !== resizeStart.current.posY) {
          updateWindowPosition(win.id, { x: newX, y: newY });
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      resizeDirection.current = null;
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, win.id, win.isMaximized, updateWindowPosition, updateWindowSize]);

  const startResize = (e: React.MouseEvent, dir: string) => {
    e.stopPropagation();
    setIsResizing(true);
    resizeDirection.current = dir;
    focusWindow(win.id);
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      width: win.size.width,
      height: win.size.height,
      posX: win.position.x,
      posY: win.position.y
    };
  };

  const renderAppContent = () => {
    switch (win.appId) {
      case 'taskmgr':
        return <TaskManagerApp />;
      case 'explorer':
        return <FileExplorerApp initialFolderId={win.customData?.folderId} />;
      case 'terminal':
        return <TerminalApp />;
      case 'notepad':
        return (
          <NotepadApp
            fileId={win.customData?.fileId}
            initialContent={win.customData?.initialContent}
            fileName={win.customData?.fileName}
          />
        );
      case 'browser':
        return <BrowserApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'paint':
        return <PaintApp />;
      case 'settings':
        return <SettingsApp />;
      case 'music':
        return <MusicPlayerApp />;
      case 'minesweeper':
        return <MinesweeperApp />;
      case 'stickynotes':
        return <StickyNotesApp />;
      case 'defender':
        return <DefenderApp />;
      default:
        return (
          <div className={`p-8 text-center ${isLight ? 'text-slate-600' : 'text-zinc-400'}`}>
            <Icon name="AlertCircle" size={32} className="mx-auto mb-2 text-amber-500" />
            <h3 className={`font-semibold text-sm ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>Uygulama Yüklenemedi</h3>
            <p className="text-xs mt-1">Uygulama kimliği ({win.appId}) bulunamadı.</p>
          </div>
        );
    }
  };

  if (win.isMinimized) {
    return null;
  }

  const stylePosition: React.CSSProperties = win.isMaximized
    ? {
        left: 0,
        top: 0,
        width: '100vw',
        height: 'calc(100vh - 48px)'
      }
    : {
        left: `${win.position.x}px`,
        top: `${win.position.y}px`,
        width: `${win.size.width}px`,
        height: `${win.size.height}px`
      };

  return (
    <div
      ref={frameRef}
      id={`window-frame-${win.id}`}
      onClick={() => focusWindow(win.id)}
      style={{
        ...stylePosition,
        zIndex: win.zIndex
      }}
      className={`fixed flex flex-col overflow-hidden transition-all duration-75 ${
        win.isMaximized ? 'rounded-none border-0 shadow-none' : 'rounded-2xl border'
      } ${
        isLiquidGlass
          ? isLight
            ? isFocused
              ? 'bg-white/80 backdrop-blur-2xl backdrop-saturate-150 border-white/60 shadow-2xl shadow-blue-900/15 ring-1 ring-sky-400/40'
              : 'bg-white/65 backdrop-blur-xl border-white/40 shadow-xl shadow-slate-900/10 opacity-95'
            : isFocused
            ? 'bg-zinc-900/75 backdrop-blur-2xl backdrop-saturate-150 border-white/20 shadow-2xl shadow-black/80 ring-1 ring-blue-400/30'
            : 'bg-zinc-950/70 backdrop-blur-xl border-white/10 shadow-xl shadow-black/60 opacity-95'
          : isLight
          ? isFocused
            ? 'bg-white border-slate-300 shadow-2xl ring-1 ring-sky-500/20'
            : 'bg-slate-100 border-slate-200 shadow-lg'
          : isFocused
          ? 'bg-zinc-900 border-zinc-700 shadow-2xl ring-1 ring-blue-500/20'
          : 'bg-zinc-950 border-zinc-800 shadow-lg'
      }`}
    >
      {/* Specular Liquid Glass Top Reflection Line */}
      {isLiquidGlass && !win.isMaximized && (
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none z-30" />
      )}

      {/* Window Titlebar */}
      <div
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={() => maximizeWindow(win.id)}
        className={`h-10 px-3.5 flex items-center justify-between select-none cursor-move border-b transition-colors relative ${
          isLiquidGlass
            ? isLight
              ? isFocused
                ? 'bg-white/40 border-slate-200/60 text-slate-800'
                : 'bg-slate-100/30 border-slate-200/40 text-slate-500'
              : isFocused
              ? 'bg-zinc-800/40 border-white/10 text-zinc-100'
              : 'bg-zinc-900/30 border-white/5 text-zinc-400'
            : isLight
            ? isFocused
              ? 'bg-white text-slate-800 border-slate-200'
              : 'bg-slate-100 text-slate-500 border-slate-200'
            : isFocused
            ? 'bg-zinc-900 text-zinc-100 border-zinc-800'
            : 'bg-zinc-950 text-zinc-400 border-zinc-800'
        }`}
      >
        <div className="flex items-center gap-2.5 overflow-hidden mr-2">
          <AppIcon appId={win.appId} size={18} />
          <span className="text-xs font-semibold tracking-wide truncate">{win.title}</span>
        </div>

        {/* Window Action Buttons (Minimize, Maximize/Snap, Close) */}
        <div className="flex items-center gap-1 shrink-0" onMouseDown={(e) => e.stopPropagation()}>
          {/* Minimize */}
          <button
            onClick={() => minimizeWindow(win.id)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              isLight
                ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/80'
                : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/10'
            }`}
            title="Simge Durumuna Küçült"
          >
            <Icon name="Minus" size={13} />
          </button>

          {/* Maximize / Snap Menu Container */}
          <div
            className="relative"
            onMouseEnter={() => setShowSnapMenu(true)}
            onMouseLeave={() => setShowSnapMenu(false)}
          >
            <button
              onClick={() => maximizeWindow(win.id)}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                isLight
                  ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/80'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/10'
              }`}
              title={win.isMaximized ? 'Geri Yükle' : 'Ekranı Kapla'}
            >
              <Icon name={win.isMaximized ? 'Minimize2' : 'Maximize2'} size={13} />
            </button>

            {/* Hover Snap Menu */}
            {showSnapMenu && (
              <div
                className={`absolute right-0 top-8 z-50 rounded-xl p-2 shadow-2xl flex gap-2 backdrop-blur-2xl border ${
                  isLight ? 'bg-white/90 border-slate-200/90' : 'bg-zinc-900/90 border-zinc-700/80'
                }`}
              >
                <button
                  onClick={() => {
                    snapWindow(win.id, 'left');
                    setShowSnapMenu(false);
                  }}
                  className={`w-10 h-8 rounded-lg border flex items-center p-0.5 transition ${
                    isLight
                      ? 'border-slate-200 hover:border-sky-500 hover:bg-sky-50'
                      : 'border-zinc-700 hover:border-blue-500 hover:bg-blue-950/40'
                  }`}
                  title="Sola Yasla (%50)"
                >
                  <div className="w-1/2 h-full bg-sky-500/40 rounded-l-md" />
                </button>
                <button
                  onClick={() => {
                    snapWindow(win.id, 'right');
                    setShowSnapMenu(false);
                  }}
                  className={`w-10 h-8 rounded-lg border flex items-center justify-end p-0.5 transition ${
                    isLight
                      ? 'border-slate-200 hover:border-sky-500 hover:bg-sky-50'
                      : 'border-zinc-700 hover:border-blue-500 hover:bg-blue-950/40'
                  }`}
                  title="Sağa Yasla (%50)"
                >
                  <div className="w-1/2 h-full bg-sky-500/40 rounded-r-md" />
                </button>
                <button
                  onClick={() => {
                    maximizeWindow(win.id);
                    setShowSnapMenu(false);
                  }}
                  className={`w-10 h-8 rounded-lg border flex items-center justify-center p-0.5 transition ${
                    isLight
                      ? 'border-slate-200 hover:border-sky-500 hover:bg-sky-50'
                      : 'border-zinc-700 hover:border-blue-500 hover:bg-blue-950/40'
                  }`}
                  title="Tam Ekran"
                >
                  <div className="w-full h-full bg-sky-500/40 rounded-md" />
                </button>
              </div>
            )}
          </div>

          {/* Close */}
          <button
            onClick={() => closeWindow(win.id)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
              isLight
                ? 'text-slate-600 hover:text-white hover:bg-rose-500'
                : 'text-zinc-400 hover:text-white hover:bg-rose-600'
            }`}
            title="Kapat"
          >
            <Icon name="X" size={14} />
          </button>
        </div>
      </div>

      {/* Window Body */}
      <div
        className={`flex-1 overflow-hidden relative ${
          isLiquidGlass
            ? isLight
              ? 'bg-white/85 text-slate-800'
              : 'bg-zinc-950/85 text-zinc-100'
            : isLight
            ? 'bg-white text-slate-800'
            : 'bg-zinc-950 text-zinc-100'
        }`}
      >
        {/* Shield overlay during drag/resize to prevent iframe event stealing */}
        {(isDragging || isResizing) && (
          <div className="absolute inset-0 z-[100] bg-transparent cursor-move" />
        )}
        {renderAppContent()}
      </div>

      {/* 8-Direction Resizing Handles (when not maximized) */}
      {!win.isMaximized && (
        <>
          <div onMouseDown={(e) => startResize(e, 'n')} className="absolute top-0 left-2 right-2 h-1.5 cursor-ns-resize z-20" />
          <div onMouseDown={(e) => startResize(e, 's')} className="absolute bottom-0 left-2 right-2 h-1.5 cursor-ns-resize z-20" />
          <div onMouseDown={(e) => startResize(e, 'w')} className="absolute left-0 top-2 bottom-2 w-1.5 cursor-ew-resize z-20" />
          <div onMouseDown={(e) => startResize(e, 'e')} className="absolute right-0 top-2 bottom-2 w-1.5 cursor-ew-resize z-20" />
          <div onMouseDown={(e) => startResize(e, 'nw')} className="absolute top-0 left-0 w-3 h-3 cursor-nwse-resize z-20" />
          <div onMouseDown={(e) => startResize(e, 'ne')} className="absolute top-0 right-0 w-3 h-3 cursor-nesw-resize z-20" />
          <div onMouseDown={(e) => startResize(e, 'sw')} className="absolute bottom-0 left-0 w-3 h-3 cursor-nesw-resize z-20" />
          <div onMouseDown={(e) => startResize(e, 'se')} className="absolute bottom-0 right-0 w-3 h-3 cursor-nwse-resize z-20" />
        </>
      )}
    </div>
  );
};
