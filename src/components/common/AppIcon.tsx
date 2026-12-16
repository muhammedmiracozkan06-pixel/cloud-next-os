import React from 'react';
import {
  ShieldCheck,
  Activity,
  Folder,
  Terminal,
  FileText,
  Globe,
  Calculator,
  Palette,
  Settings,
  Music,
  Bomb,
  StickyNote,
  File,
  FileCode,
  Image as ImageIcon,
  HardDrive,
  Store,
  Code2,
  MessageSquare,
  Sparkles,
  Zap,
  Bot,
  Gamepad2,
  Layers
} from 'lucide-react';

export interface AppIconProps {
  appId?: string;
  iconName?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | number;
  className?: string;
  isFolder?: boolean;
  fileExt?: string;
  showBadge?: boolean;
}

export const AppIcon: React.FC<AppIconProps> = ({
  appId,
  iconName,
  size = 'md',
  className = '',
  isFolder = false,
  fileExt,
  showBadge = false
}) => {
  // Dimension mapping
  const getDimensions = () => {
    if (typeof size === 'number') {
      return { container: size, icon: Math.round(size * 0.55), radius: Math.max(4, Math.round(size * 0.22)) };
    }
    switch (size) {
      case 'xs':
        return { container: 16, icon: 11, radius: 4 };
      case 'sm':
        return { container: 24, icon: 15, radius: 6 };
      case 'md':
        return { container: 36, icon: 20, radius: 10 };
      case 'lg':
        return { container: 48, icon: 26, radius: 13 };
      case 'xl':
        return { container: 56, icon: 30, radius: 15 };
      case '2xl':
        return { container: 64, icon: 34, radius: 18 };
      default:
        return { container: 40, icon: 22, radius: 11 };
    }
  };

  const dims = getDimensions();
  const id = (appId || iconName || '').toLowerCase();

  // If this is a generic virtual file system item (folder or specific file)
  if (isFolder || id === 'folder') {
    return (
      <div
        style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
        className={`relative flex items-center justify-center shrink-0 shadow-md bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 border border-amber-300/40 select-none ${className}`}
      >
        <div className="absolute top-1 left-2 w-1/3 h-1.5 bg-amber-300/80 rounded-t-sm" />
        <Folder size={dims.icon} className="text-amber-950 fill-amber-100/30 drop-shadow-sm" />
      </div>
    );
  }

  if (fileExt) {
    const ext = fileExt.toLowerCase();
    if (ext === 'txt' || ext === 'md' || ext === 'doc' || ext === 'log') {
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-md bg-gradient-to-b from-sky-400 via-blue-500 to-blue-600 border border-sky-300/40 select-none ${className}`}
        >
          <FileText size={dims.icon} className="text-white drop-shadow-sm" />
        </div>
      );
    }
    if (ext === 'js' || ext === 'ts' || ext === 'tsx' || ext === 'json' || ext === 'html' || ext === 'css') {
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-md bg-gradient-to-b from-emerald-400 via-teal-500 to-emerald-600 border border-emerald-300/40 select-none ${className}`}
        >
          <FileCode size={dims.icon} className="text-white drop-shadow-sm" />
        </div>
      );
    }
    if (ext === 'png' || ext === 'jpg' || ext === 'jpeg' || ext === 'svg' || ext === 'webp' || ext === 'gif') {
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-md bg-gradient-to-b from-purple-400 via-fuchsia-500 to-purple-600 border border-purple-300/40 select-none ${className}`}
        >
          <ImageIcon size={dims.icon} className="text-white drop-shadow-sm" />
        </div>
      );
    }
    return (
      <div
        style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
        className={`relative flex items-center justify-center shrink-0 shadow-md bg-gradient-to-b from-slate-500 via-slate-600 to-slate-700 border border-slate-400/40 select-none ${className}`}
      >
        <File size={dims.icon} className="text-white drop-shadow-sm" />
      </div>
    );
  }

  // App specific royalty-free styled colorful badges for Axion OS
  switch (id) {
    case 'market':
    case 'appsmarket':
    case 'store':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-indigo-700 via-blue-600 to-cyan-400 border border-cyan-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Store size={dims.icon} className="text-white drop-shadow-md" />
          {showBadge && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 border-2 border-slate-900" />
          )}
        </div>
      );

    case 'studio':
    case 'bjhstudio':
    case 'ide':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-slate-950 via-cyan-900 to-blue-600 border border-cyan-400/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-cyan-400/10 rounded-[inherit] pointer-events-none" />
          <Code2 size={dims.icon} className="text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
        </div>
      );

    case 'messenger':
    case 'chat':
    case 'messages':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-emerald-600 via-teal-500 to-sky-400 border border-emerald-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <MessageSquare size={dims.icon} className="text-white fill-white/20 drop-shadow-md" />
          {showBadge && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900 animate-pulse" />
          )}
        </div>
      );

    case 'ai_assistant':
    case 'ai':
    case 'assistant':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-purple-700 via-violet-600 to-fuchsia-400 border border-fuchsia-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Sparkles size={dims.icon} className="text-white drop-shadow-[0_0_8px_rgba(244,114,182,0.7)]" />
        </div>
      );

    case 'browser':
    case 'flashbrowser':
    case 'globe':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-blue-700 via-sky-500 to-amber-400 border border-sky-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Zap size={dims.icon} className="text-white fill-amber-300 drop-shadow-md" />
        </div>
      );

    case 'defender':
    case 'shieldcheck':
    case 'shield':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400 border border-cyan-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <ShieldCheck size={dims.icon} className="text-white fill-emerald-900/20 drop-shadow-md" />
          {showBadge && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-900 ring-1 ring-emerald-300" />
          )}
        </div>
      );

    case 'taskmgr':
    case 'activity':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-indigo-700 via-purple-600 to-pink-500 border border-pink-300/40 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Activity size={dims.icon} className="text-white drop-shadow-md" />
        </div>
      );

    case 'explorer':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-amber-600 via-yellow-500 to-amber-400 border border-amber-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Folder size={dims.icon} className="text-amber-950 fill-amber-100/40 drop-shadow-md" />
        </div>
      );

    case 'terminal':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-zinc-950 via-zinc-900 to-neutral-800 border border-emerald-500/40 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-emerald-500/5 rounded-[inherit] pointer-events-none" />
          <Terminal size={dims.icon} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
        </div>
      );

    case 'notepad':
    case 'filetext':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-blue-700 via-sky-500 to-cyan-300 border border-sky-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <FileText size={dims.icon} className="text-white fill-blue-900/20 drop-shadow-md" />
        </div>
      );

    case 'calculator':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-violet-700 via-fuchsia-600 to-pink-500 border border-pink-200/40 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Calculator size={dims.icon} className="text-white drop-shadow-md" />
        </div>
      );

    case 'paint':
    case 'palette':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-rose-600 via-orange-500 to-amber-400 border border-orange-200/50 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Palette size={dims.icon} className="text-white drop-shadow-md" />
        </div>
      );

    case 'settings':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-slate-700 via-zinc-600 to-slate-500 border border-slate-300/40 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Settings size={dims.icon} className="text-slate-100 drop-shadow-md" />
        </div>
      );

    case 'music':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-purple-800 via-pink-600 to-rose-400 border border-rose-200/40 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Music size={dims.icon} className="text-white drop-shadow-md" />
        </div>
      );

    case 'minesweeper':
    case 'bomb':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-red-700 via-rose-600 to-amber-500 border border-amber-200/40 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <Bomb size={dims.icon} className="text-white drop-shadow-md" />
        </div>
      );

    case 'stickynotes':
    case 'stickynote':
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-300 border border-yellow-100/60 select-none ${className}`}
        >
          <div className="absolute inset-0 bg-white/10 rounded-[inherit] pointer-events-none" />
          <StickyNote size={dims.icon} className="text-amber-950 fill-amber-100/40 drop-shadow-md" />
        </div>
      );

    default:
      return (
        <div
          style={{ width: dims.container, height: dims.container, borderRadius: dims.radius }}
          className={`relative flex items-center justify-center shrink-0 shadow-lg bg-gradient-to-tr from-blue-600 to-cyan-500 border border-white/20 select-none ${className}`}
        >
          <HardDrive size={dims.icon} className="text-white drop-shadow-md" />
        </div>
      );
  }
};
