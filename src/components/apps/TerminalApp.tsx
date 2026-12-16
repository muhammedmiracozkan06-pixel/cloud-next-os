import React, { useState, useEffect, useRef } from 'react';
import { useOS } from '../../context/OSContext';
import { getSystemStorageInfo } from '../../utils/storageHelper';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system';
  content: string;
}

export const TerminalApp: React.FC = () => {
  const { 
    fileSystem, 
    createFile, 
    createFolder, 
    deleteFSItem, 
    repairSystem,
    renameFSItem,
    processes, 
    killProcess, 
    restartOS, 
    openWindow
  } = useOS();

  const [lines, setLines] = useState<TerminalLine[]>([
    {
      id: 'welcome',
      type: 'system',
      content: `Axion OS Web Terminal [Version 7.0.4.0 x86/x64]
(c) Axion OS Project. Web Virtual Operating System.

Type 'apps', 'help', 'neofetch', or 'matrix' to begin.`
    }
  ]);

  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [currentPath, setCurrentPath] = useState('C:\\Users\\Administrator');
  const [isMatrixMode, setIsMatrixMode] = useState(false);
  const [customTextColor, setCustomTextColor] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const normalizePath = (p: string) => p.replace(/\\/g, '/');

  const handleCommand = async (cmdStr: string) => {
    const trimmed = cmdStr.trim();
    if (!trimmed) return;

    setHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);

    const userLine: TerminalLine = {
      id: 'in_' + Date.now(),
      type: 'input',
      content: `${currentPath}> ${trimmed}`
    };

    const parts = trimmed.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);
    const fullArgStr = args.join(' ');

    let outputLine: TerminalLine | null = null;

    switch (command) {
      case 'axion':
      case 'axionos':
      case 'about':
        outputLine = {
          id: 'out_' + Date.now(),
          type: 'output',
          content: `
   █████╗ ██╗  ██╗██╗ ██████╗ ███╗   ██╗
  ██╔══██╗╚██╗██╔╝██║██╔═══██╗████╗  ██║
  ███████║ ╚███╔╝ ██║██║   ██║██╔██╗ ██║
  ██╔══██║ ██╔██╗ ██║██║   ██║██║╚██╗██║
  ██║  ██║██╔╝ ██╗██║╚██████╔╝██║ ╚████║
  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝ ╚═════╝ ╚═╝  ╚═══╝

  Axion OS - Modern Web Operating System (v7.0)
  Virtual Storage: IndexedDB VFS
  Theme Engine: Liquid Glass & Light/Dark Mode
          `
        };
        break;

      case 'sfc': {
        if (args[0]?.toLowerCase() !== '/scannow') {
          outputLine = { id: 'out_' + Date.now(), type: 'output', content: 'Usage: SFC /SCANNOW' };
        } else {
          const repaired = repairSystem('all');
          outputLine = {
            id: 'out_' + Date.now(),
            type: repaired > 0 ? 'success' : 'output',
            content:
              repaired > 0
                ? `Beginning system scan. This process will take some time.\nSystem File Checker found corrupt files and successfully repaired them. (${repaired} file(s) restored)`
                : 'Beginning system scan. This process will take some time.\nSystem File Checker did not find any integrity violations.'
          };
        }
        break;
      }

      case 'help':
        outputLine = {
          id: 'out_' + Date.now(),
          type: 'output',
          content: `Axion OS Command Reference:
  • ABOUT / INFO       : Displays system banner and credentials
  • APPS               : Lists all installed core applications
  • OPEN <appid>       : Launches an application by ID (e.g. OPEN notepad)
  • DIR / LS           : Lists files and folders in current directory
  • CD <path>          : Changes current directory (CD .. / CD C:\\Documents)
  • TYPE / CAT <file>  : Displays content of a text file
  • COPY <src> <dest>  : Duplicates file in virtual file system
  • REN / RENAME       : Renames a file or directory
  • DEL / RM <name>    : Deletes file or directory
  • SFC /SCANNOW       : Scans and repairs missing system files
  • MD / MKDIR <name>  : Creates a new folder
  • TOUCH <name>       : Creates a new empty file
  • CLS / CLEAR        : Clears terminal screen
  • TASKLIST / PS      : Lists running processes
  • TASKKILL / KILL    : Terminates process by PID (e.g. TASKKILL 142)
  • IPCONFIG           : Displays virtual IP configuration
  • SYSTEMINFO         : Displays detailed OS configuration and memory
  • NEOFETCH           : Displays ASCII logo & system hardware specs
  • MATRIX             : Toggles digital green rain mode
  • COLOR <color>      : Changes terminal text color (green, cyan, red, white)
  • REBOOT / RESTART   : Restarts the operating system`
        };
        break;

      case 'apps':
        outputLine = {
          id: 'out_' + Date.now(),
          type: 'output',
          content: `Installed Applications:
  [explorer]     File Manager (IndexedDB VFS)
  [notepad]      AxionPad Text & Markdown Editor
  [browser]      AxionBrowser Web Navigator
  [defender]     Axion Defender Security Guard
  [taskmgr]      Task Manager Performance Monitor
  [settings]     System Settings & Appearance
  [terminal]     Command Prompt Terminal
  [calculator]   Scientific Calculator
  [paint]        Paint Studio Canvas
  [music]        Media Synthesizer Player
  [stickynotes]  Sticky Notes
  [minesweeper]  Classic Minesweeper`
        };
        break;

      case 'open': {
        const targetApp = args[0]?.toLowerCase();
        if (targetApp) {
          openWindow(targetApp);
          outputLine = { id: 'out_' + Date.now(), type: 'success', content: `Launched application: ${targetApp}` };
        } else {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'Usage: OPEN <appid> (e.g. OPEN notepad)' };
        }
        break;
      }

      case 'cls':
      case 'clear':
        setLines([]);
        setInput('');
        return;

      case 'dir':
      case 'ls': {
        const storageInfo = await getSystemStorageInfo(fileSystem);
        const normCurrent = normalizePath(currentPath);
        const parent = fileSystem.find((f) => normalizePath(f.path) === normCurrent || f.path === 'C:/');
        const items = parent ? fileSystem.filter((f) => f.parentId === parent.id) : [];
        
        let output = ` Directory of ${currentPath}\n\n`;
        output += `08/19/2026  09:00 AM    <DIR>          .\n`;
        output += `08/19/2026  09:00 AM    <DIR>          ..\n`;

        let totalFiles = 0;
        let totalBytes = 0;
        let totalDirs = 2;

        items.forEach((it) => {
          if (it.type === 'folder') {
            totalDirs++;
            output += `08/19/2026  09:15 AM    <DIR>          ${it.name}\n`;
          } else {
            totalFiles++;
            const sz = it.size || 256;
            totalBytes += sz;
            output += `08/19/2026  09:15 AM               ${sz.toString().padStart(8, ' ')} ${it.name}\n`;
          }
        });

        output += `              ${totalFiles} File(s)          ${totalBytes} bytes\n`;
        output += `              ${totalDirs} Dir(s)   ${storageInfo.freeBytes.toLocaleString()} bytes free (${storageInfo.formattedFree})`;

        outputLine = { id: 'out_' + Date.now(), type: 'output', content: output };
        break;
      }

      case 'cd': {
        const target = args[0];
        if (!target || target === '\\' || target === '/') {
          setCurrentPath('C:\\');
          outputLine = { id: 'out_' + Date.now(), type: 'output', content: '' };
        } else if (target === '..') {
          const parts = currentPath.split('\\').filter(Boolean);
          if (parts.length > 1) {
            parts.pop();
            const newP = parts.join('\\');
            setCurrentPath(newP.endsWith(':') ? newP + '\\' : newP);
          } else {
            setCurrentPath('C:\\');
          }
        } else {
          const searchName = target.replace(/\\/g, '/').split('/').pop() || target;
          const match = fileSystem.find(
            (f) => f.type === 'folder' && (f.name.toLowerCase() === searchName.toLowerCase() || normalizePath(f.path) === normalizePath(target))
          );
          if (match) {
            setCurrentPath(match.path.replace(/\//g, '\\'));
          } else {
            outputLine = { id: 'err_' + Date.now(), type: 'error', content: `The system cannot find the path specified: ${target}` };
          }
        }
        break;
      }

      case 'type':
      case 'cat': {
        const fname = args[0];
        if (!fname) {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'The syntax of the command is incorrect.' };
        } else {
          const item = fileSystem.find(
            (f) => f.type === 'file' && (f.name.toLowerCase() === fname.toLowerCase() || normalizePath(f.path) === normalizePath(fname))
          );
          if (item) {
            outputLine = { id: 'out_' + Date.now(), type: 'output', content: item.content || '(empty file)' };
          } else {
            outputLine = { id: 'err_' + Date.now(), type: 'error', content: `The system cannot find the file specified: ${fname}` };
          }
        }
        break;
      }

      case 'md':
      case 'mkdir': {
        const name = args[0];
        if (!name) {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'The syntax of the command is incorrect.' };
        } else {
          const normCurrent = normalizePath(currentPath);
          const parent = fileSystem.find((f) => normalizePath(f.path) === normCurrent) || fileSystem[0];
          createFolder(name, parent.id);
          outputLine = { id: 'out_' + Date.now(), type: 'success', content: `Directory created: ${name}` };
        }
        break;
      }

      case 'touch': {
        const name = args[0];
        if (!name) {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'The syntax of the command is incorrect.' };
        } else {
          const normCurrent = normalizePath(currentPath);
          const parent = fileSystem.find((f) => normalizePath(f.path) === normCurrent) || fileSystem[0];
          createFile(name, parent.id, '');
          outputLine = { id: 'out_' + Date.now(), type: 'success', content: `File created: ${name}` };
        }
        break;
      }

      case 'del':
      case 'erase':
      case 'rm': {
        const name = args[0];
        if (!name) {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'The syntax of the command is incorrect.' };
        } else {
          const item = fileSystem.find((f) => f.name.toLowerCase() === name.toLowerCase());
          if (item) {
            const deleted = deleteFSItem(item.id, true); // terminal runs as Administrator
            outputLine = deleted
              ? { id: 'out_' + Date.now(), type: 'success', content: `Deleted: ${name}` }
              : { id: 'err_' + Date.now(), type: 'error', content: `Access is denied: ${name}` };
          } else {
            outputLine = { id: 'err_' + Date.now(), type: 'error', content: `Could Not Find: ${name}` };
          }
        }
        break;
      }

      case 'ren':
      case 'rename': {
        const [oldName, newName] = args;
        if (!oldName || !newName) {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'The syntax of the command is incorrect. Usage: REN <old> <new>' };
        } else {
          const item = fileSystem.find((f) => f.name.toLowerCase() === oldName.toLowerCase());
          if (item) {
            renameFSItem(item.id, newName);
            outputLine = { id: 'out_' + Date.now(), type: 'success', content: `Renamed '${oldName}' to '${newName}'` };
          } else {
            outputLine = { id: 'err_' + Date.now(), type: 'error', content: `The system cannot find the file specified.` };
          }
        }
        break;
      }

      case 'copy': {
        const [src, dest] = args;
        if (!src || !dest) {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'The syntax of the command is incorrect. Usage: COPY <source> <dest>' };
        } else {
          const item = fileSystem.find((f) => f.name.toLowerCase() === src.toLowerCase());
          if (item && item.type === 'file') {
            const normCurrent = normalizePath(currentPath);
            const parent = fileSystem.find((f) => normalizePath(f.path) === normCurrent) || fileSystem[0];
            createFile(dest, parent.id, item.content);
            outputLine = { id: 'out_' + Date.now(), type: 'success', content: `        1 file(s) copied.` };
          } else {
            outputLine = { id: 'err_' + Date.now(), type: 'error', content: `The system cannot find the file specified.` };
          }
        }
        break;
      }

      case 'ipconfig':
        outputLine = {
          id: 'out_' + Date.now(),
          type: 'output',
          content: `Axion OS IP Configuration

Ethernet adapter Virtual-Net:
   Connection-specific DNS Suffix  . : cloud.local
   IPv4 Address. . . . . . . . . . . : 192.168.1.108
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 192.168.1.1`
        };
        break;

      case 'tasklist':
      case 'ps': {
        let taskOut = `Image Name                     PID Session Name        Session#    Mem Usage\n`;
        taskOut += `========================= ======== ================ =========== ============\n`;
        processes.forEach((p) => {
          taskOut += `${p.name.padEnd(25, ' ')} ${p.pid.toString().padStart(8, ' ')} OS-Core                   0     ${p.memory} MB\n`;
        });
        outputLine = { id: 'out_' + Date.now(), type: 'output', content: taskOut };
        break;
      }

      case 'taskkill':
      case 'kill': {
        const pidArg = args.find((a) => !isNaN(parseInt(a, 10))) || args[1] || args[0];
        const pid = parseInt(pidArg, 10);
        if (isNaN(pid)) {
          outputLine = { id: 'err_' + Date.now(), type: 'error', content: 'ERROR: Invalid PID. Usage: TASKKILL <pid>' };
        } else {
          killProcess(pid);
          outputLine = { id: 'out_' + Date.now(), type: 'success', content: `SUCCESS: Sent termination signal to process with PID ${pid}.` };
        }
        break;
      }

      case 'systeminfo':
      case 'neofetch':
      case 'sysinfo':
        outputLine = {
          id: 'out_' + Date.now(),
          type: 'output',
          content: `
   .----------------.   Host: Cloud-Workstation
  |  Cloud OS 7.0   |   OS: Axion OS 7.0 (Web Edition)
  |  React + VFS    |   Kernel: CloudMicroKernel 7.0-TS
  |  Tailwind Aero  |   Uptime: Active Web Session
   '----------------'   Shell: CloudTerminal 7.0
                        DE: Liquid Glass Engine
                        CPU: Virtual 16-Core Processor
                        Memory: 16384 MB (Allocated in Web Worker)
                        VFS: IndexedDB Persistent Storage
          `
        };
        break;

      case 'matrix':
        setIsMatrixMode((prev) => !prev);
        outputLine = {
          id: 'out_' + Date.now(),
          type: 'success',
          content: !isMatrixMode ? 'Matrix digital rain mode ENABLED.' : 'Matrix digital rain mode DISABLED.'
        };
        break;

      case 'color': {
        const col = args[0]?.toLowerCase();
        if (col === '0a' || col === 'green') setCustomTextColor('#22c55e');
        else if (col === '0b' || col === 'cyan') setCustomTextColor('#06b6d4');
        else if (col === '0c' || col === 'red') setCustomTextColor('#ef4444');
        else if (col === '0e' || col === 'yellow') setCustomTextColor('#eab308');
        else if (col === '0f' || col === 'white') setCustomTextColor('#ffffff');
        else setCustomTextColor(null);
        outputLine = { id: 'out_' + Date.now(), type: 'output', content: '' };
        break;
      }

      case 'reboot':
      case 'shutdown':
      case 'restart':
        restartOS();
        outputLine = { id: 'out_' + Date.now(), type: 'system', content: 'Initiating system restart sequence...' };
        break;

      default:
        outputLine = {
          id: 'err_' + Date.now(),
          type: 'error',
          content: `'${command}' is not recognized as an internal or external command. Type 'help' for command list.`
        };
        break;
    }

    setLines((prev) => [...prev, userLine, ...(outputLine ? [outputLine] : [])]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const nextIdx = historyIndex + 1;
        if (nextIdx >= history.length) {
          setHistoryIndex(-1);
          setInput('');
        } else {
          setHistoryIndex(nextIdx);
          setInput(history[nextIdx] || '');
        }
      }
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      style={{ color: customTextColor || (isMatrixMode ? '#22c55e' : '#f1f5f9') }}
      className={`h-full flex flex-col font-mono text-xs p-3 overflow-hidden select-text ${
        isMatrixMode ? 'bg-black text-green-500' : 'bg-zinc-950 text-zinc-100'
      }`}
    >
      {/* Scrollable Output */}
      <div className="flex-1 overflow-y-auto space-y-1 pr-1 leading-relaxed">
        {lines.map((l) => (
          <div key={l.id} className="whitespace-pre-wrap break-words">
            {l.type === 'input' && (
              <span className={isMatrixMode ? 'text-green-400 font-semibold' : 'text-zinc-300 font-semibold'}>
                {l.content}
              </span>
            )}
            {l.type === 'output' && (
              <span className={isMatrixMode ? 'text-green-500' : 'text-zinc-200'}>
                {l.content}
              </span>
            )}
            {l.type === 'error' && (
              <span className="text-rose-400 font-semibold">
                {l.content}
              </span>
            )}
            {l.type === 'success' && (
              <span className="text-emerald-400 font-semibold">
                {l.content}
              </span>
            )}
            {l.type === 'system' && (
              <span className={isMatrixMode ? 'text-green-600' : 'text-cyan-400'}>
                {l.content}
              </span>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input Prompt Row */}
      <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/80 mt-1">
        <span className={isMatrixMode ? 'text-green-400 font-bold shrink-0' : 'text-cyan-400 font-bold shrink-0'}>
          {currentPath}&gt;
        </span>
        <input
          ref={inputRef}
          type="text"
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent border-none outline-none text-xs font-mono p-0 focus:ring-0 text-inherit"
          spellCheck={false}
          autoComplete="off"
        />
      </div>
    </div>
  );
};
