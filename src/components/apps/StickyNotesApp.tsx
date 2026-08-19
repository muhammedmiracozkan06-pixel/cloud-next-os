import React from 'react';
import { useOS } from '../../context/OSContext';
import { Icon } from '../common/Icon';
import { StickyNote } from '../../types';

export const StickyNotesApp: React.FC = () => {
  const { stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote } = useOS();

  const colors: Array<StickyNote['color']> = ['yellow', 'blue', 'green', 'pink', 'purple'];

  return (
    <div id="sticky-notes-app" className="h-full flex flex-col bg-slate-950 text-slate-100 select-none p-3 text-xs">
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <div className="font-semibold text-sm text-slate-200">Masaüstü Yapışkan Notları</div>
        <button
          onClick={() => addStickyNote('Yeni yapışkan not...', 'yellow')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold shadow transition-colors"
        >
          <Icon name="Plus" size={14} />
          <span>Yeni Not Ekle</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-3">
        {stickyNotes.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500">
            <Icon name="StickyNote" size={32} className="mb-2 opacity-40" />
            <p>Hiç yapışkan notunuz yok.</p>
          </div>
        ) : (
          stickyNotes.map((note) => (
            <div
              key={note.id}
              className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateStickyNote(note.id, { color: c })}
                      className={`w-4 h-4 rounded-full border ${
                        c === 'yellow' ? 'bg-amber-300' : c === 'blue' ? 'bg-sky-400' : c === 'green' ? 'bg-emerald-400' : c === 'pink' ? 'bg-pink-400' : 'bg-purple-400'
                      } ${note.color === c ? 'ring-2 ring-white' : 'border-slate-700'}`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => deleteStickyNote(note.id)}
                  className="p-1 rounded text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <Icon name="Trash2" size={13} />
                </button>
              </div>

              <textarea
                value={note.text}
                onChange={(e) => updateStickyNote(note.id, { text: e.target.value })}
                className="w-full h-16 bg-slate-950 p-2 rounded-lg text-slate-200 border border-slate-800 resize-none font-sans text-xs focus:outline-none focus:border-sky-500"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
};
