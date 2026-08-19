import React, { useState } from 'react';
import { useOS } from '../context/OSContext';
import { Icon } from './common/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { getTranslation } from '../utils/translations';

export const CalendarPopup: React.FC = () => {
  const { isCalendarOpen, setIsCalendarOpen, settings } = useOS();
  const lang = settings.language || 'tr';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);
  const isLight = settings.themeMode === 'light';

  const [currentDate, setCurrentDate] = useState(new Date());

  if (!isCalendarOpen) return null;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const startingCol = (firstDay + 6) % 7;

  const monthNamesTr = [
    'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
    'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
  ];
  const monthNamesEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthNamesDe = [
    'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
    'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'
  ];
  const monthNamesFr = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  const monthNamesEs = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const monthNames =
    lang === 'tr' ? monthNamesTr : lang === 'de' ? monthNamesDe : lang === 'fr' ? monthNamesFr : lang === 'es' ? monthNamesEs : monthNamesEn;

  const weekdaysTr = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const weekdaysEn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekdaysDe = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const weekdaysFr = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const weekdaysEs = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  const weekdays =
    lang === 'tr' ? weekdaysTr : lang === 'de' ? weekdaysDe : lang === 'fr' ? weekdaysFr : lang === 'es' ? weekdaysEs : weekdaysEn;

  const today = new Date();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const locale = lang === 'tr' ? 'tr-TR' : lang === 'de' ? 'de-DE' : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-US';

  return (
    <AnimatePresence>
      <motion.div
        id="calendar-popup-panel"
        initial={{ opacity: 0, y: 15, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 15, scale: 0.96 }}
        transition={{ duration: 0.15 }}
        className={`fixed bottom-14 right-2 z-[9999] w-80 backdrop-blur-3xl border rounded-3xl shadow-2xl p-4 select-none text-xs transition-colors ${
          isLight
            ? 'bg-white/95 border-slate-200/90 text-slate-800 shadow-slate-900/15'
            : 'bg-zinc-900/95 border-zinc-800/90 text-zinc-100 shadow-black/80'
        }`}
      >
        {/* Large Time Display */}
        <div className={`pb-3 border-b flex items-center justify-between ${isLight ? 'border-slate-200' : 'border-zinc-800'}`}>
          <div>
            <div className={`text-2xl font-light font-mono ${isLight ? 'text-slate-900' : 'text-zinc-100'}`}>
              {today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </div>
            <div className="text-xs text-blue-500 font-medium mt-0.5">
              {today.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>
          <button
            onClick={() => setIsCalendarOpen(false)}
            className={`p-1.5 rounded-xl transition-colors ${
              isLight ? 'hover:bg-slate-200 text-slate-500' : 'hover:bg-zinc-800 text-zinc-400'
            }`}
          >
            <Icon name="X" size={15} />
          </button>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between py-2">
          <span className={`font-bold ${isLight ? 'text-slate-800' : 'text-zinc-200'}`}>
            {monthNames[month]} {year}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={prevMonth}
              className={`p-1.5 rounded-xl transition-colors ${
                isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-zinc-800 text-zinc-400'
              }`}
            >
              <Icon name="ChevronLeft" size={14} />
            </button>
            <button
              onClick={nextMonth}
              className={`p-1.5 rounded-xl transition-colors ${
                isLight ? 'hover:bg-slate-200 text-slate-600' : 'hover:bg-zinc-800 text-zinc-400'
              }`}
            >
              <Icon name="ChevronRight" size={14} />
            </button>
          </div>
        </div>

        {/* Week Days Header */}
        <div className={`grid grid-cols-7 gap-1 text-center font-semibold text-[10px] mb-1 ${
          isLight ? 'text-slate-400' : 'text-zinc-500'
        }`}>
          {weekdays.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 text-center font-mono">
          {Array.from({ length: startingCol }).map((_, i) => (
            <div key={`empty-${i}`} className="w-8 h-8" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const isToday =
              dayNum === today.getDate() &&
              month === today.getMonth() &&
              year === today.getFullYear();

            return (
              <button
                key={`day-${dayNum}`}
                className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs transition-colors ${
                  isToday
                    ? 'bg-blue-600 font-bold text-white shadow-md shadow-blue-500/40'
                    : isLight
                    ? 'text-slate-700 hover:bg-slate-100'
                    : 'text-zinc-300 hover:bg-zinc-800'
                }`}
              >
                {dayNum}
              </button>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
