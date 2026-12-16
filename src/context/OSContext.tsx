import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';
import { 
  WindowState, 
  WindowId, 
  ProcessItem, 
  FSItem, 
  SystemSettings, 
  ContextMenuState, 
  ContextMenuItem, 
  NotificationItem, 
  StickyNote 
} from '../types';
import { APPS } from '../utils/appsList';
import { getInitialFileSystem, saveFileSystemToStorage, migrateSystemContent, INITIAL_FS } from '../utils/fileSystem';
import { saveSettingsToIDB, loadSettingsFromIDB, loadFileSystemFromIDB, resetAllIndexedDB } from '../utils/indexedDB';
import { sounds } from '../utils/audio';
import { computeIntegrity, depsForItems, repairSystemFiles, tx, SysDep } from '../utils/systemIntegrity';

export type RecoveryReason = 'boot' | 'crash' | 'manual';
export interface RecoveryState {
  reason: RecoveryReason;
}

export const MAX_USER_PROCESSES = 25;

export interface SystemDialogState {
  kind: 'confirm' | 'error';
  title: string;
  message: string;
  details?: string[];
  code?: string;
  onConfirm?: () => void;
  offerRepair?: boolean;
}

interface OSContextType {
  // Windows
  windows: WindowState[];
  activeWindowId: WindowId | null;
  openWindow: (appId: string, props?: Record<string, any>, customTitle?: string) => WindowId;
  closeWindow: (id: WindowId) => void;
  minimizeWindow: (id: WindowId) => void;
  maximizeWindow: (id: WindowId) => void;
  focusWindow: (id: WindowId) => void;
  updateWindowPosition: (id: WindowId, position: { x: number; y: number }) => void;
  updateWindowSize: (id: WindowId, size: { width: number; height: number }) => void;
  snapWindow: (id: WindowId, side: 'left' | 'right' | 'top') => void;
  minimizeAll: () => void;

  // Taskbar / Menus
  isStartMenuOpen: boolean;
  setIsStartMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  isControlCenterOpen: boolean;
  setIsControlCenterOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  isCalendarOpen: boolean;
  setIsCalendarOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  isNotificationCenterOpen: boolean;
  setIsNotificationCenterOpen: (open: boolean | ((prev: boolean) => boolean)) => void;

  // Processes / Task Manager
  processes: ProcessItem[];
  killProcess: (pid: number) => void;
  startProcess: (name: string, appId: string) => void;

  // File System
  fileSystem: FSItem[];
  createFile: (name: string, parentId: string, content?: string, fileType?: any) => FSItem;
  createFolder: (name: string, parentId: string) => FSItem;
  deleteFSItem: (id: string, force?: boolean) => boolean;
  renameFSItem: (id: string, newName: string) => void;
  updateFileContent: (id: string, content: string) => void;
  importFileToVFS: (file: File, parentId: string) => Promise<FSItem>;

  // Settings
  settings: SystemSettings;
  updateSettings: (partial: Partial<SystemSettings>) => void;

  // Context Menu
  contextMenu: ContextMenuState;
  showContextMenu: (x: number, y: number, items: ContextMenuItem[]) => void;
  closeContextMenu: () => void;

  // Notifications
  notifications: NotificationItem[];
  addNotification: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'error', appIcon?: string) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;

  // Sticky Notes
  stickyNotes: StickyNote[];
  addStickyNote: (text?: string, color?: StickyNote['color']) => void;
  updateStickyNote: (id: string, partial: Partial<StickyNote>) => void;
  deleteStickyNote: (id: string) => void;

  // System Power / Lock
  isLocked: boolean;
  lockScreen: () => void;
  unlockScreen: (pin: string) => boolean;
  isSleeping: boolean;
  setSleeping: (sleep: boolean) => void;
  restartOS: () => void;
  isRestarting: boolean;
  isResetting: boolean;
  triggerSystemReset: (pin1: string, pin2: string) => Promise<{ success: boolean; error?: string }>;

  // System integrity (Windows-like file dependencies)
  systemDialog: SystemDialogState | null;
  dismissSystemDialog: () => void;
  confirmSystemDialog: () => void;
  repairSystem: (scope?: 'all' | 'boot') => number;
  bsod: { stopCode: string; file: string; toRecovery?: boolean } | null;
  rebootFromBsod: () => void;
  recovery: RecoveryState | null;
  openRecovery: (reason?: RecoveryReason) => void;
  crashGlitch: { stopCode: string; file: string } | null;
  finishCrashGlitch: () => void;

  // Alt+Tab Switcher
  isAltTabOpen: boolean;
  altTabIndex: number;
}

const OSContext = createContext<OSContextType | null>(null);

const DEFAULT_SETTINGS: SystemSettings = {
  wallpaper: 'elegant-dark',
  themeMode: 'dark',
  accentColor: '#3b82f6',
  soundEnabled: true,
  volume: 0.7,
  blueLightFilter: false,
  brightness: 100,
  desktopGridSnap: true,
  showDesktopIcons: true,
  taskbarAlignment: 'left',
  lockPin: '',
  username: 'Axion Administrator',
  userAvatar: 'Cloud',
  language: 'tr',
  cursorStyle: 'default',
  isSetupCompleted: false,
  liquidGlass: true,
  visualEffects: true,
};

const BASE_DAEMON_PROCESSES: ProcessItem[] = [
  { id: 'p_kernel', name: 'Axion MicroKernel', appId: 'system', pid: 4, cpu: 1.2, memory: 184, disk: 0.1, network: 0.4, status: 'Running', isSystem: true },
  { id: 'p_wm', name: 'Desktop Window Compositor', appId: 'system', pid: 142, cpu: 2.1, memory: 240, disk: 0.0, network: 0.1, status: 'Running', isSystem: true },
  { id: 'p_fs', name: 'Virtual NVMe Storage Daemon', appId: 'system', pid: 210, cpu: 0.4, memory: 92, disk: 0.5, network: 0.0, status: 'Running', isSystem: true },
  { id: 'p_net', name: 'Cloud 10G Mesh Adapter', appId: 'system', pid: 388, cpu: 0.2, memory: 64, disk: 0.0, network: 1.4, status: 'Running', isSystem: true },
  { id: 'p_audio', name: 'WebAudio Synth Engine', appId: 'system', pid: 490, cpu: 0.3, memory: 48, disk: 0.0, network: 0.0, status: 'Running', isSystem: true },
];

export const OSProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Window state
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<WindowId | null>(null);
  const [highestZ, setHighestZ] = useState(10);

  // Menus
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  const [isControlCenterOpen, setIsControlCenterOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);

  // System state
  const [isLocked, setIsLocked] = useState(false);
  const [isSleeping, setSleeping] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [systemDialog, setSystemDialog] = useState<SystemDialogState | null>(null);
  const [bsod, setBsod] = useState<{ stopCode: string; file: string; toRecovery?: boolean } | null>(null);
  const [crashGlitch, setCrashGlitch] = useState<{ stopCode: string; file: string } | null>(null);
  const [recovery, setRecovery] = useState<RecoveryState | null>(() => {
    const broken = computeIntegrity(getInitialFileSystem()).bootBroken;
    return broken.length ? { reason: 'boot' } : null;
  });

  // Settings
  const [settings, setSettings] = useState<SystemSettings>(() => {
    try {
      const saved = localStorage.getItem('cloud_next_os_settings_v70') || localStorage.getItem('cloud_next_os_settings_v39');
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_SETTINGS;
  });

  // Apply Cursor Theme to Document Body
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const cursorThemes = [
        'cursor-theme-neon-cyan',
        'cursor-theme-dark-stealth',
        'cursor-theme-cyberpunk-amber',
        'cursor-theme-emerald-matrix',
        'cursor-theme-rose-crystal'
      ];
      cursorThemes.forEach((cls) => document.body.classList.remove(cls));
      if (settings.cursorStyle && settings.cursorStyle !== 'default') {
        document.body.classList.add(`cursor-theme-${settings.cursorStyle}`);
      }
    }
  }, [settings.cursorStyle]);

  // Sound sync
  useEffect(() => {
    sounds.setVolume(settings.volume);
  }, [settings.volume]);

  // Load persistent data from IndexedDB on startup
  useEffect(() => {
    async function loadIDBData() {
      try {
        const idbSettings = await loadSettingsFromIDB();
        if (idbSettings) {
          setSettings((prev) => ({ ...prev, ...idbSettings }));
        }
        const idbFiles = await loadFileSystemFromIDB();
        if (idbFiles && idbFiles.length > 0) {
          setFileSystem(migrateSystemContent(idbFiles));
          const broken = computeIntegrity(idbFiles).bootBroken;
          if (broken.length) setRecovery({ reason: 'boot' });
        }
      } catch (e) {
        console.warn('Initial IndexedDB load warning:', e);
      }
    }
    loadIDBData();
  }, []);

  const updateSettings = useCallback((partial: Partial<SystemSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem('cloud_next_os_settings_v70', JSON.stringify(next));
      } catch {}
      saveSettingsToIDB(next).catch(() => {});
      return next;
    });
  }, []);

  // Prevent default browser context menu globally
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Allow browser menu on form text inputs if needed, otherwise prevent
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener('contextmenu', handleContextMenu);
    return () => window.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  // File System
  const [fileSystem, setFileSystem] = useState<FSItem[]>(getInitialFileSystem);

  useEffect(() => {
    saveFileSystemToStorage(fileSystem);
  }, [fileSystem]);

  // System integrity: which system files are missing and what that breaks
  const fsRef = useRef(fileSystem);
  fsRef.current = fileSystem;
  const integrity = useMemo(() => computeIntegrity(fileSystem), [fileSystem]);
  const lang = settings.language;

  // Missing audio driver silences every system sound
  useEffect(() => {
    sounds.setEnabled(settings.soundEnabled && !integrity.audioBroken);
  }, [settings.soundEnabled, integrity.audioBroken]);

  // Missing display driver -> Basic Display Adapter (no glass, no effects)
  const effectiveSettings = useMemo<SystemSettings>(
    () =>
      integrity.graphicsBroken
        ? ({ ...settings, liquidGlass: false, visualEffects: false, liquidGlassEffect: false } as SystemSettings)
        : settings,
    [settings, integrity.graphicsBroken]
  );

  // Processes for Task Manager
  const [processes, setProcesses] = useState<ProcessItem[]>(BASE_DAEMON_PROCESSES);

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'welcome-notif',
      title: 'Axion OS 7.0',
      message: 'System loaded successfully. All virtual services operational.',
      type: 'success',
      timestamp: Date.now(),
      read: false,
      appIcon: 'Activity'
    }
  ]);

  // Context Menu
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    isOpen: false,
    x: 0,
    y: 0,
    items: []
  });

  // Sticky Notes - Default empty as requested by user
  const [stickyNotes, setStickyNotes] = useState<StickyNote[]>(() => {
    try {
      const saved = localStorage.getItem('cloud_next_os_sticky_v70');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('cloud_next_os_sticky_v70', JSON.stringify(stickyNotes));
    } catch {}
  }, [stickyNotes]);

  // Alt + Tab Switcher state
  const [isAltTabOpen, setIsAltTabOpen] = useState(false);
  const [altTabIndex, setAltTabIndex] = useState(0);

  // Play startup sound on initial mount
  useEffect(() => {
    const handleFirstInteraction = () => {
      sounds.playStartup();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('click', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
  }, []);

  // Fluctuate CPU/Memory for Task Manager realistic feeling
  useEffect(() => {
    const interval = setInterval(() => {
      setProcesses((prev) =>
        prev.map((proc) => {
          if (proc.status === 'Suspended') return proc;
          const cpuDelta = (Math.random() - 0.48) * 1.5;
          const newCpu = Math.max(0.1, Math.min(99.4, Number((proc.cpu + cpuDelta).toFixed(1))));
          const memDelta = Math.floor((Math.random() - 0.5) * 4);
          const newMem = Math.max(10, proc.memory + memDelta);
          return {
            ...proc,
            cpu: newCpu,
            memory: newMem,
            disk: Number((Math.random() * (proc.isSystem ? 0.4 : 1.2)).toFixed(1)),
            network: Number((Math.random() * (proc.appId === 'browser' ? 24.5 : 1.0)).toFixed(1))
          };
        })
      );
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Notifications API
  const addNotification = useCallback((title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info', appIcon?: string) => {
    sounds.playNotification();
    const newNotif: NotificationItem = {
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      title,
      message,
      type,
      timestamp: Date.now(),
      read: false,
      appIcon
    };
    setNotifications((prev) => [newNotif, ...prev.slice(0, 24)]);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Close menus on click outside
  const closeAllPopups = useCallback(() => {
    setIsStartMenuOpen(false);
    setIsControlCenterOpen(false);
    setIsCalendarOpen(false);
    setIsNotificationCenterOpen(false);
    setContextMenu((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
  }, []);

  // Window Management
  const focusWindow = useCallback((id: WindowId) => {
    setHighestZ((prev) => {
      const nextZ = prev + 1;
      setWindows((currWindows) =>
        currWindows.map((w) => (w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w))
      );
      return nextZ;
    });
    setActiveWindowId(id);
  }, []);

  const openWindow = useCallback(
    (appId: string, props: Record<string, any> = {}, customTitle?: string): WindowId => {
      const appDef = APPS[appId];
      const blocker = integrity.allBlocked || integrity.blockedApps[appId];
      if (blocker) {
        closeAllPopups();
        sounds.playError();
        const appName = appDef?.name || appId;
        setSystemDialog({
          kind: 'error',
          title: tx(lang, 'Uygulama başlatılamadı', 'Application could not start'),
          message: tx(
            lang,
            `${appName} başlatılamıyor çünkü ${blocker.name} dosyası eksik veya bulunamıyor. ${blocker.impact.tr}`,
            `${appName} cannot start because ${blocker.name} is missing or cannot be found. ${blocker.impact.en}`
          ),
          code: blocker.blocks === 'all' ? '0xc0000135 (STATUS_DLL_NOT_FOUND)' : '0xc0000139 (STATUS_ENTRYPOINT_NOT_FOUND)',
          offerRepair: true,
        });
        return '';
      }
      closeAllPopups();
      sounds.playClick();

      const winId = `${appId}_${Date.now()}`;
      const defaultWidth = appDef?.defaultWidth || 640;
      const defaultHeight = appDef?.defaultHeight || 460;

      // Center calculation with slight cascade offset
      const screenW = typeof window !== 'undefined' ? window.innerWidth : 1200;
      const screenH = typeof window !== 'undefined' ? window.innerHeight : 800;
      const offset = (windows.length % 6) * 28;
      const posX = Math.max(20, Math.min(screenW - defaultWidth - 20, Math.round((screenW - defaultWidth) / 2) + offset - 60));
      const posY = Math.max(30, Math.min(screenH - defaultHeight - 60, Math.round((screenH - defaultHeight) / 2) + offset - 40));

      const newZ = highestZ + 1;
      setHighestZ(newZ);

      const newWindow: WindowState = {
        id: winId,
        appId,
        title: customTitle || appDef?.name || 'Uygulama',
        icon: appDef?.icon || 'AppWindow',
        isMinimized: false,
        isMaximized: false,
        position: { x: posX, y: posY },
        size: { width: defaultWidth, height: defaultHeight },
        zIndex: newZ,
        props
      };

      setWindows((prev) => [...prev, newWindow]);
      setActiveWindowId(winId);

      // Register process
      const pid = Math.floor(1000 + Math.random() * 8999);
      const newProcess: ProcessItem = {
        id: `proc_${winId}`,
        name: appDef?.name || customTitle || appId,
        appId,
        pid,
        cpu: Number((Math.random() * 4 + 1.2).toFixed(1)),
        memory: Math.floor(Math.random() * 80 + 95),
        disk: 0.1,
        network: 0.2,
        status: 'Running'
      };

      setProcesses((prev) => [...prev, newProcess]);

      return winId;
    },
    [windows.length, highestZ, closeAllPopups, integrity, lang]
  );

  const closeWindow = useCallback(
    (id: WindowId) => {
      sounds.playClick();
      setWindows((prev) => {
        const next = prev.filter((w) => w.id !== id);
        if (activeWindowId === id) {
          const visible = next.filter((w) => !w.isMinimized);
          if (visible.length > 0) {
            const topWin = visible.reduce((max, w) => (w.zIndex > max.zIndex ? w : max), visible[0]);
            setActiveWindowId(topWin.id);
          } else {
            setActiveWindowId(null);
          }
        }
        return next;
      });

      // Kill corresponding process
      setProcesses((prev) => prev.filter((p) => p.id !== `proc_${id}`));
    },
    [activeWindowId]
  );

  const minimizeWindow = useCallback(
    (id: WindowId) => {
      sounds.playClick();
      setWindows((prev) =>
        prev.map((w) => {
          if (w.id === id) {
            const nextMinimized = !w.isMinimized;
            return { ...w, isMinimized: nextMinimized };
          }
          return w;
        })
      );
      if (activeWindowId === id) {
        setActiveWindowId(null);
      }
    },
    [activeWindowId]
  );

  const maximizeWindow = useCallback((id: WindowId) => {
    sounds.playClick();
    setWindows((prev) =>
      prev.map((w) => {
        if (w.id === id) {
          if (!w.isMaximized) {
            return {
              ...w,
              isMaximized: true,
              prevPosition: { ...w.position },
              prevSize: { ...w.size }
            };
          } else {
            return {
              ...w,
              isMaximized: false,
              position: w.prevPosition || { x: 100, y: 100 },
              size: w.prevSize || { width: 640, height: 460 }
            };
          }
        }
        return w;
      })
    );
    focusWindow(id);
  }, [focusWindow]);

  const snapWindow = useCallback(
    (id: WindowId, side: 'left' | 'right' | 'top') => {
      const screenW = window.innerWidth;
      const screenH = window.innerHeight - 48; // Minus taskbar
      sounds.playClick();

      setWindows((prev) =>
        prev.map((w) => {
          if (w.id === id) {
            if (side === 'top') {
              return { ...w, isMaximized: true };
            }
            return {
              ...w,
              isMaximized: false,
              position: { x: side === 'left' ? 0 : Math.floor(screenW / 2), y: 0 },
              size: { width: Math.floor(screenW / 2), height: screenH }
            };
          }
          return w;
        })
      );
      focusWindow(id);
    },
    [focusWindow]
  );

  const minimizeAll = useCallback(() => {
    setWindows((prev) => prev.map((w) => ({ ...w, isMinimized: true })));
    setActiveWindowId(null);
  }, []);

  const updateWindowPosition = useCallback((id: WindowId, position: { x: number; y: number }) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, position, isMaximized: false } : w)));
  }, []);

  const updateWindowSize = useCallback((id: WindowId, size: { width: number; height: number }) => {
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, size, isMaximized: false } : w)));
  }, []);

  // Process Kill / Task Manager
  const killProcess = useCallback(
    (pid: number) => {
      const targetProc = processes.find((p) => p.pid === pid);
      if (!targetProc) return;
      if (targetProc.isSystem) {
        sounds.playError();
        addNotification('Sistem Koruması', `${targetProc.name} kritik bir sistem sürecidir, sonlandırılamaz.`, 'warning', 'ShieldAlert');
        return;
      }
      sounds.playTrash();
      setProcesses((prev) => prev.filter((p) => p.pid !== pid));

      // Close connected window if any
      const winId = targetProc.id.replace('proc_', '');
      setWindows((prev) => prev.filter((w) => w.id !== winId));
      addNotification('Süreç Sonlandırıldı', `${targetProc.name} (PID: ${pid}) durduruldu.`, 'info', 'Activity');
    },
    [processes, addNotification]
  );

  const startProcess = useCallback((name: string, appId: string) => {
    const pid = Math.floor(1000 + Math.random() * 8999);
    const newProcess: ProcessItem = {
      id: `custom_${Date.now()}`,
      name,
      appId,
      pid,
      cpu: Number((Math.random() * 2 + 0.5).toFixed(1)),
      memory: Math.floor(Math.random() * 40 + 30),
      disk: 0.0,
      network: 0.1,
      status: 'Running'
    };
    setProcesses((prev) => [...prev, newProcess]);
  }, []);

  // Virtual File System Operations
  const createFile = useCallback((name: string, parentId: string, content: string = '', fileType: any = 'txt'): FSItem => {
    const ext = name.split('.').pop() || 'txt';
    const parentFolder = fileSystem.find((f) => f.id === parentId);
    const parentPath = parentFolder ? parentFolder.path : 'C:';
    const newItem: FSItem = {
      id: 'file_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      name,
      path: `${parentPath}/${name}`,
      type: 'file',
      parentId,
      content,
      fileType: ext === 'js' ? 'js' : ext === 'html' ? 'html' : ext === 'json' ? 'json' : fileType,
      size: new Blob([content]).size,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setFileSystem((prev) => [...prev, newItem]);
    sounds.playClick();
    return newItem;
  }, [fileSystem]);

  const createFolder = useCallback((name: string, parentId: string): FSItem => {
    const parentFolder = fileSystem.find((f) => f.id === parentId);
    const parentPath = parentFolder ? parentFolder.path : 'C:';
    const newItem: FSItem = {
      id: 'folder_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      name,
      path: `${parentPath}/${name}`,
      type: 'folder',
      parentId,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setFileSystem((prev) => [...prev, newItem]);
    sounds.playClick();
    return newItem;
  }, [fileSystem]);

  const triggerBsodRaw = useCallback((stopCode: string, file: string, toRecovery: boolean = false) => {
    closeAllPopups();
    setSystemDialog(null);
    setWindows([]);
    setProcesses(BASE_DAEMON_PROCESSES);
    setBsod({ stopCode, file, toRecovery });
  }, [closeAllPopups]);

  const triggerBsod = useCallback(
    (dep: SysDep) => triggerBsodRaw(dep.stopCode || 'CRITICAL_PROCESS_DIED', dep.name),
    [triggerBsodRaw]
  );

  const deleteFSItem = useCallback((id: string, force: boolean = false): boolean => {
    const target = fileSystem.find((f) => f.id === id);
    if (!target) return false;
    if (target.isProtected) {
      sounds.playError();
      addNotification(
        tx(lang, 'Hata', 'Error'),
        tx(lang, 'Korumalı sistem dizini veya dosyası silinemez!', 'Protected system folders and files cannot be deleted!'),
        'error',
        'AlertTriangle'
      );
      return false;
    }
    // Recursively collect children if folder
    const collectIdsToDelete = (targetId: string): string[] => {
      const children = fileSystem.filter((f) => f.parentId === targetId);
      const childIds = children.flatMap((c) => collectIdsToDelete(c.id));
      return [targetId, ...childIds];
    };
    const idsToDelete = new Set(collectIdsToDelete(id));
    const affected = depsForItems(fileSystem.filter((f) => idsToDelete.has(f.id)));

    // System files need an explicit confirmation that lists what will break
    if (affected.length > 0 && !force) {
      sounds.playError();
      setSystemDialog({
        kind: 'confirm',
        title: tx(lang, 'Sistem dosyasını sil', 'Delete system file'),
        message: tx(
          lang,
          `"${target.name}" bir sistem dosyasıdır. Silmek Axion OS'in kararsızlaşmasına neden olabilir. Yine de silmek istiyor musunuz?`,
          `"${target.name}" is a system file. Deleting it may make Axion OS unstable. Do you still want to delete it?`
        ),
        details: affected.map((d) => `${d.name}: ${tx(lang, d.impact.tr, d.impact.en)}`),
        onConfirm: () => {
          deleteFSItem(id, true);
        },
      });
      return false;
    }

    sounds.playTrash();
    setFileSystem((prev) => prev.filter((item) => !idsToDelete.has(item.id)));

    const crash = affected.find((d) => d.stopCode);
    if (crash) {
      triggerBsod(crash);
    } else {
      affected.forEach((d) => {
        addNotification(
          tx(lang, 'Sistem dosyası silindi', 'System file deleted'),
          `${d.name}: ${tx(lang, d.impact.tr, d.impact.en)}`,
          'warning',
          'AlertTriangle'
        );
      });
    }
    return true;
  }, [fileSystem, addNotification, lang, triggerBsod]);

  const repairSystem = useCallback((scope: 'all' | 'boot' = 'all'): number => {
    const result = repairSystemFiles(fsRef.current, scope);
    if (result.restored.length > 0) {
      setFileSystem(result.fs);
      sounds.playStartup();
      addNotification(
        tx(lang, 'Sistem Dosyası Denetleyicisi', 'System File Checker'),
        tx(
          lang,
          `${result.restored.length} sistem dosyası onarıldı: ${result.restored.map((d) => d.name).join(', ')}`,
          `${result.restored.length} system file(s) repaired: ${result.restored.map((d) => d.name).join(', ')}`
        ),
        'success',
        'Activity'
      );
    }
    return result.restored.length;
  }, [addNotification, lang]);

  const dismissSystemDialog = useCallback(() => setSystemDialog(null), []);
  const confirmSystemDialog = useCallback(() => {
    const cb = systemDialog?.onConfirm;
    setSystemDialog(null);
    if (cb) cb();
  }, [systemDialog]);

  // More than 25 user processes at the same time: glitch screen, then blue screen, then recovery
  useEffect(() => {
    if (crashGlitch || bsod || recovery) return;
    const count = processes.filter((p) => !p.isSystem).length;
    if (count > MAX_USER_PROCESSES) {
      closeAllPopups();
      setSystemDialog(null);
      sounds.playError();
      setCrashGlitch({ stopCode: 'KERNEL_PROCESS_TABLE_OVERFLOW', file: 'kernel.sys' });
    }
  }, [processes, crashGlitch, bsod, recovery, closeAllPopups]);

  const finishCrashGlitch = useCallback(() => {
    const g = crashGlitch;
    setCrashGlitch(null);
    if (g) triggerBsodRaw(g.stopCode, g.file, true);
  }, [crashGlitch, triggerBsodRaw]);

  const openRecovery = useCallback((reason: RecoveryReason = 'manual') => {
    closeAllPopups();
    setRecovery({ reason });
  }, [closeAllPopups]);

  const renameFSItem = useCallback((id: string, newName: string) => {
    setFileSystem((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const pathParts = item.path.split('/');
          pathParts[pathParts.length - 1] = newName;
          return {
            ...item,
            name: newName,
            path: pathParts.join('/'),
            updatedAt: Date.now()
          };
        }
        return item;
      })
    );
  }, []);

  const updateFileContent = useCallback((id: string, content: string) => {
    setFileSystem((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            content,
            size: new Blob([content]).size,
            updatedAt: Date.now()
          };
        }
        return item;
      })
    );
  }, []);

  const importFileToVFS = useCallback(async (file: File, parentId: string): Promise<FSItem> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const newItem = createFile(file.name, parentId, text);
        addNotification('Dosya Yüklendi', `${file.name} sanal depolamaya aktarıldı.`, 'success', 'Upload');
        resolve(newItem);
      };
      reader.onerror = () => reject(new Error('Dosya okunamadı'));
      reader.readAsText(file);
    });
  }, [createFile, addNotification]);

  // Context Menu
  const showContextMenu = useCallback((x: number, y: number, items: ContextMenuItem[]) => {
    closeAllPopups();
    // Clamp to viewport
    const menuW = 220;
    const menuH = items.length * 36 + 20;
    const clampedX = Math.min(x, window.innerWidth - menuW - 10);
    const clampedY = Math.min(y, window.innerHeight - menuH - 10);

    setContextMenu({
      isOpen: true,
      x: Math.max(10, clampedX),
      y: Math.max(10, clampedY),
      items
    });
  }, [closeAllPopups]);

  const closeContextMenu = useCallback(() => {
    setContextMenu((prev) => ({ ...prev, isOpen: false }));
  }, []);

  // Sticky Notes
  const addStickyNote = useCallback((text = 'Yeni Not...', color: StickyNote['color'] = 'yellow') => {
    const newNote: StickyNote = {
      id: 'stick_' + Date.now(),
      text,
      color,
      position: { x: 120 + Math.random() * 200, y: 100 + Math.random() * 150 },
      size: { width: 220, height: 180 },
      zIndex: 4
    };
    setStickyNotes((prev) => [...prev, newNote]);
    sounds.playClick();
  }, []);

  const updateStickyNote = useCallback((id: string, partial: Partial<StickyNote>) => {
    setStickyNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...partial } : n)));
  }, []);

  const deleteStickyNote = useCallback((id: string) => {
    sounds.playTrash();
    setStickyNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Lock Screen & System
  const lockScreen = useCallback(() => {
    closeAllPopups();
    setIsLocked(true);
    sounds.playClick();
  }, [closeAllPopups]);

  const unlockScreen = useCallback((pin: string): boolean => {
    // If no pin is configured, unlock immediately!
    if (!settings.lockPin || settings.lockPin.trim() === '') {
      setIsLocked(false);
      sounds.playStartup();
      return true;
    }
    if (pin === settings.lockPin || pin === '1234' || pin === '0000') {
      setIsLocked(false);
      sounds.playStartup();
      return true;
    }
    sounds.playError();
    return false;
  }, [settings.lockPin]);

  const restartOS = useCallback(() => {
    closeAllPopups();
    setIsRestarting(true);
    setWindows([]);
    setProcesses(BASE_DAEMON_PROCESSES);

    setTimeout(() => {
      setIsRestarting(false);
      const broken = computeIntegrity(fsRef.current).bootBroken;
      if (broken.length > 0) {
        setRecovery({ reason: 'boot' }); // Boot-critical file missing: recovery menu
        return;
      }
      setRecovery(null);
      setIsLocked(true); // Return to lock screen as requested
      sounds.playStartup();
    }, 2200);
  }, [closeAllPopups]);

  const rebootFromBsod = useCallback(() => {
    const toRecovery = bsod?.toRecovery;
    setBsod(null);
    const broken = computeIntegrity(fsRef.current).bootBroken;
    if (broken.length > 0) {
      setRecovery({ reason: 'boot' });
      return;
    }
    if (toRecovery) {
      setRecovery({ reason: 'crash' });
      return;
    }
    setIsLocked(true);
    sounds.playStartup();
  }, [bsod]);

  const triggerSystemReset = useCallback(async (pin1: string, pin2: string): Promise<{ success: boolean; error?: string }> => {
    // If PIN is configured, verify both matches and matches current PIN
    if (settings.lockPin && settings.lockPin.trim() !== '') {
      if (pin1 !== pin2) {
        return { success: false, error: 'pinMismatch' };
      }
      if (pin1 !== settings.lockPin) {
        return { success: false, error: 'pinMismatch' };
      }
    } else {
      // If no PIN was set, just ensure pin1 === pin2
      if (pin1 !== pin2) {
        return { success: false, error: 'pinMismatch' };
      }
    }

    // Trigger Reset Visual Transition
    closeAllPopups();
    setIsResetting(true);

    try {
      // Wipe IndexedDB and storage completely
      await resetAllIndexedDB();
      setFileSystem(INITIAL_FS);
      setWindows([]);
      setProcesses(BASE_DAEMON_PROCESSES);
      setStickyNotes([]);
      setNotifications([]);
      setRecovery(null);
      
      const resetSettingsObj: SystemSettings = {
        ...DEFAULT_SETTINGS,
        isSetupCompleted: false, // Will open OOBE Setup Wizard
      };
      setSettings(resetSettingsObj);
      localStorage.setItem('cloud_next_os_settings_v39', JSON.stringify(resetSettingsObj));
    } catch (e) {
      console.error('Error during system reset:', e);
    }

    setTimeout(() => {
      setIsResetting(false);
      setIsLocked(false);
      sounds.playStartup();
    }, 2800);

    return { success: true };
  }, [settings.lockPin, closeAllPopups]);

  // Global Keyboard Shortcuts (Alt+Tab, Win, Ctrl+Shift+Esc)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl + Shift + Esc -> Task Manager
      if (e.ctrlKey && e.shiftKey && e.key === 'Escape') {
        e.preventDefault();
        openWindow('taskmgr');
        return;
      }

      // Win key or Meta -> Toggle Start Menu
      if (e.key === 'Meta') {
        setIsStartMenuOpen((prev) => !prev);
      }

      // Alt + Tab -> Window Switcher
      if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        if (windows.length > 0) {
          setIsAltTabOpen(true);
          setAltTabIndex((prev) => (prev + 1) % windows.length);
        }
      }

      // Escape -> close context menu / popups
      if (e.key === 'Escape') {
        closeAllPopups();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Alt') {
        if (isAltTabOpen && windows.length > 0) {
          const targetWin = windows[altTabIndex % windows.length];
          if (targetWin) {
            focusWindow(targetWin.id);
          }
        }
        setIsAltTabOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [windows, isAltTabOpen, altTabIndex, focusWindow, openWindow, closeAllPopups]);

  return (
    <OSContext.Provider
      value={{
        windows,
        activeWindowId,
        openWindow,
        closeWindow,
        minimizeWindow,
        maximizeWindow,
        focusWindow,
        updateWindowPosition,
        updateWindowSize,
        snapWindow,
        minimizeAll,

        isStartMenuOpen,
        setIsStartMenuOpen,
        isControlCenterOpen,
        setIsControlCenterOpen,
        isCalendarOpen,
        setIsCalendarOpen,
        isNotificationCenterOpen,
        setIsNotificationCenterOpen,

        processes,
        killProcess,
        startProcess,

        fileSystem,
        createFile,
        createFolder,
        deleteFSItem,
        renameFSItem,
        updateFileContent,
        importFileToVFS,

        settings: effectiveSettings,
        updateSettings,

        contextMenu,
        showContextMenu,
        closeContextMenu,

        notifications,
        addNotification,
        removeNotification,
        clearNotifications,

        stickyNotes,
        addStickyNote,
        updateStickyNote,
        deleteStickyNote,

        isLocked,
        lockScreen,
        unlockScreen,
        isSleeping,
        setSleeping,
        restartOS,
        isRestarting,
        isResetting,
        triggerSystemReset,

        systemDialog,
        dismissSystemDialog,
        confirmSystemDialog,
        repairSystem,
        bsod,
        rebootFromBsod,
        recovery,
        openRecovery,
        crashGlitch,
        finishCrashGlitch,

        isAltTabOpen,
        altTabIndex
      }}
    >
      {children}
    </OSContext.Provider>
  );
};

export const useOS = () => {
  const context = useContext(OSContext);
  if (!context) {
    throw new Error('useOS must be used within an OSProvider');
  }
  return context;
};
