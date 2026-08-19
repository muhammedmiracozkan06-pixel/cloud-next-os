import React, { useState, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { getTranslation } from '../../utils/translations';
import { Icon } from '../common/Icon';

interface NotepadAppProps {
  fileId?: string;
  initialContent?: string;
  fileName?: string;
}

export const NotepadApp: React.FC<NotepadAppProps> = ({ fileId, initialContent = '', fileName }) => {
  const { fileSystem, updateFileContent, createFile, addNotification, settings } = useOS();
  const lang = settings.language;
  const isLight = settings.themeMode === 'light';

  const defaultDocName = fileName || getTranslation(lang, 'untitledDoc', 'Untitled.txt');
  const [content, setContent] = useState(initialContent);
  const [currentFileId, setCurrentFileId] = useState<string | undefined>(fileId);
  const [currentName, setCurrentName] = useState(defaultDocName);
  const [fontSize, setFontSize] = useState(14);
  const [wordWrap, setWordWrap] = useState(true);
  const [isSaved, setIsSaved] = useState(true);

  // Sync if fileId changes or on load
  useEffect(() => {
    if (fileId) {
      const file = fileSystem.find((f) => f.id === fileId);
      if (file) {
        setContent(file.content || '');
        setCurrentName(file.name);
        setCurrentFileId(file.id);
        setIsSaved(true);
      }
    }
  }, [fileId, fileSystem]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    setIsSaved(false);
  };

  const handleSave = () => {
    const savedTitle = getTranslation(lang, 'notepadSaved', 'Saved');
    if (currentFileId) {
      updateFileContent(currentFileId, content);
      setIsSaved(true);
      const msg = `${currentName} ${getTranslation(lang, 'notepadSaveSuccess', 'File updated successfully.')}`;
      addNotification(savedTitle, msg, 'success', 'Save');
    } else {
      const desktopFolder = fileSystem.find((f) => f.id === 'desktop') || fileSystem[0];
      const newFile = createFile(currentName, desktopFolder?.id || 'root', content, 'txt');
      setCurrentFileId(newFile.id);
      setIsSaved(true);
      const msg = `${currentName} ${getTranslation(lang, 'notepadSavedToDesktop', 'Saved to Desktop.')}`;
      addNotification(savedTitle, msg, 'success', 'Save');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = currentName.endsWith('.txt') ? currentName : `${currentName}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleNew = () => {
    setContent('');
    setCurrentFileId(undefined);
    setCurrentName(getTranslation(lang, 'newDocName', 'New_Document.txt'));
    setIsSaved(true);
  };

  const lineCount = content.split('\n').length;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <div
      id="notepad-app"
      className={`h-full flex flex-col select-none text-xs ${
        isLight ? 'bg-slate-50 text-slate-800' : 'bg-slate-950 text-slate-200'
      }`}
    >
      {/* Menu Bar / Toolbar */}
      <div
        className={`flex items-center justify-between px-3 py-2 border-b select-none transition-colors ${
          isLight
            ? 'border-slate-200 bg-white/90 text-slate-700'
            : 'border-slate-800 bg-slate-900/90 text-slate-300'
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleNew}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors font-medium ${
              isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-slate-800 text-slate-300'
            }`}
            title={getTranslation(lang, 'notepadNew', 'New')}
          >
            <Icon name="FilePlus" size={14} className="text-sky-500" />
            <span>{getTranslation(lang, 'notepadNew', 'New')}</span>
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors font-semibold ${
              isLight
                ? 'hover:bg-sky-50 text-sky-600'
                : 'hover:bg-sky-950/60 text-sky-400'
            }`}
            title={getTranslation(lang, 'notepadSave', 'Save')}
          >
            <Icon name="Save" size={14} />
            <span>
              {getTranslation(lang, 'notepadSave', 'Save')} {!isSaved && '•'}
            </span>
          </button>
          <button
            onClick={handleDownload}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors font-medium ${
              isLight ? 'hover:bg-slate-100 text-slate-700' : 'hover:bg-slate-800 text-slate-300'
            }`}
            title={getTranslation(lang, 'notepadDownload', 'Download')}
          >
            <Icon name="Download" size={14} className="text-emerald-500" />
            <span>{getTranslation(lang, 'notepadDownload', 'Download')}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Font Size controls */}
          <div
            className={`flex items-center gap-1 px-1.5 py-0.5 rounded-lg border ${
              isLight ? 'bg-slate-100/80 border-slate-200' : 'bg-slate-800/80 border-slate-700'
            }`}
          >
            <button
              onClick={() => setFontSize((s) => Math.max(10, s - 1))}
              className={`px-1.5 py-0.5 rounded hover:bg-black/10 font-mono text-[11px] ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
              title={getTranslation(lang, 'notepadDecreaseFont', 'Decrease Font Size')}
            >
              A-
            </button>
            <span className="text-[11px] font-mono font-medium px-1 min-w-[28px] text-center opacity-75">
              {fontSize}px
            </span>
            <button
              onClick={() => setFontSize((s) => Math.min(28, s + 1))}
              className={`px-1.5 py-0.5 rounded hover:bg-black/10 font-mono text-[11px] ${
                isLight ? 'text-slate-600' : 'text-slate-300'
              }`}
              title={getTranslation(lang, 'notepadIncreaseFont', 'Increase Font Size')}
            >
              A+
            </button>
          </div>

          {/* Word Wrap Toggle */}
          <button
            onClick={() => setWordWrap((w) => !w)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
              wordWrap
                ? isLight
                  ? 'bg-sky-50 border-sky-300 text-sky-700'
                  : 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                : isLight
                ? 'border-slate-200 text-slate-500 hover:bg-slate-100'
                : 'border-slate-800 text-slate-500 hover:bg-slate-800'
            }`}
            title={getTranslation(lang, 'notepadWordWrap', 'Word Wrap')}
          >
            {getTranslation(lang, 'notepadWordWrap', 'Word Wrap')}
          </button>
        </div>
      </div>

      {/* Editor Textarea */}
      <div className={`flex-1 p-3 overflow-hidden ${isLight ? 'bg-white' : 'bg-slate-950'}`}>
        <textarea
          autoFocus
          value={content}
          onChange={handleTextChange}
          style={{ fontSize: `${fontSize}px` }}
          wrap={wordWrap ? 'soft' : 'off'}
          placeholder={getTranslation(lang, 'notepadPlaceholder', 'Start typing your document here...')}
          className={`w-full h-full p-2 font-mono resize-none border-none outline-none focus:ring-0 leading-relaxed ${
            isLight
              ? 'bg-transparent text-slate-900 placeholder:text-slate-400'
              : 'bg-transparent text-slate-100 placeholder:text-slate-600'
          }`}
        />
      </div>

      {/* Status Bar */}
      <div
        className={`px-4 py-1.5 border-t flex items-center justify-between text-[11px] transition-colors ${
          isLight
            ? 'border-slate-200 bg-slate-100 text-slate-600'
            : 'border-slate-800 bg-slate-900/90 text-slate-400'
        }`}
      >
        <div className="flex items-center gap-4 font-mono">
          <span>
            {getTranslation(lang, 'notepadLines', 'Lines')}: {lineCount}
          </span>
          <span>
            {getTranslation(lang, 'notepadWords', 'Words')}: {wordCount}
          </span>
          <span>
            {getTranslation(lang, 'notepadChars', 'Chars')}: {charCount}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono">UTF-8</span>
          <span
            className={`font-medium flex items-center gap-1.5 ${
              isSaved
                ? isLight
                  ? 'text-emerald-600'
                  : 'text-emerald-400'
                : isLight
                ? 'text-amber-600'
                : 'text-amber-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${isSaved ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}
            />
            {isSaved
              ? getTranslation(lang, 'notepadSaved', 'Saved')
              : getTranslation(lang, 'notepadUnsaved', 'Unsaved Changes')}
          </span>
        </div>
      </div>
    </div>
  );
};
