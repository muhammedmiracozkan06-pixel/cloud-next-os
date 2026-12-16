import { FSItem } from '../types';
import { INITIAL_FS } from './fileSystem';

/**
 * Axion OS system file dependency table.
 * Each system file is tied to a feature. Delete / rename / move the file and
 * the feature stops working, exactly like a real Windows installation.
 */
export interface SysDep {
  path: string;
  name: string;
  /** Deleting this file crashes the system immediately (BSOD). */
  stopCode?: string;
  /** System cannot boot without this file. */
  bootCritical?: boolean;
  bootErrorCode?: string;
  /** Apps that fail to launch without this file ('all' = every app). */
  blocks?: string[] | 'all';
  /** Display driver: falls back to the Basic Display Adapter (no glass / effects). */
  graphics?: boolean;
  /** Audio driver: system sounds stop working. */
  audio?: boolean;
  impact: { tr: string; en: string };
}

export const SYSTEM_DEPS: SysDep[] = [
  {
    path: 'C:/System/kernel.sys',
    name: 'kernel.sys',
    stopCode: 'CRITICAL_PROCESS_DIED',
    bootCritical: true,
    bootErrorCode: '0xc0000098',
    impact: {
      tr: 'Axion çekirdeği silinirse sistem anında çöker ve onarılmadan açılmaz.',
      en: 'Without the Axion kernel the system crashes instantly and will not boot until repaired.',
    },
  },
  {
    path: 'C:/System/bootmgr.efi',
    name: 'bootmgr.efi',
    bootCritical: true,
    bootErrorCode: '0xc000000f',
    impact: {
      tr: 'Önyükleme yöneticisi silinirse bir sonraki yeniden başlatmada sistem açılmaz.',
      en: 'Without the boot manager the system will not start on the next restart.',
    },
  },
  {
    path: 'C:/System/System32/ntdll.dll',
    name: 'ntdll.dll',
    stopCode: 'SYSTEM_SERVICE_EXCEPTION',
    bootCritical: true,
    bootErrorCode: '0xc0000135',
    impact: {
      tr: 'Yerel sistem API kütüphanesi silinirse sistem çöker ve açılmaz.',
      en: 'Without the native system API library the system crashes and will not boot.',
    },
  },
  {
    path: 'C:/System/System32/kernel32.dll',
    name: 'kernel32.dll',
    blocks: 'all',
    impact: {
      tr: 'Hiçbir uygulama başlatılamaz (işlem oluşturma kütüphanesi eksik).',
      en: 'No application can be launched (process creation library is missing).',
    },
  },
  {
    path: 'C:/System/System32/cmd.exe',
    name: 'cmd.exe',
    blocks: ['terminal'],
    impact: {
      tr: 'Terminal / Komut İstemi açılmaz.',
      en: 'Terminal / Command Prompt will not open.',
    },
  },
  {
    path: 'C:/System/Drivers/webgpu_quantum.sys',
    name: 'webgpu_quantum.sys',
    graphics: true,
    impact: {
      tr: 'Ekran sürücüsü kaybolur: Temel Görüntü Bağdaştırıcısına geçilir, Liquid Glass ve görsel efektler kapanır.',
      en: 'Display driver is lost: falls back to the Basic Display Adapter, Liquid Glass and visual effects turn off.',
    },
  },
  {
    path: 'C:/System/Drivers/idb_nvme_controller.sys',
    name: 'idb_nvme_controller.sys',
    blocks: ['explorer', 'notepad', 'paint'],
    impact: {
      tr: 'Depolama sürücüsü kaybolur: Dosya Gezgini, AxionPad ve AxionPaint dosyalara erişemez.',
      en: 'Storage driver is lost: File Explorer, AxionPad and AxionPaint cannot access files.',
    },
  },
  {
    path: 'C:/System/Drivers/webaudio_dsp.sys',
    name: 'webaudio_dsp.sys',
    audio: true,
    blocks: ['music'],
    impact: {
      tr: 'Ses sürücüsü kaybolur: tüm sistem sesleri susar ve Müzik Çalar açılmaz.',
      en: 'Audio driver is lost: all system sounds go silent and the Music Player will not open.',
    },
  },
  {
    path: 'C:/System/Config/system.ini',
    name: 'system.ini',
    blocks: ['settings'],
    impact: {
      tr: 'Sistem yapılandırması kaybolur: Ayarlar uygulaması açılmaz.',
      en: 'System configuration is lost: the Settings app will not open.',
    },
  },
  {
    path: 'C:/System/Config/defender_database.db',
    name: 'defender_database.db',
    blocks: ['defender'],
    impact: {
      tr: 'Virüs imza veritabanı kaybolur: Axion Defender çalışmaz, gerçek zamanlı koruma kapanır.',
      en: 'Virus signature database is lost: Axion Defender stops working and real-time protection turns off.',
    },
  },
];

export const tx = (lang: string | undefined, tr: string, en: string) => (lang === 'tr' ? tr : en);

const exists = (fs: FSItem[], path: string) => fs.some((f) => f.path === path && f.type === 'file');

export interface IntegrityReport {
  missing: SysDep[];
  bootBroken: SysDep[];
  graphicsBroken: boolean;
  audioBroken: boolean;
  allBlocked: SysDep | null;
  blockedApps: Record<string, SysDep>;
}

export function computeIntegrity(fs: FSItem[]): IntegrityReport {
  const missing = SYSTEM_DEPS.filter((d) => !exists(fs, d.path));
  const blockedApps: Record<string, SysDep> = {};
  let allBlocked: SysDep | null = null;
  for (const d of missing) {
    if (d.blocks === 'all') allBlocked = allBlocked || d;
    else if (d.blocks) d.blocks.forEach((a) => { blockedApps[a] = blockedApps[a] || d; });
  }
  return {
    missing,
    bootBroken: missing.filter((d) => d.bootCritical),
    graphicsBroken: missing.some((d) => d.graphics),
    audioBroken: missing.some((d) => d.audio),
    allBlocked,
    blockedApps,
  };
}

/** System files affected if the given items are removed. */
export function depsForItems(items: FSItem[]): SysDep[] {
  const paths = new Set(items.map((i) => i.path));
  return SYSTEM_DEPS.filter((d) => paths.has(d.path));
}

/** Restore missing system files from the install image (sfc /scannow). */
export function repairSystemFiles(
  fs: FSItem[],
  scope: 'all' | 'boot' = 'all'
): { fs: FSItem[]; restored: SysDep[] } {
  const targets = SYSTEM_DEPS.filter((d) => (scope === 'boot' ? d.bootCritical : true) && !exists(fs, d.path));
  if (targets.length === 0) return { fs, restored: [] };
  let next = [...fs];
  for (const d of targets) {
    const original = INITIAL_FS.find((f) => f.path === d.path);
    if (!original) continue;
    // A renamed / moved copy is put back in place; otherwise the original is re-created.
    const renamedIdx = next.findIndex((f) => f.id === original.id);
    const restoredItem: FSItem = { ...original, createdAt: Date.now(), updatedAt: Date.now() };
    if (renamedIdx >= 0) next[renamedIdx] = restoredItem;
    else next = [...next.filter((f) => f.path !== d.path), restoredItem];
  }
  return { fs: next, restored: targets };
}
