import { AppDefinition } from '../types';
import { Language, getTranslation } from './translations';

export const APPS: Record<string, AppDefinition> = {
  explorer: {
    id: 'explorer',
    name: 'Dosya Gezgini',
    icon: 'Folder',
    category: 'system',
    description: 'Dosyaları, klasörleri ve bulut depolama alanını yönetin.',
    defaultWidth: 800,
    defaultHeight: 540,
    minWidth: 580,
    minHeight: 390,
    pinnedToTaskbar: true,
    desktopIcon: true,
  },
  browser: {
    id: 'browser',
    name: 'AxionBrowser',
    icon: 'Globe',
    category: 'utilities',
    description: 'Hızlı ve güvenli bulut web tarayıcısı.',
    defaultWidth: 860,
    defaultHeight: 580,
    minWidth: 600,
    minHeight: 400,
    pinnedToTaskbar: true,
    desktopIcon: true,
  },
  notepad: {
    id: 'notepad',
    name: 'AxionPad',
    icon: 'FileText',
    category: 'productivity',
    description: 'Hafif ve güçlü metin ve kod düzenleyicisi.',
    defaultWidth: 660,
    defaultHeight: 480,
    minWidth: 420,
    minHeight: 300,
    pinnedToTaskbar: true,
    desktopIcon: true,
  },
  terminal: {
    id: 'terminal',
    name: 'Terminal CLI',
    icon: 'Terminal',
    category: 'utilities',
    description: 'Komut satırı arayüzü ve sistem teşhis aracı.',
    defaultWidth: 720,
    defaultHeight: 460,
    minWidth: 500,
    minHeight: 320,
    pinnedToTaskbar: true,
    desktopIcon: true,
  },
  settings: {
    id: 'settings',
    name: 'Ayarlar',
    icon: 'Settings',
    category: 'system',
    description: 'Duvar kağıdı, temalar, ses, dil ve sistem seçenekleri.',
    defaultWidth: 760,
    defaultHeight: 530,
    minWidth: 560,
    minHeight: 400,
    pinnedToTaskbar: true,
    desktopIcon: true,
  },
  defender: {
    id: 'defender',
    name: 'Axion Defender Güvenlik',
    icon: 'ShieldCheck',
    category: 'system',
    description: 'Bulut antivirüs, gerçek zamanlı koruma ve güvenlik duvarı.',
    defaultWidth: 780,
    defaultHeight: 540,
    minWidth: 580,
    minHeight: 420,
    pinnedToTaskbar: false,
    desktopIcon: true,
  },
  taskmgr: {
    id: 'taskmgr',
    name: 'Görev Yöneticisi',
    icon: 'Activity',
    category: 'system',
    description: 'Süreçleri, CPU, Bellek, Disk ve Ağ kullanımını izleyin.',
    defaultWidth: 740,
    defaultHeight: 520,
    minWidth: 540,
    minHeight: 400,
    pinnedToTaskbar: false,
    desktopIcon: true,
  },
  calculator: {
    id: 'calculator',
    name: 'Hesap Makinesi',
    icon: 'Calculator',
    category: 'utilities',
    description: 'Standart ve bilimsel hesaplama aracı.',
    defaultWidth: 360,
    defaultHeight: 510,
    minWidth: 320,
    minHeight: 440,
    pinnedToTaskbar: false,
    desktopIcon: true,
  },
  paint: {
    id: 'paint',
    name: 'AxionPaint',
    icon: 'Palette',
    category: 'productivity',
    description: 'Çizim yapın, görseller oluşturun ve sanal diske kaydedin.',
    defaultWidth: 740,
    defaultHeight: 540,
    minWidth: 540,
    minHeight: 400,
    pinnedToTaskbar: false,
    desktopIcon: true,
  },
  music: {
    id: 'music',
    name: 'Lo-Fi Müzik Çalar',
    icon: 'Music',
    category: 'media',
    description: 'Rahatlatıcı sentetik ortam sesleri ve görselleştirici.',
    defaultWidth: 500,
    defaultHeight: 440,
    minWidth: 420,
    minHeight: 380,
    pinnedToTaskbar: false,
    desktopIcon: true,
  },
  minesweeper: {
    id: 'minesweeper',
    name: 'Mayın Tarlası',
    icon: 'Bomb',
    category: 'games',
    description: 'Klasik retro mayın arama oyunu.',
    defaultWidth: 400,
    defaultHeight: 480,
    minWidth: 340,
    minHeight: 420,
    pinnedToTaskbar: false,
    desktopIcon: true,
  },
  stickynotes: {
    id: 'stickynotes',
    name: 'Yapışkan Notlar',
    icon: 'StickyNote',
    category: 'productivity',
    description: 'Masaüstüne hızlı renkli notlar ekleyin.',
    defaultWidth: 420,
    defaultHeight: 460,
    minWidth: 340,
    minHeight: 320,
    pinnedToTaskbar: false,
    desktopIcon: false,
  }
};

export function getLocalizedApp(app: AppDefinition, lang: Language): AppDefinition {
  const nameKey = `app_${app.id}_name`;
  const descKey = `app_${app.id}_desc`;
  return {
    ...app,
    name: getTranslation(lang, nameKey, app.name),
    description: getTranslation(lang, descKey, app.description)
  };
}

export function getLocalizedApps(lang: Language): Record<string, AppDefinition> {
  const result: Record<string, AppDefinition> = {};
  for (const [id, def] of Object.entries(APPS)) {
    result[id] = getLocalizedApp(def, lang);
  }
  return result;
}

export function getLocalizedAppsList(lang: Language): AppDefinition[] {
  return Object.values(getLocalizedApps(lang));
}
