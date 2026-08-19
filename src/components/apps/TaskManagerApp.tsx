import React, { useState, useEffect, useRef } from 'react';
import { useOS } from '../../context/OSContext';
import { Icon } from '../common/Icon';
import { ProcessItem } from '../../types';
import { getTranslation } from '../../utils/translations';
import { getSystemStorageInfo, StorageInfo } from '../../utils/storageHelper';

export const TaskManagerApp: React.FC = () => {
  const { processes, killProcess, startProcess, openWindow, settings, fileSystem } = useOS();
  const [activeTab, setActiveTab] = useState<'processes' | 'performance' | 'startup' | 'details'>('processes');
  const [selectedProcessPid, setSelectedProcessPid] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [perfCategory, setPerfCategory] = useState<'cpu' | 'memory' | 'disk' | 'network'>('cpu');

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

  // Performance history queues for charts
  const [cpuHistory, setCpuHistory] = useState<number[]>(() => Array(30).fill(12));
  const [memHistory, setMemHistory] = useState<number[]>(() => Array(30).fill(28));
  const [diskHistory, setDiskHistory] = useState<number[]>(() => Array(30).fill(1));
  const [netHistory, setNetHistory] = useState<number[]>(() => Array(30).fill(4));

  // Run dialog
  const [showRunModal, setShowRunModal] = useState(false);
  const [runInput, setRunInput] = useState('');

  // Total metric calculations
  const totalCpu = Number(processes.reduce((acc, p) => acc + (p.status === 'Running' ? p.cpu : 0), 0).toFixed(1));
  const totalMem = processes.reduce((acc, p) => acc + p.memory, 0);
  const totalDisk = Number(processes.reduce((acc, p) => acc + p.disk, 0).toFixed(1));
  const totalNet = Number(processes.reduce((acc, p) => acc + p.network, 0).toFixed(1));

  // Update history charts
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuHistory((prev) => [...prev.slice(1), Math.min(100, totalCpu)]);
      setMemHistory((prev) => [...prev.slice(1), Math.min(100, Math.round((totalMem / 16384) * 100))]);
      setDiskHistory((prev) => [...prev.slice(1), Math.min(100, Math.round(totalDisk * 15))]);
      setNetHistory((prev) => [...prev.slice(1), Math.min(100, Math.round(totalNet * 3))]);
    }, 1000);
    return () => clearInterval(interval);
  }, [totalCpu, totalMem, totalDisk, totalNet]);

  // Canvas drawing for live graphs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (activeTab !== 'performance' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Determine data & color based on perfCategory
    let data = cpuHistory;
    let color = '#38bdf8'; // Sky
    let gradColor = 'rgba(56, 189, 248, 0.2)';
    if (perfCategory === 'memory') {
      data = memHistory;
      color = '#a855f7'; // Purple
      gradColor = 'rgba(168, 85, 247, 0.2)';
    } else if (perfCategory === 'disk') {
      data = diskHistory;
      color = '#10b981'; // Emerald
      gradColor = 'rgba(16, 185, 129, 0.2)';
    } else if (perfCategory === 'network') {
      data = netHistory;
      color = '#f59e0b'; // Amber
      gradColor = 'rgba(245, 158, 11, 0.2)';
    }

    // Draw area gradient
    ctx.beginPath();
    const step = width / (data.length - 1);
    data.forEach((val, i) => {
      const x = i * step;
      const y = height - (val / 100) * (height - 10) - 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, gradColor);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw line
    ctx.beginPath();
    data.forEach((val, i) => {
      const x = i * step;
      const y = height - (val / 100) * (height - 10) - 5;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }, [activeTab, perfCategory, cpuHistory, memHistory, diskHistory, netHistory]);

  const filteredProcesses = processes.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.pid.toString().includes(searchQuery) ||
      p.appId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEndTask = () => {
    if (selectedProcessPid !== null) {
      killProcess(selectedProcessPid);
      setSelectedProcessPid(null);
    }
  };

  const handleRunTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = runInput.trim().toLowerCase();
    if (!trimmed) return;

    if (['cmd', 'terminal', 'cli'].includes(trimmed)) {
      openWindow('terminal');
    } else if (['explorer', 'files', 'dosya'].includes(trimmed)) {
      openWindow('explorer');
    } else if (['taskmgr', 'taskmanager', 'gorev'].includes(trimmed)) {
      openWindow('taskmgr');
    } else if (['notepad', 'editor', 'not'].includes(trimmed)) {
      openWindow('notepad');
    } else if (['calc', 'calculator', 'hesap'].includes(trimmed)) {
      openWindow('calculator');
    } else if (['browser', 'tarayici', 'web'].includes(trimmed)) {
      openWindow('browser');
    } else if (['defender', 'security', 'antivirus'].includes(trimmed)) {
      openWindow('defender');
    } else if (['settings', 'ayar'].includes(trimmed)) {
      openWindow('settings');
    } else {
      startProcess(trimmed, 'custom');
    }

    setRunInput('');
    setShowRunModal(false);
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 text-slate-100 select-none text-xs font-sans">
      {/* Top Header Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-slate-900/60">
        <div className="flex items-center gap-2">
          <Icon name="Activity" size={16} className="text-sky-400" />
          <span className="font-semibold text-sm">{t('app_taskmgr_name', 'Task Manager')}</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-400 font-mono">
            v7.0.0
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRunModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition"
          >
            <Icon name="Play" size={12} className="text-emerald-400" />
            <span>{t('new', 'Run New Task')}</span>
          </button>

          <button
            onClick={handleEndTask}
            disabled={selectedProcessPid === null}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition font-medium ${
              selectedProcessPid !== null
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow'
                : 'bg-slate-800/50 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Icon name="Square" size={12} />
            <span>{t('endTask', 'End Task')}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 px-3 pt-2 bg-slate-900/40 border-b border-slate-800">
        <button
          onClick={() => setActiveTab('processes')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-t-lg transition border-b-2 ${
            activeTab === 'processes'
              ? 'border-sky-500 text-sky-400 bg-slate-900'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Icon name="Cpu" size={14} />
          {t('taskmgrTabProcesses', 'Processes')}
        </button>

        <button
          onClick={() => setActiveTab('performance')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-t-lg transition border-b-2 ${
            activeTab === 'performance'
              ? 'border-sky-500 text-sky-400 bg-slate-900'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Icon name="TrendingUp" size={14} />
          {t('taskmgrTabPerformance', 'Performance')}
        </button>

        <button
          onClick={() => setActiveTab('startup')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-t-lg transition border-b-2 ${
            activeTab === 'startup'
              ? 'border-sky-500 text-sky-400 bg-slate-900'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Icon name="Zap" size={14} />
          {t('taskmgrTabStartup', 'Startup Apps')}
        </button>

        <button
          onClick={() => setActiveTab('details')}
          className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-t-lg transition border-b-2 ${
            activeTab === 'details'
              ? 'border-sky-500 text-sky-400 bg-slate-900'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
          }`}
        >
          <Icon name="Info" size={14} />
          {t('taskmgrTabDetails', 'System Details')}
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'processes' && (
          <div className="h-full flex flex-col">
            {/* Search & Stats Strip */}
            <div className="p-2 border-b border-slate-800/80 bg-slate-900/20 flex items-center justify-between gap-3">
              <div className="relative flex-1 max-w-xs">
                <Icon name="Search" size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder', 'Search processes...')}
                  className="w-full pl-8 pr-3 py-1 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono">
                <div>
                  CPU: <span className="font-semibold text-sky-400">%{totalCpu}</span>
                </div>
                <div>
                  RAM: <span className="font-semibold text-purple-400">{(totalMem / 1024).toFixed(1)} GB</span>
                </div>
                <div>
                  Disk: <span className="font-semibold text-emerald-400">{totalDisk} MB/s</span>
                </div>
              </div>
            </div>

            {/* Process List Table */}
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400 z-10">
                  <tr>
                    <th className="py-2 px-3">{t('processNameCol', 'Name')}</th>
                    <th className="py-2 px-2 text-right">PID</th>
                    <th className="py-2 px-3 text-right">{t('processStatusCol', 'Status')}</th>
                    <th className="py-2 px-3 text-right">{t('processCpuCol', 'CPU')}</th>
                    <th className="py-2 px-3 text-right">{t('processMemCol', 'Memory')}</th>
                    <th className="py-2 px-3 text-right">{t('processDiskCol', 'Disk')}</th>
                    <th className="py-2 px-3 text-right">{t('processNetCol', 'Network')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {filteredProcesses.map((proc) => {
                    const isSelected = selectedProcessPid === proc.pid;
                    return (
                      <tr
                        key={proc.pid}
                        onClick={() => setSelectedProcessPid(proc.pid)}
                        className={`transition cursor-pointer ${
                          isSelected
                            ? 'bg-sky-500/20 text-white font-medium'
                            : 'hover:bg-slate-900/60'
                        }`}
                      >
                        <td className="py-2 px-3 flex items-center gap-2">
                          <Icon
                            name={proc.isSystem ? 'Shield' : 'Activity'}
                            size={14}
                            className={proc.isSystem ? 'text-sky-400' : 'text-slate-400'}
                          />
                          <span className="truncate max-w-[200px]">{proc.name}</span>
                        </td>
                        <td className="py-2 px-2 text-right font-mono text-slate-400">{proc.pid}</td>
                        <td className="py-2 px-3 text-right">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              proc.status === 'Running'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            {proc.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono">
                          <span className={proc.cpu > 2 ? 'text-sky-400 font-semibold' : 'text-slate-400'}>
                            %{proc.cpu}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right font-mono">
                          {proc.memory >= 1024 ? `${(proc.memory / 1024).toFixed(1)} GB` : `${proc.memory} MB`}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-slate-400">{proc.disk} MB/s</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-400">{proc.network} KB/s</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'performance' && (
          <div className="h-full flex">
            {/* Left Category Selector */}
            <div className="w-56 border-r border-slate-800 bg-slate-900/30 p-2 space-y-1">
              <button
                onClick={() => setPerfCategory('cpu')}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  perfCategory === 'cpu'
                    ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                    : 'bg-slate-900/40 border-transparent hover:bg-slate-900 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-200">CPU</span>
                  <span className="font-mono text-sky-400">%{totalCpu}</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate">Cloud MicroKernel v7.0</div>
              </button>

              <button
                onClick={() => setPerfCategory('memory')}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  perfCategory === 'memory'
                    ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                    : 'bg-slate-900/40 border-transparent hover:bg-slate-900 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-200">{t('processMemCol', 'Memory')}</span>
                  <span className="font-mono text-purple-400">{(totalMem / 1024).toFixed(1)} / 16 GB</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate">LPDDR5 Virtual Hyper-RAM</div>
              </button>

              <button
                onClick={() => setPerfCategory('disk')}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  perfCategory === 'disk'
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-900/40 border-transparent hover:bg-slate-900 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-200">IndexedDB (C:)</span>
                  <span className="font-mono text-emerald-400">{storageInfo.formattedUsed}</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate">
                  {storageInfo.formattedUsed} / {storageInfo.formattedTotal} ({storageInfo.usedPercentage}%)
                </div>
              </button>

              <button
                onClick={() => setPerfCategory('network')}
                className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                  perfCategory === 'network'
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-slate-900/40 border-transparent hover:bg-slate-900 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-200">Ethernet</span>
                  <span className="font-mono text-amber-400">{totalNet} KB/s</span>
                </div>
                <div className="text-[10px] text-slate-500 truncate">10 Gbps Cloud Fiber Link</div>
              </button>
            </div>

            {/* Right Chart & Detailed Stats */}
            <div className="flex-1 p-4 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100 capitalize">
                      {perfCategory === 'cpu' && 'CPU (Quantum Core)'}
                      {perfCategory === 'memory' && `${t('processMemCol', 'Memory')} (RAM)`}
                      {perfCategory === 'disk' && `IndexedDB NVMe VFS (${storageInfo.formattedTotal})`}
                      {perfCategory === 'network' && 'Ethernet (10G Mesh)'}
                    </h3>
                    <p className="text-[11px] text-slate-400">{t('liveGraph60s', 'Live 60-second utilization graph')}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold font-mono text-slate-100">
                      {perfCategory === 'cpu' && `%${totalCpu}`}
                      {perfCategory === 'memory' && `${(totalMem / 1024).toFixed(2)} GB (%${Math.round((totalMem / 16384) * 100)})`}
                      {perfCategory === 'disk' && `${storageInfo.formattedUsed} / ${storageInfo.formattedTotal}`}
                      {perfCategory === 'network' && `${totalNet} KB/s`}
                    </span>
                  </div>
                </div>

                {/* Live Canvas Graph */}
                <div className="w-full h-44 bg-slate-900/80 rounded-xl border border-slate-800 p-2 overflow-hidden shadow-inner">
                  <canvas ref={canvasRef} width={480} height={150} className="w-full h-full" />
                </div>
              </div>

              {/* Hardware Spec Badges */}
              <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-800 text-[11px]">
                <div className="p-2.5 rounded-lg bg-slate-900/50 border border-slate-800/80">
                  <div className="text-slate-500">{t('baseSpeed', 'Base Clock')}</div>
                  <div className="font-semibold text-slate-200 mt-0.5">3.80 GHz Quantum</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/50 border border-slate-800/80">
                  <div className="text-slate-500">{t('virtualCores', 'Virtual Cores')}</div>
                  <div className="font-semibold text-slate-200 mt-0.5">16 vCore Cloud</div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/50 border border-slate-800/80">
                  <div className="text-slate-500">{t('uptime', 'Uptime')}</div>
                  <div className="font-semibold text-emerald-400 mt-0.5">0d 04:18:32</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'startup' && (
          <div className="p-4">
            <h4 className="font-semibold text-sm mb-1">{t('taskmgrTabStartup', 'Startup Apps')}</h4>
            <p className="text-slate-400 text-xs mb-3">System services initialized on boot</p>
            <div className="border border-slate-800 rounded-lg overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400">
                  <tr>
                    <th className="p-2.5">App</th>
                    <th className="p-2.5">Publisher</th>
                    <th className="p-2.5">{t('processStatusCol', 'Status')}</th>
                    <th className="p-2.5">Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300 text-xs">
                  <tr>
                    <td className="p-2.5 font-medium flex items-center gap-2">
                      <Icon name="Shield" size={14} className="text-sky-400" />
                      NextDefender Security Shield
                    </td>
                    <td className="p-2.5 text-slate-400">Cloud Next Corp.</td>
                    <td className="p-2.5 text-emerald-400">{t('active', 'Enabled')}</td>
                    <td className="p-2.5 text-slate-400">Low</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium flex items-center gap-2">
                      <Icon name="Volume2" size={14} className="text-purple-400" />
                      WebAudio Realtime Engine
                    </td>
                    <td className="p-2.5 text-slate-400">Synthesizer Core</td>
                    <td className="p-2.5 text-emerald-400">{t('active', 'Enabled')}</td>
                    <td className="p-2.5 text-slate-400">Very Low</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium flex items-center gap-2">
                      <Icon name="Database" size={14} className="text-emerald-400" />
                      IndexedDB NVMe Storage Sync
                    </td>
                    <td className="p-2.5 text-slate-400">VFS Engine</td>
                    <td className="p-2.5 text-emerald-400">{t('active', 'Enabled')}</td>
                    <td className="p-2.5 text-slate-400">Medium</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'details' && (
          <div className="p-4 space-y-3">
            <h4 className="font-semibold text-sm">{t('systemDiagTitle', 'System Diagnostics & Architecture')}</h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <span className="text-slate-500">{t('osPlatform', 'Operating System')}:</span>
                <p className="font-semibold text-slate-200 mt-1">Cloud next OS 7.0 Enterprise x64</p>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <span className="text-slate-500">{t('kernelStatus', 'Kernel Status')}:</span>
                <p className="font-semibold text-emerald-400 mt-1">{t('kernelStable', 'Stable (WebAssembly / React VM)')}</p>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <span className="text-slate-500">{t('securityStatus', 'Security Status')}:</span>
                <p className="font-semibold text-sky-400 mt-1">{t('sandboxActive', 'Sandbox Protection Active')}</p>
              </div>
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <span className="text-slate-500">{t('vfsStorage', 'Storage')}:</span>
                <p className="font-semibold text-slate-200 mt-1">
                  {storageInfo.formattedUsed} / {storageInfo.formattedTotal} ({storageInfo.fileCount} {t('itemCount', 'files')})
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* New Task Run Modal */}
      {showRunModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-96 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-sm flex items-center gap-2">
                <Icon name="Terminal" size={16} className="text-sky-400" />
                {t('new', 'Run New Task')}
              </span>
              <button
                onClick={() => setShowRunModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <Icon name="X" size={16} />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-3">
              Enter program name to execute (e.g. <code>cmd</code>, <code>explorer</code>, <code>notepad</code>, <code>calc</code>, <code>browser</code>):
            </p>
            <form onSubmit={handleRunTaskSubmit} className="space-y-3">
              <input
                type="text"
                autoFocus
                value={runInput}
                onChange={(e) => setRunInput(e.target.value)}
                placeholder="e.g. terminal, calc, notepad..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-sky-500"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRunModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs"
                >
                  {t('cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-medium text-xs shadow"
                >
                  {t('open', 'Run')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
