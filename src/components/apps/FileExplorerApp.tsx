import React, { useState, useRef, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { Icon } from '../common/Icon';
import { FSItem } from '../../types';
import { getTranslation } from '../../utils/translations';
import { getSystemStorageInfo, StorageInfo } from '../../utils/storageHelper';

export const FileExplorerApp: React.FC<{ initialFolderId?: string }> = ({ initialFolderId = 'desktop' }) => {
  const { 
    fileSystem, 
    createFile, 
    createFolder, 
    deleteFSItem, 
    renameFSItem, 
    openWindow, 
    showContextMenu, 
    importFileToVFS,
    settings,
    updateSettings
  } = useOS();

  const lang = settings.language;
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);

  // Storage info
  const [storageInfo, setStorageInfo] = useState<StorageInfo>({
    usedBytes: 0,
    totalBytes: 0,
    freeBytes: 0,
    formattedUsed: '0 MB',
    formattedTotal: '0 MB',
    formattedFree: '0 MB',
    usedPercentage: 0,
    isRealQuota: false,
    fileCount: 0,
    folderCount: 0
  });

  useEffect(() => {
    let isMounted = true;
    getSystemStorageInfo(fileSystem).then((info) => {
      if (isMounted) setStorageInfo(info);
    });
    return () => { isMounted = false; };
  }, [fileSystem]);

  const [currentFolderId, setCurrentFolderId] = useState<string>(
    initialFolderId !== 'desktop' ? initialFolderId : (settings.lastOpenedFolder || 'desktop')
  );
  const [history, setHistory] = useState<string[]>([
    initialFolderId !== 'desktop' ? initialFolderId : (settings.lastOpenedFolder || 'desktop')
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Rename modal
  const [renamingItem, setRenamingItem] = useState<FSItem | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Hidden file input for uploading from host machine
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentFolder = fileSystem.find((f) => f.id === currentFolderId) || fileSystem[0];

  const navigateTo = (folderId: string) => {
    if (folderId === currentFolderId) return;
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(folderId);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentFolderId(folderId);
    setSelectedItemId(null);
    setSearchQuery('');
    updateSettings({ lastOpenedFolder: folderId });
  };

  const handleBack = () => {
    if (historyIndex > 0) {
      setHistoryIndex((prev) => prev - 1);
      setCurrentFolderId(history[historyIndex - 1]);
      setSelectedItemId(null);
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex((prev) => prev + 1);
      setCurrentFolderId(history[historyIndex + 1]);
      setSelectedItemId(null);
    }
  };

  const handleUp = () => {
    if (currentFolder?.parentId) {
      navigateTo(currentFolder.parentId);
    }
  };

  const itemsInCurrentFolder = fileSystem.filter((item) => {
    if (searchQuery.trim()) {
      return item.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return item.parentId === currentFolderId;
  });

  const handleItemDoubleClick = (item: FSItem) => {
    if (item.type === 'folder') {
      navigateTo(item.id);
    } else {
      if (item.fileType === 'txt' || item.name.endsWith('.txt') || item.name.endsWith('.js') || item.name.endsWith('.json') || item.name.endsWith('.md')) {
        openWindow('notepad', { fileId: item.id, initialContent: item.content, fileName: item.name }, `${item.name} - AxionPad`);
      } else if (item.name.endsWith('.png') || item.name.endsWith('.jpg') || item.fileType === 'image') {
        openWindow('paint', { fileId: item.id }, `${item.name} - AxionPaint`);
      } else {
        openWindow('notepad', { fileId: item.id, initialContent: item.content, fileName: item.name }, `${item.name} - AxionPad`);
      }
    }
  };

  const downloadFile = (item: FSItem) => {
    const blob = new Blob([item.content || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = item.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCreateNewFolder = () => {
    const name = prompt(t('newFolder', 'New Folder Name:'), 'New Folder');
    if (name && name.trim()) {
      createFolder(name.trim(), currentFolderId);
    }
  };

  const handleCreateNewFile = () => {
    const name = prompt(t('newTextDoc', 'New Document Name:'), 'Note.txt');
    if (name && name.trim()) {
      createFile(name.trim(), currentFolderId, '');
    }
  };

  const handleUploadFromHost = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => {
        importFileToVFS(file, currentFolderId);
      });
    }
  };

  // Context menu on item
  const handleItemContextMenu = (e: React.MouseEvent, item: FSItem) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedItemId(item.id);

    const items = [
      {
        label: t('open', 'Open'),
        icon: item.type === 'folder' ? 'FolderOpen' : 'FileText',
        action: () => handleItemDoubleClick(item),
      },
      ...(item.type === 'file'
        ? [
            {
              label: t('editInNotepad', 'Edit in AxionPad'),
              icon: 'Edit3',
              action: () => openWindow('notepad', { fileId: item.id, initialContent: item.content, fileName: item.name }),
            },
            {
              label: t('downloadToDevice', 'Download to Device'),
              icon: 'Download',
              action: () => downloadFile(item),
            },
          ]
        : []),
      { separator: true },
      {
        label: t('rename', 'Rename'),
        icon: 'Edit',
        disabled: item.isProtected,
        action: () => {
          setRenamingItem(item);
          setRenameValue(item.name);
        },
      },
      {
        label: t('delete', 'Delete'),
        icon: 'Trash2',
        danger: true,
        disabled: item.isProtected,
        action: () => deleteFSItem(item.id),
      },
    ];

    showContextMenu(e.clientX, e.clientY, items);
  };

  // Context menu on empty area
  const handleAreaContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    showContextMenu(e.clientX, e.clientY, [
      {
        label: t('newFolder', 'New Folder'),
        icon: 'FolderPlus',
        action: handleCreateNewFolder,
      },
      {
        label: t('newTextDoc', 'New Text Document'),
        icon: 'FilePlus',
        action: handleCreateNewFile,
      },
      {
        label: t('uploadFile', 'Upload File from Host'),
        icon: 'Upload',
        action: () => fileInputRef.current?.click(),
      },
      { separator: true },
      {
        label: viewMode === 'grid' ? 'List View' : 'Grid View',
        icon: viewMode === 'grid' ? 'List' : 'Grid',
        action: () => setViewMode((v) => (v === 'grid' ? 'list' : 'grid')),
      },
    ]);
  };

  const submitRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (renamingItem && renameValue.trim()) {
      renameFSItem(renamingItem.id, renameValue.trim());
      setRenamingItem(null);
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-slate-100 select-none text-xs font-sans">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleUploadFromHost}
      />

      {/* Top Toolbar */}
      <div className="p-2 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1">
          <button
            onClick={handleBack}
            disabled={historyIndex === 0}
            className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition"
          >
            <Icon name="ArrowLeft" size={14} />
          </button>
          <button
            onClick={handleForward}
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition"
          >
            <Icon name="ArrowRight" size={14} />
          </button>
          <button
            onClick={handleUp}
            disabled={!currentFolder?.parentId}
            className="p-1.5 rounded hover:bg-slate-800 disabled:opacity-30 text-slate-300 transition"
          >
            <Icon name="ArrowUp" size={14} />
          </button>
        </div>

        {/* Address Bar */}
        <div className="flex-1 min-w-[200px] flex items-center gap-2 px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 font-mono">
          <Icon name="HardDrive" size={13} className="text-sky-400" />
          <span className="truncate">{currentFolder?.path || 'C:'}</span>
        </div>

        {/* Search */}
        <div className="relative w-44">
          <Icon name="Search" size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder', 'Search...')}
            className="w-full pl-7 pr-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleCreateNewFolder}
            title={t('newFolder', 'New Folder')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            <Icon name="FolderPlus" size={13} className="text-amber-400" />
            <span className="hidden sm:inline">{t('newFolder', 'New Folder')}</span>
          </button>
          <button
            onClick={handleCreateNewFile}
            title={t('newFile', 'New File')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
          >
            <Icon name="FilePlus" size={13} className="text-sky-400" />
            <span className="hidden sm:inline">{t('newFile', 'New File')}</span>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            title={t('uploadFile', 'Upload File')}
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-emerald-400 transition"
          >
            <Icon name="Upload" size={14} />
          </button>
          <button
            onClick={() => setViewMode((v) => (v === 'grid' ? 'list' : 'grid'))}
            className="p-1.5 rounded hover:bg-slate-800 text-slate-400 transition"
          >
            <Icon name={viewMode === 'grid' ? 'List' : 'Grid'} size={14} />
          </button>
        </div>
      </div>

      {/* Main Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className="w-48 border-r border-slate-800 bg-slate-900/40 p-2 space-y-4 overflow-y-auto hidden sm:block">
          <div>
            <div className="text-[10px] font-semibold text-slate-500 uppercase px-2 mb-1">
              {t('quickControls', 'Quick Access')}
            </div>
            <div className="space-y-0.5">
              <button
                onClick={() => navigateTo('desktop')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                  currentFolderId === 'desktop' ? 'bg-sky-500/20 text-sky-300 font-medium' : 'hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <Icon name="Monitor" size={14} className="text-sky-400" />
                <span>{t('desktopFolder', 'Desktop')}</span>
              </button>
              <button
                onClick={() => navigateTo('documents')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                  currentFolderId === 'documents' ? 'bg-sky-500/20 text-sky-300 font-medium' : 'hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <Icon name="FileText" size={14} className="text-amber-400" />
                <span>{t('documentsFolder', 'Documents')}</span>
              </button>
              <button
                onClick={() => navigateTo('downloads')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                  currentFolderId === 'downloads' ? 'bg-sky-500/20 text-sky-300 font-medium' : 'hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <Icon name="Download" size={14} className="text-emerald-400" />
                <span>{t('downloadsFolder', 'Downloads')}</span>
              </button>
              <button
                onClick={() => navigateTo('pictures')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                  currentFolderId === 'pictures' ? 'bg-sky-500/20 text-sky-300 font-medium' : 'hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <Icon name="Image" size={14} className="text-purple-400" />
                <span>{t('picturesFolder', 'Pictures')}</span>
              </button>
              <button
                onClick={() => navigateTo('system')}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                  currentFolderId === 'system' ? 'bg-sky-500/20 text-sky-300 font-medium' : 'hover:bg-slate-800/60 text-slate-300'
                }`}
              >
                <Icon name="Cpu" size={14} className="text-rose-400" />
                <span>{t('systemFolder', 'System')}</span>
              </button>
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold text-slate-500 uppercase px-2 mb-1">{t('thisPC', 'This PC')}</div>
            <button
              onClick={() => navigateTo('root')}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                currentFolderId === 'root' ? 'bg-sky-500/20 text-sky-300 font-medium' : 'hover:bg-slate-800/60 text-slate-300'
              }`}
            >
              <Icon name="HardDrive" size={14} className="text-sky-400" />
              <div className="flex-1 truncate">
                <div>{t('cloudDriveName', 'Cloud Drive (C:)')}</div>
                <div className="text-[9px] text-slate-500">{storageInfo.formattedUsed} / {storageInfo.formattedTotal}</div>
              </div>
            </button>
          </div>
        </div>

        {/* Right Files Area */}
        <div
          onContextMenu={handleAreaContextMenu}
          onClick={() => setSelectedItemId(null)}
          className="flex-1 p-3 overflow-y-auto bg-slate-950/60"
        >
          {itemsInCurrentFolder.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500">
              <Icon name="FolderOpen" size={36} className="mb-2 opacity-40" />
              <p>{t('emptyFolder', 'This folder is empty')}</p>
              <p className="text-[10px] text-slate-600 mt-1">{t('emptyFolderHint', 'Right-click to create a new file or folder')}</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
              {itemsInCurrentFolder.map((item) => {
                const isSelected = selectedItemId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItemId(item.id);
                    }}
                    onDoubleClick={() => handleItemDoubleClick(item)}
                    onContextMenu={(e) => handleItemContextMenu(e, item)}
                    className={`flex flex-col items-center p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-sky-500/20 border-sky-500/50 shadow-md text-white'
                        : 'bg-slate-900/40 border-transparent hover:bg-slate-900/80 text-slate-200'
                    }`}
                  >
                    <div className="w-12 h-12 flex items-center justify-center mb-1.5">
                      {item.type === 'folder' ? (
                        <Icon name="Folder" size={38} className="text-amber-400 fill-amber-400/20" />
                      ) : item.name.endsWith('.js') || item.name.endsWith('.json') ? (
                        <Icon name="FileCode" size={34} className="text-emerald-400" />
                      ) : item.name.endsWith('.png') || item.name.endsWith('.jpg') ? (
                        <Icon name="Image" size={34} className="text-purple-400" />
                      ) : item.name.endsWith('.zip') ? (
                        <Icon name="Archive" size={34} className="text-amber-500" />
                      ) : (
                        <Icon name="FileText" size={34} className="text-sky-400" />
                      )}
                    </div>
                    <span className="text-[11px] font-medium leading-tight max-w-full break-words line-clamp-2">
                      {item.name}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-slate-800 text-[11px] text-slate-500">
                <tr>
                  <th className="py-1.5 px-3 font-medium">{t('nameCol', 'Name')}</th>
                  <th className="py-1.5 px-3 font-medium w-32">{t('typeCol', 'Type')}</th>
                  <th className="py-1.5 px-3 font-medium w-24 text-right">{t('sizeCol', 'Size')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {itemsInCurrentFolder.map((item) => {
                  const isSelected = selectedItemId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItemId(item.id);
                      }}
                      onDoubleClick={() => handleItemDoubleClick(item)}
                      onContextMenu={(e) => handleItemContextMenu(e, item)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-sky-500/20 text-white' : 'hover:bg-slate-900/60 text-slate-300'
                      }`}
                    >
                      <td className="py-1.5 px-3 flex items-center gap-2">
                        {item.type === 'folder' ? (
                          <Icon name="Folder" size={16} className="text-amber-400" />
                        ) : (
                          <Icon name="FileText" size={16} className="text-sky-400" />
                        )}
                        <span className="font-medium truncate max-w-xs">{item.name}</span>
                      </td>
                      <td className="py-1.5 px-3 text-slate-500">
                        {item.type === 'folder' ? t('folderType', 'Folder') : `${item.name.split('.').pop()?.toUpperCase()} ${t('fileTypeSuffix', 'File')}`}
                      </td>
                      <td className="py-1.5 px-3 text-right font-mono text-slate-400">
                        {item.type === 'folder' ? '-' : `${item.size || 512} B`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="px-3 py-1.5 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between text-[11px] text-slate-400">
        <div>{itemsInCurrentFolder.length} {t('itemCount', 'items')}</div>
        <div>
          {t('vfsStorage', 'IndexedDB Cloud Storage')}: {storageInfo.formattedUsed} / {storageInfo.formattedTotal} ({storageInfo.usedPercentage}%)
        </div>
      </div>

      {/* Rename Modal */}
      {renamingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <form onSubmit={submitRename} className="w-80 bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-2xl">
            <h4 className="font-semibold text-sm mb-2 text-slate-100">{t('rename', 'Rename')}</h4>
            <input
              type="text"
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white mb-3 focus:outline-none focus:border-sky-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenamingItem(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs"
              >
                {t('cancel', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-sky-500 text-white font-medium text-xs hover:bg-sky-400"
              >
                {t('notepadSave', 'Save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
