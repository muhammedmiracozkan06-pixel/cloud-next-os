import React, { useState } from 'react';
import { Icon } from '../common/Icon';

export const CalculatorApp: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [isScientific, setIsScientific] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const handleDigit = (digit: string) => {
    if (display === '0' || display === 'Hata') {
      setDisplay(digit);
    } else {
      setDisplay((prev) => prev + digit);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleBackspace = () => {
    if (display.length === 1 || display === 'Hata') {
      setDisplay('0');
    } else {
      setDisplay((prev) => prev.slice(0, -1));
    }
  };

  const handleEquals = () => {
    try {
      const fullExpr = equation + display;
      const sanitized = fullExpr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/[^0-9+\-*/().]/g, '');
      // eslint-disable-next-line no-new-func
      const result = Function(`'use strict'; return (${sanitized})`)();
      const formatted = Number.isFinite(result) ? String(Number(result.toFixed(8))) : 'Hata';
      setHistory((prev) => [`${fullExpr} = ${formatted}`, ...prev.slice(0, 15)]);
      setDisplay(formatted);
      setEquation('');
    } catch {
      setDisplay('Hata');
    }
  };

  const handleFunction = (fn: string) => {
    const num = parseFloat(display);
    if (isNaN(num)) return;
    let res = 0;
    switch (fn) {
      case 'sqrt':
        res = Math.sqrt(num);
        break;
      case 'sqr':
        res = num * num;
        break;
      case 'inv':
        res = 1 / num;
        break;
      case 'sin':
        res = Math.sin((num * Math.PI) / 180);
        break;
      case 'cos':
        res = Math.cos((num * Math.PI) / 180);
        break;
      case 'tan':
        res = Math.tan((num * Math.PI) / 180);
        break;
      case 'log':
        res = Math.log10(num);
        break;
      case 'ln':
        res = Math.log(num);
        break;
      case 'pi':
        res = Math.PI;
        break;
      case 'neg':
        res = -num;
        break;
    }
    setDisplay(Number.isFinite(res) ? String(Number(res.toFixed(8))) : 'Hata');
  };

  return (
    <div id="calculator-app" className="h-full flex flex-col bg-slate-950 text-slate-100 select-none p-3 text-xs">
      {/* Header Mode Switch */}
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-slate-300 text-sm">
          {isScientific ? 'Bilimsel Hesap Makinesi' : 'Standart Hesap Makinesi'}
        </span>
        <button
          onClick={() => setIsScientific(!isScientific)}
          className={`px-2 py-1 rounded text-[11px] border transition-colors ${
            isScientific ? 'bg-sky-500/20 border-sky-500/40 text-sky-300' : 'bg-slate-900 border-slate-700 text-slate-400'
          }`}
        >
          {isScientific ? 'Standart Mod' : 'Bilimsel Mod'}
        </button>
      </div>

      {/* Screen Display */}
      <div className="p-3 bg-slate-900/90 border border-slate-800 rounded-xl mb-3 flex flex-col justify-end text-right h-24 shadow-inner">
        <span className="text-slate-500 text-xs font-mono h-5 overflow-hidden">{equation}</span>
        <span className="text-2xl font-bold font-mono text-white tracking-tight truncate">{display}</span>
      </div>

      {/* Scientific Keypad if enabled */}
      {isScientific && (
        <div className="grid grid-cols-5 gap-1.5 mb-1.5">
          <button onClick={() => handleFunction('sin')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">sin</button>
          <button onClick={() => handleFunction('cos')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">cos</button>
          <button onClick={() => handleFunction('tan')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">tan</button>
          <button onClick={() => handleFunction('log')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">log</button>
          <button onClick={() => handleFunction('ln')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">ln</button>
          <button onClick={() => handleFunction('pi')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">π</button>
          <button onClick={() => handleFunction('sqr')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">x²</button>
          <button onClick={() => handleFunction('sqrt')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">√x</button>
          <button onClick={() => handleFunction('inv')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">1/x</button>
          <button onClick={() => handleFunction('neg')} className="p-2 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono">±</button>
        </div>
      )}

      {/* Main Standard Keypad */}
      <div className="grid grid-cols-4 gap-1.5 flex-1">
        <button onClick={handleClear} className="p-2.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 font-semibold border border-red-500/30">C</button>
        <button onClick={handleBackspace} className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 flex items-center justify-center">
          <Icon name="Delete" size={16} />
        </button>
        <button onClick={() => handleOperator('%')} className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-400 font-semibold">%</button>
        <button onClick={() => handleOperator('÷')} className="p-2.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-semibold text-base">÷</button>

        <button onClick={() => handleDigit('7')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">7</button>
        <button onClick={() => handleDigit('8')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">8</button>
        <button onClick={() => handleDigit('9')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">9</button>
        <button onClick={() => handleOperator('×')} className="p-2.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-semibold text-base">×</button>

        <button onClick={() => handleDigit('4')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">4</button>
        <button onClick={() => handleDigit('5')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">5</button>
        <button onClick={() => handleDigit('6')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">6</button>
        <button onClick={() => handleOperator('-')} className="p-2.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-semibold text-base">-</button>

        <button onClick={() => handleDigit('1')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">1</button>
        <button onClick={() => handleDigit('2')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">2</button>
        <button onClick={() => handleDigit('3')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">3</button>
        <button onClick={() => handleOperator('+')} className="p-2.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 font-semibold text-base">+</button>

        <button onClick={() => handleDigit('0')} className="col-span-2 p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">0</button>
        <button onClick={() => handleDigit('.')} className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-100 font-bold text-sm">.</button>
        <button onClick={handleEquals} className="p-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-bold text-base shadow-lg shadow-sky-500/20">=</button>
      </div>
    </div>
  );
};
