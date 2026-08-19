import React, { useState, useEffect } from 'react';
import { sounds } from '../../utils/audio';

interface Cell {
  row: number;
  col: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
}

export const MinesweeperApp: React.FC = () => {
  const [rows] = useState(9);
  const [cols] = useState(9);
  const [minesCount] = useState(10);
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [flagsRemaining, setFlagsRemaining] = useState(10);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const initBoard = () => {
    const newGrid: Cell[][] = [];
    for (let r = 0; r < rows; r++) {
      const row: Cell[] = [];
      for (let c = 0; c < cols; c++) {
        row.push({
          row: r,
          col: c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0
        });
      }
      newGrid.push(row);
    }

    // Place mines
    let placed = 0;
    while (placed < minesCount) {
      const randR = Math.floor(Math.random() * rows);
      const randC = Math.floor(Math.random() * cols);
      if (!newGrid[randR][randC].isMine) {
        newGrid[randR][randC].isMine = true;
        placed++;
      }
    }

    // Count neighbors
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!newGrid[r][c].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && newGrid[nr][nc].isMine) {
                count++;
              }
            }
          }
          newGrid[r][c].neighborMines = count;
        }
      }
    }

    setGrid(newGrid);
    setGameOver(false);
    setGameWon(false);
    setFlagsRemaining(minesCount);
    setTimer(0);
    setIsRunning(false);
  };

  useEffect(() => {
    initBoard();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isRunning && !gameOver && !gameWon) {
      interval = setInterval(() => setTimer((t) => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, gameOver, gameWon]);

  const revealCell = (r: number, c: number) => {
    if (gameOver || gameWon || grid[r][c].isRevealed || grid[r][c].isFlagged) return;

    if (!isRunning) setIsRunning(true);

    const cell = grid[r][c];

    if (cell.isMine) {
      // Game Over
      sounds.playError();
      setGameOver(true);
      setIsRunning(false);
      // Reveal all mines
      setGrid((prev) =>
        prev.map((row) =>
          row.map((cl) => (cl.isMine ? { ...cl, isRevealed: true } : cl))
        )
      );
      return;
    }

    sounds.playClick();

    // Flood fill algorithm
    const newGrid = grid.map((row) => row.map((cl) => ({ ...cl })));
    const flood = (rowIdx: number, colIdx: number) => {
      if (
        rowIdx < 0 ||
        rowIdx >= rows ||
        colIdx < 0 ||
        colIdx >= cols ||
        newGrid[rowIdx][colIdx].isRevealed ||
        newGrid[rowIdx][colIdx].isFlagged
      ) {
        return;
      }
      newGrid[rowIdx][colIdx].isRevealed = true;
      if (newGrid[rowIdx][colIdx].neighborMines === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            flood(rowIdx + dr, colIdx + dc);
          }
        }
      }
    };

    flood(r, c);
    setGrid(newGrid);

    // Check win condition
    let unrevealedSafe = 0;
    for (let rIdx = 0; rIdx < rows; rIdx++) {
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        if (!newGrid[rIdx][cIdx].isMine && !newGrid[rIdx][cIdx].isRevealed) {
          unrevealedSafe++;
        }
      }
    }

    if (unrevealedSafe === 0) {
      setGameWon(true);
      setIsRunning(false);
      sounds.playStartup();
    }
  };

  const toggleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (gameOver || gameWon || grid[r][c].isRevealed) return;

    const currentFlag = grid[r][c].isFlagged;
    if (!currentFlag && flagsRemaining <= 0) return;

    sounds.playClick();
    setGrid((prev) =>
      prev.map((row, rIdx) =>
        row.map((cell, cIdx) =>
          rIdx === r && cIdx === c ? { ...cell, isFlagged: !currentFlag } : cell
        )
      )
    );
    setFlagsRemaining((prev) => (currentFlag ? prev + 1 : prev - 1));
  };

  const getNumberColor = (num: number) => {
    switch (num) {
      case 1: return 'text-blue-400 font-bold';
      case 2: return 'text-emerald-400 font-bold';
      case 3: return 'text-red-400 font-bold';
      case 4: return 'text-indigo-400 font-bold';
      case 5: return 'text-amber-500 font-bold';
      case 6: return 'text-cyan-400 font-bold';
      default: return 'text-purple-400 font-bold';
    }
  };

  return (
    <div id="minesweeper-app" className="h-full flex flex-col items-center justify-center bg-slate-950 text-slate-100 select-none p-4 text-xs">
      {/* Header Bar */}
      <div className="w-72 bg-slate-900 border-2 border-slate-700 rounded-t-xl p-2.5 flex items-center justify-between shadow-md mb-1">
        <div className="px-3 py-1 bg-black rounded font-mono font-bold text-red-500 text-base tracking-widest border border-slate-800">
          {String(flagsRemaining).padStart(3, '0')}
        </div>

        <button
          onClick={initBoard}
          className="text-2xl p-1 rounded-lg hover:bg-slate-800 active:scale-95 transition-transform"
          title="Yeniden Başlat"
        >
          {gameOver ? '😵' : gameWon ? '😎' : isRunning ? '😮' : '🙂'}
        </button>

        <div className="px-3 py-1 bg-black rounded font-mono font-bold text-red-500 text-base tracking-widest border border-slate-800">
          {String(Math.min(999, timer)).padStart(3, '0')}
        </div>
      </div>

      {/* Mines Grid */}
      <div className="w-72 bg-slate-900 border-2 border-slate-700 rounded-b-xl p-2 shadow-2xl">
        <div className="grid grid-cols-9 gap-1">
          {grid.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                onClick={() => revealCell(r, c)}
                onContextMenu={(e) => toggleFlag(e, r, c)}
                className={`w-7 h-7 rounded text-xs font-mono font-bold flex items-center justify-center transition-all ${
                  cell.isRevealed
                    ? cell.isMine
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-950 border border-slate-800'
                    : 'bg-slate-800 hover:bg-slate-700 border-t-2 border-l-2 border-slate-600 border-b-2 border-r-2 border-slate-900 shadow-sm active:border-none'
                }`}
              >
                {cell.isRevealed ? (
                  cell.isMine ? (
                    '💣'
                  ) : cell.neighborMines > 0 ? (
                    <span className={getNumberColor(cell.neighborMines)}>{cell.neighborMines}</span>
                  ) : (
                    ''
                  )
                ) : cell.isFlagged ? (
                  '🚩'
                ) : (
                  ''
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Game status message */}
      <div className="mt-3 text-center text-[11px] text-slate-400">
        {gameWon && <span className="text-emerald-400 font-bold">Tebrikler! Mayın tarlasını temizlediniz! 🎉</span>}
        {gameOver && <span className="text-red-400 font-bold">Mayına bastınız! Yeniden başlamak için yüze tıklayın.</span>}
        {!gameOver && !gameWon && <span>Sol tık: Aç | Sağ tık: Bayrak koy</span>}
      </div>
    </div>
  );
};
