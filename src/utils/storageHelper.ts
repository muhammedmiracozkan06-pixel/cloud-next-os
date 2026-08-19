import { FSItem } from '../types';

export interface StorageInfo {
  usedBytes: number;
  totalBytes: number;
  freeBytes: number;
  usedPercentage: number;
  formattedUsed: string;
  formattedTotal: string;
  formattedFree: string;
  usedFormatted: string;
  totalFormatted: string;
  freeFormatted: string;
  isRealQuota: boolean;
  fileCount: number;
  folderCount: number;
  vfsFileCount: number;
  vfsFolderCount: number;
}

export type StorageStats = StorageInfo;

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes <= 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const safeI = Math.min(i, sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, safeI)).toFixed(dm))} ${sizes[safeI]}`;
}

export async function getSystemStorageInfo(fileSystem: FSItem[]): Promise<StorageInfo> {
  const vfsBytes = fileSystem.reduce((acc, item) => {
    if (item.type === 'file') {
      const contentLen = item.content ? new Blob([item.content]).size : (item.size || 512);
      return acc + contentLen;
    }
    return acc + 256; // directory overhead
  }, 0);

  const fileCount = fileSystem.filter((f) => f.type === 'file').length;
  const folderCount = fileSystem.filter((f) => f.type === 'folder').length;

  let usedBytes = vfsBytes;
  let totalBytes = 1024 * 1024 * 1024; // 1 GB fallback
  let isRealQuota = false;

  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      if (estimate.quota && estimate.quota > 0) {
        totalBytes = estimate.quota;
        isRealQuota = true;
      }
      if (estimate.usage && estimate.usage > 0) {
        usedBytes = Math.max(estimate.usage, vfsBytes);
      }
    } catch {
      // Fallback
    }
  }

  const freeBytes = Math.max(0, totalBytes - usedBytes);
  const usedPercentage = Math.min(100, Math.max(0.1, Number(((usedBytes / totalBytes) * 100).toFixed(2))));

  const formattedUsed = formatBytes(usedBytes);
  const formattedTotal = formatBytes(totalBytes);
  const formattedFree = formatBytes(freeBytes);

  return {
    usedBytes,
    totalBytes,
    freeBytes,
    usedPercentage,
    formattedUsed,
    formattedTotal,
    formattedFree,
    usedFormatted: formattedUsed,
    totalFormatted: formattedTotal,
    freeFormatted: formattedFree,
    isRealQuota,
    fileCount,
    folderCount,
    vfsFileCount: fileCount,
    vfsFolderCount: folderCount
  };
}

