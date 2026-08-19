export type WindowId = string;

export interface AppDefinition {
  id: string;
  name: string;
  icon: string; // Lucide icon name or icon component key
  category: 'system' | 'utilities' | 'productivity' | 'media' | 'games' | 'development' | 'communication';
  description: string;
  defaultWidth?: number;
  defaultHeight?: number;
  minWidth?: number;
  minHeight?: number;
  pinnedToTaskbar?: boolean;
  desktopIcon?: boolean;
}

export interface WindowState {
  id: WindowId;
  appId: string;
  title: string;
  icon: string;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
  prevPosition?: { x: number; y: number };
  prevSize?: { width: number; height: number };
  zIndex: number;
  props?: Record<string, any>;
}

export interface ProcessItem {
  id: string;
  name: string;
  appId: string;
  pid: number;
  cpu: number;
  memory: number; // in MB
  disk: number; // in MB/s
  network: number; // in KB/s
  status: 'Running' | 'Suspended' | 'Background';
  isSystem?: boolean;
}

export interface FSItem {
  id: string;
  name: string;
  path: string;
  type: 'file' | 'folder';
  parentId: string | null;
  content?: string;
  fileType?: 'txt' | 'js' | 'html' | 'json' | 'image' | 'code' | 'doc';
  size?: number; // bytes
  createdAt: number;
  updatedAt: number;
  isProtected?: boolean;
}

export interface SystemSettings {
  wallpaper: string;
  customWallpaperUrl?: string;
  themeMode: 'dark' | 'light' | 'glass' | 'cyberpunk' | 'retro';
  accentColor: string;
  soundEnabled: boolean;
  volume: number;
  blueLightFilter: boolean;
  brightness: number;
  desktopGridSnap: boolean;
  showDesktopIcons: boolean;
  taskbarAlignment: 'center' | 'left';
  lockPin: string;
  username: string;
  userAvatar: string;
  language: 'tr' | 'en' | 'de' | 'fr' | 'es';
  cursorStyle: 'default' | 'neon-cyan' | 'dark-stealth' | 'cyberpunk-amber' | 'emerald-matrix' | 'rose-crystal';
  isSetupCompleted: boolean;
  liquidGlass: boolean;
  visualEffects: boolean;
  lastOpenedFolder?: string;
}

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  action?: () => void;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
  submenu?: ContextMenuItem[];
}

export interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  items: ContextMenuItem[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: number;
  read: boolean;
  appIcon?: string;
}

export interface StickyNote {
  id: string;
  text: string;
  color: 'yellow' | 'blue' | 'green' | 'pink' | 'purple';
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
}
