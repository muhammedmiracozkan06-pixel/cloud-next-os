import React, { useState, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { Icon } from '../common/Icon';
import { getTranslation } from '../../utils/translations';

interface ThreatItem {
  id: string;
  name: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  path: string;
  detectedAt: string;
  status: 'active' | 'quarantined' | 'removed';
}

export const DefenderApp: React.FC = () => {
  const { fileSystem, settings, addNotification } = useOS();
  const lang = settings.language || 'en';
  const t = (key: string, fallback?: string) => getTranslation(lang, key, fallback);

  const [activeTab, setActiveTab] = useState<'overview' | 'scan' | 'firewall' | 'quarantine' | 'definitions'>('overview');
  const [realtimeShield, setRealtimeShield] = useState(true);
  const [cloudFirewall, setCloudFirewall] = useState(true);
  const [sandboxMode, setSandboxMode] = useState(true);

  // Scan state
  const [isScanning, setIsScanning] = useState(false);
  const [scanType, setScanType] = useState<'quick' | 'full' | 'custom'>('quick');
  const [scanProgress, setScanProgress] = useState(0);
  const [scannedFileCount, setScannedFileCount] = useState(0);
  const [currentScanningPath, setCurrentScanningPath] = useState('');
  const [lastScanDate, setLastScanDate] = useState('Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  // Definitions
  const [definitionsVersion, setDefinitionsVersion] = useState('7.0.442');
  const [isUpdatingDefs, setIsUpdatingDefs] = useState(false);

  // Threats & Quarantine
  const [threats, setThreats] = useState<ThreatItem[]>([
    {
      id: 'th-1',
      name: 'Trojan.CloudScript.Generic',
      severity: 'medium',
      path: 'C:/Downloads/axion_setup_patch.zip',
      detectedAt: 'Yesterday, 18:42',
      status: 'quarantined'
    }
  ]);

  // Scan Simulation Runner
  useEffect(() => {
    if (!isScanning) return;

    const allPaths = fileSystem.map((f) => f.path).concat([
      'C:/System/Kernel/cloud_sec_core.sys',
      'C:/System/Drivers/net_fiber_10g.dll',
      'C:/System/Config/registry_hive.dat',
      'C:/System/Certificates/quantum_root_ca.pem',
      'C:/Users/AppData/Local/Temp/cache_stream.tmp',
      'C:/Documents/Memory_Heap_Snapshot.bin'
    ]);

    let step = 0;
    const totalSteps = scanType === 'quick' ? 30 : 60;
    setScanProgress(0);
    setScannedFileCount(0);

    const interval = setInterval(() => {
      step++;
      const pct = Math.min(100, Math.round((step / totalSteps) * 100));
      setScanProgress(pct);
      setScannedFileCount((prev) => prev + Math.floor(Math.random() * 8) + 3);

      const randomPath = allPaths[Math.floor(Math.random() * allPaths.length)];
      setCurrentScanningPath(randomPath);

      if (step >= totalSteps) {
        clearInterval(interval);
        setIsScanning(false);
        setLastScanDate('Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        addNotification(
          t('defenderTitle', 'Axion Defender Guard'),
          scanType === 'quick' ? 'Quick scan completed. System is secure!' : 'Full system scan completed. No threats detected.',
          'success',
          'ShieldCheck'
        );
      }
    }, 120);

    return () => clearInterval(interval);
  }, [isScanning, scanType, fileSystem, addNotification, t]);

  const startScan = (type: 'quick' | 'full' | 'custom') => {
    setScanType(type);
    setIsScanning(true);
    setActiveTab('scan');
  };

  const handleUpdateDefinitions = () => {
    setIsUpdatingDefs(true);
    setTimeout(() => {
      setDefinitionsVersion('7.0.450');
      setIsUpdatingDefs(false);
      addNotification(
        t('defenderTitle', 'Axion Defender Guard'),
        'Definitions updated to version v7.0.450 successfully.',
        'success',
        'Check'
      );
    }, 1500);
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-100 select-none text-xs font-sans">
      {/* Top Header */}
      <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Icon name="ShieldCheck" size={18} />
          </div>
          <div>
            <h1 className="font-semibold text-sm text-zinc-100 flex items-center gap-2">
              <span>{t('defenderTitle', 'Axion Defender Guard')}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                v7.0 AI Core
              </span>
            </h1>
            <p className="text-[11px] text-zinc-400">Quantum MicroKernel Shield</p>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation */}
        <div className="w-52 border-r border-zinc-800 bg-zinc-900/30 p-2 space-y-1 shrink-0">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
              activeTab === 'overview' ? 'bg-blue-600/20 text-blue-300 font-medium' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
            }`}
          >
            <Icon name="LayoutDashboard" size={15} />
            <span>{t('systemSecurityOverview', 'Security Overview')}</span>
          </button>

          <button
            onClick={() => setActiveTab('scan')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
              activeTab === 'scan' ? 'bg-blue-600/20 text-blue-300 font-medium' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
            }`}
          >
            <Icon name="Search" size={15} />
            <span>{t('quickScan', 'Virus Scan')}</span>
          </button>

          <button
            onClick={() => setActiveTab('firewall')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
              activeTab === 'firewall' ? 'bg-blue-600/20 text-blue-300 font-medium' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
            }`}
          >
            <Icon name="Flame" size={15} />
            <span>{t('firewallTab', 'Firewall & Network')}</span>
          </button>

          <button
            onClick={() => setActiveTab('quarantine')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
              activeTab === 'quarantine' ? 'bg-blue-600/20 text-blue-300 font-medium' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
            }`}
          >
            <Icon name="Archive" size={15} />
            <span>{t('quarantineTab', 'Quarantine Vault')}</span>
          </button>

          <button
            onClick={() => setActiveTab('definitions')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
              activeTab === 'definitions' ? 'bg-blue-600/20 text-blue-300 font-medium' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
            }`}
          >
            <Icon name="RefreshCw" size={15} />
            <span>{t('definitionsVersion', 'Definitions & Updates')}</span>
          </button>
        </div>

        {/* Tab Content Panel */}
        <div className="flex-1 p-5 overflow-y-auto">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4 max-w-2xl">
              {/* Big Status Card */}
              <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <Icon name="ShieldCheck" size={36} />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-100">{t('fullyProtected', 'Your System is Fully Protected')}</h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      All cloud kernel layers, NVMe virtual storage, and network interfaces are actively monitored by Axion Defender.
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-[11px] text-zinc-500">
                      <span>{t('lastScanDate', 'Last scan')}: <strong className="text-zinc-300">{lastScanDate}</strong></span>
                      <span>Database: <strong className="text-zinc-300">v{definitionsVersion}</strong></span>
                    </div>
                  </div>
                </div>

                {/* Quick Scan CTA Button */}
                <div className="mt-4 pt-4 border-t border-zinc-800/80 flex items-center gap-3">
                  <button
                    onClick={() => startScan('quick')}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all shadow-md shadow-blue-500/20 flex items-center gap-2"
                  >
                    <Icon name="Search" size={15} />
                    <span>{t('quickScan', 'Quick Scan Now')}</span>
                  </button>
                  <button
                    onClick={() => startScan('full')}
                    className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
                  >
                    {t('fullScan', 'Full System Scan')}
                  </button>
                </div>
              </div>

              {/* Protection Modules Grid */}
              <div className="grid grid-cols-2 gap-3">
                {/* Realtime Shield */}
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <Icon name="Zap" size={18} />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-200">{t('realTimeProtection', 'Real-time Protection')}</div>
                      <div className="text-[10px] text-zinc-400">Live Memory & VFS Guard</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setRealtimeShield(!realtimeShield)}
                    className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                      realtimeShield ? 'bg-blue-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        realtimeShield ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Cloud Firewall */}
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <Icon name="Flame" size={18} />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-200">Cloud Firewall</div>
                      <div className="text-[10px] text-zinc-400">10G DDoS & Port Filter</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setCloudFirewall(!cloudFirewall)}
                    className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                      cloudFirewall ? 'bg-blue-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        cloudFirewall ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Sandbox Isolation */}
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                      <Icon name="Box" size={18} />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-200">Sandbox Isolation</div>
                      <div className="text-[10px] text-zinc-400">Isolate suspicious scripts</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSandboxMode(!sandboxMode)}
                    className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${
                      sandboxMode ? 'bg-blue-600' : 'bg-zinc-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        sandboxMode ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* IndexedDB Integrity */}
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Icon name="Database" size={18} />
                    </div>
                    <div>
                      <div className="font-semibold text-zinc-200">IndexedDB Integrity</div>
                      <div className="text-[10px] text-emerald-400">Encrypted & Verified</div>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                    {t('active', 'ACTIVE')}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VIRUS SCAN */}
          {activeTab === 'scan' && (
            <div className="space-y-4 max-w-2xl">
              {isScanning ? (
                <div className="p-5 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-sm text-zinc-100 flex items-center gap-2">
                        <Icon name="Loader2" size={16} className="animate-spin text-blue-400" />
                        {scanType === 'quick' ? 'Running Quick Scan...' : 'Running Full System Scan...'}
                      </h3>
                      <p className="text-[11px] text-zinc-400 mt-0.5">Analyzing kernel sectors and IndexedDB storage</p>
                    </div>
                    <span className="font-mono text-base font-bold text-blue-400">%{scanProgress}</span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full transition-all duration-150"
                      style={{ width: `${scanProgress}%` }}
                    />
                  </div>

                  {/* Live Scan Details */}
                  <div className="p-3 bg-zinc-950/80 rounded-xl border border-zinc-800 font-mono text-[11px] space-y-1">
                    <div className="flex justify-between text-zinc-400">
                      <span>Scanned Files:</span>
                      <span className="text-zinc-200 font-bold">{scannedFileCount} files</span>
                    </div>
                    <div className="text-zinc-400 truncate">
                      <span>Scanning: </span>
                      <span className="text-blue-400">{currentScanningPath || 'C:/System/Kernel/init.sys'}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsScanning(false)}
                    className="px-4 py-1.5 rounded-xl bg-zinc-800 hover:bg-rose-600 hover:text-white text-zinc-300 transition-colors"
                  >
                    {t('cancel', 'Cancel Scan')}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-zinc-200">Scan Options</h3>

                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => startScan('quick')}
                      className="p-4 rounded-xl bg-zinc-900/80 hover:bg-zinc-800/80 border border-zinc-800 hover:border-blue-500/40 text-left transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                        <Icon name="Zap" size={20} />
                      </div>
                      <div className="font-semibold text-zinc-100">{t('quickScan', 'Quick Scan')}</div>
                      <div className="text-[10px] text-zinc-400 mt-1">Checks memory and critical system paths.</div>
                    </button>

                    <button
                      onClick={() => startScan('full')}
                      className="p-4 rounded-xl bg-zinc-900/80 hover:bg-zinc-800/80 border border-zinc-800 hover:border-blue-500/40 text-left transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                        <Icon name="Search" size={20} />
                      </div>
                      <div className="font-semibold text-zinc-100">{t('fullScan', 'Full Scan')}</div>
                      <div className="text-[10px] text-zinc-400 mt-1">Scans all files and IndexedDB VFS containers.</div>
                    </button>

                    <button
                      onClick={() => startScan('custom')}
                      className="p-4 rounded-xl bg-zinc-900/80 hover:bg-zinc-800/80 border border-zinc-800 hover:border-blue-500/40 text-left transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-2 group-hover:scale-105 transition-transform">
                        <Icon name="FolderSearch" size={20} />
                      </div>
                      <div className="font-semibold text-zinc-100">{t('customScan', 'Custom Scan')}</div>
                      <div className="text-[10px] text-zinc-400 mt-1">Scans specific files or selected directories.</div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FIREWALL */}
          {activeTab === 'firewall' && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Icon name="Shield" size={22} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-zinc-100">10G Cloud Mesh Firewall</h3>
                      <p className="text-[11px] text-zinc-400">Inbound and outbound packet filtering active</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                    {t('active', 'ACTIVE')}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-800 text-center font-mono">
                  <div className="p-2.5 bg-zinc-950/60 rounded-xl border border-zinc-800">
                    <div className="text-zinc-400 text-[10px]">Blocked Threats</div>
                    <div className="text-sm font-bold text-zinc-100 mt-0.5">14,290</div>
                  </div>
                  <div className="p-2.5 bg-zinc-950/60 rounded-xl border border-zinc-800">
                    <div className="text-zinc-400 text-[10px]">Active Ports</div>
                    <div className="text-sm font-bold text-emerald-400 mt-0.5">443 / 80 (HTTPS)</div>
                  </div>
                  <div className="p-2.5 bg-zinc-950/60 rounded-xl border border-zinc-800">
                    <div className="text-zinc-400 text-[10px]">DDoS Shield</div>
                    <div className="text-sm font-bold text-blue-400 mt-0.5">10 Gbps Max</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: QUARANTINE */}
          {activeTab === 'quarantine' && (
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-zinc-100">Quarantine Vault</h3>
                  <p className="text-[11px] text-zinc-400">Isolated suspicious objects cannot harm the system.</p>
                </div>
                {threats.length > 0 && (
                  <button
                    onClick={() => setThreats([])}
                    className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-colors"
                  >
                    Clear Quarantine
                  </button>
                )}
              </div>

              {threats.length === 0 ? (
                <div className="p-8 rounded-2xl bg-zinc-900/40 border border-zinc-800 text-center text-zinc-500">
                  <Icon name="CheckCircle2" size={36} className="mx-auto mb-2 text-emerald-400/60" />
                  <p className="font-medium text-zinc-300">No threats in quarantine</p>
                  <p className="text-[11px] text-zinc-500">Your system is clean and protected.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {threats.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                          <Icon name="AlertTriangle" size={16} />
                        </div>
                        <div>
                          <div className="font-semibold text-zinc-200">{item.name}</div>
                          <div className="text-[10px] text-zinc-400 font-mono">{item.path}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[10px]">
                          {item.detectedAt}
                        </span>
                        <button
                          onClick={() => setThreats(threats.filter((t) => t.id !== item.id))}
                          className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-rose-600 text-zinc-300 hover:text-white transition-colors text-[11px]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: DEFINITIONS */}
          {activeTab === 'definitions' && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                    <Icon name="RefreshCw" size={20} className={isUpdatingDefs ? 'animate-spin' : ''} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-100">{t('definitionsVersion', 'Definitions & Updates')}</h3>
                    <p className="text-[11px] text-zinc-400">Live synchronized AI threat definitions</p>
                  </div>
                </div>

                <div className="p-3 bg-zinc-950/70 rounded-xl border border-zinc-800 font-mono text-[11px] space-y-1">
                  <div className="flex justify-between text-zinc-400">
                    <span>Current Version:</span>
                    <span className="text-emerald-400 font-bold">v{definitionsVersion}</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Last Updated:</span>
                    <span className="text-zinc-200">Today, 09:15</span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Signature Database:</span>
                    <span className="text-zinc-200">18,492,104 Cloud Signatures</span>
                  </div>
                </div>

                <button
                  disabled={isUpdatingDefs}
                  onClick={handleUpdateDefinitions}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all shadow-md shadow-blue-500/20 flex items-center gap-2 disabled:opacity-50"
                >
                  <Icon name="DownloadCloud" size={16} />
                  <span>{isUpdatingDefs ? 'Updating...' : t('updateDefinitions', 'Update Definitions Now')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
