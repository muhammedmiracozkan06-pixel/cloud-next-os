import { FSItem } from '../types';
import { saveFileSystemToIDB, loadFileSystemFromIDB } from './indexedDB';

const STORAGE_KEY = 'cloud_next_os_vfs_v70';

export const INITIAL_FS: FSItem[] = [
  // Root folders
  { id: 'root', name: 'C:', path: 'C:', type: 'folder', parentId: null, createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'desktop', name: 'Desktop', path: 'C:/Desktop', type: 'folder', parentId: 'root', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'documents', name: 'Documents', path: 'C:/Documents', type: 'folder', parentId: 'root', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'downloads', name: 'Downloads', path: 'C:/Downloads', type: 'folder', parentId: 'root', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'pictures', name: 'Pictures', path: 'C:/Pictures', type: 'folder', parentId: 'root', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'system', name: 'System', path: 'C:/System', type: 'folder', parentId: 'root', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },

  // Subfolders in System
  { id: 'sys32', name: 'System32', path: 'C:/System/System32', type: 'folder', parentId: 'system', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'sys_drivers', name: 'Drivers', path: 'C:/System/Drivers', type: 'folder', parentId: 'system', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'sys_config', name: 'Config', path: 'C:/System/Config', type: 'folder', parentId: 'system', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },
  { id: 'sys_logs', name: 'Logs', path: 'C:/System/Logs', type: 'folder', parentId: 'system', createdAt: Date.now(), updatedAt: Date.now(), isProtected: true },

  // Files in System Root
  {
    id: 'kernel-sys',
    name: 'kernel.sys',
    path: 'C:/System/kernel.sys',
    type: 'file',
    parentId: 'system',
    fileType: 'code',
    size: 2048576,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[AXION_MICROKERNEL_V70_BINARY_HEADER]
ARCH: x86_64_WASM_QUANTUM
BUILD: 2026.08.17-RELEASE-7.0
SCHEDULER: RealTimePriorityScheduler (512 Cores)
MEMORY_MANAGER: VirtualPagedHypervisor (PageSize: 4KB)
SECURITY: Axion Defender Kernel Guard (State: ACTIVE)
STATUS: KERNEL_INTEGRITY_VERIFIED_100%`
  },
  {
    id: 'bootmgr-efi',
    name: 'bootmgr.efi',
    path: 'C:/System/bootmgr.efi',
    type: 'file',
    parentId: 'system',
    fileType: 'code',
    size: 512000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `UEFI_BOOT_BLOCK_SIGNATURE=0xAA55
TARGET_OS=AxionOS_7.0
BOOT_ORDER=NVMe_SSD_0 -> CLOUD_RECOVERY`
  },
  {
    id: 'hosts-file',
    name: 'hosts.txt',
    path: 'C:/System/hosts.txt',
    type: 'file',
    parentId: 'system',
    fileType: 'txt',
    size: 420,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `# Axion OS Local DNS Host Mapping
127.0.0.1       localhost
127.0.0.1       axion.internal
10.0.0.1        gateway.cloud.mesh
10.0.0.254      auth.defender.sec
0.0.0.0         telemetry.tracking.blocked`
  },

  // Files in System32
  {
    id: 'cmd-exe',
    name: 'cmd.exe',
    path: 'C:/System/System32/cmd.exe',
    type: 'file',
    parentId: 'sys32',
    fileType: 'code',
    size: 890000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `Axion Command Prompt Interpreter v7.0
Binary Executable x64`
  },
  {
    id: 'kernel32-dll',
    name: 'kernel32.dll',
    path: 'C:/System/System32/kernel32.dll',
    type: 'file',
    parentId: 'sys32',
    fileType: 'code',
    size: 1540000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `DLL_EXPORT_TABLE:
- CreateProcessA
- AllocateVirtualMemory
- MountIndexedDBVolume
- DispatchWebGPUContext
- AcquireAeroLiquidCompositor`
  },
  {
    id: 'ntdll-dll',
    name: 'ntdll.dll',
    path: 'C:/System/System32/ntdll.dll',
    type: 'file',
    parentId: 'sys32',
    fileType: 'code',
    size: 1720000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `NTDLL_NATIVE_API_V70:
- NtQuerySystemInformation
- NtCreateThreadEx
- NtProtectVirtualMemory
- NtFlushBuffersFile`
  },

  // Files in Drivers
  {
    id: 'gpu-driver',
    name: 'webgpu_quantum.sys',
    path: 'C:/System/Drivers/webgpu_quantum.sys',
    type: 'file',
    parentId: 'sys_drivers',
    fileType: 'code',
    size: 3400000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[DISPLAY_DRIVER_CONFIG]
Adapter: WebGPU Liquid Glass Render Core
DirectX / Vulkan Translation: ON
Max Refresh Rate: 165Hz
RayTracing Acceleration: ENABLED`
  },
  {
    id: 'nvme-driver',
    name: 'idb_nvme_controller.sys',
    path: 'C:/System/Drivers/idb_nvme_controller.sys',
    type: 'file',
    parentId: 'sys_drivers',
    fileType: 'code',
    size: 1100000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[STORAGE_DRIVER_SPEC]
Controller: IndexedDB NVMe Hyper-Speed Bus
Block Size: 4096 bytes
Encryption: AES-XTS-256 BitLocker Vault
Wear Leveling: Active Multi-Core`
  },
  {
    id: 'sound-driver',
    name: 'webaudio_dsp.sys',
    path: 'C:/System/Drivers/webaudio_dsp.sys',
    type: 'file',
    parentId: 'sys_drivers',
    fileType: 'code',
    size: 780000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[AUDIO_ENGINE_PROPERTIES]
Audio Synth: 24-bit 96kHz High Definition Audio
Spatial 3D: Enabled
Chime Synthesizer: Polyphonic Multi-Tone`
  },

  // Files in Config
  {
    id: 'sys-config-ini',
    name: 'system.ini',
    path: 'C:/System/Config/system.ini',
    type: 'file',
    parentId: 'sys_config',
    fileType: 'txt',
    size: 850,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[SystemConfiguration]
Version=7.0.0
Build=22631.7000-Enterprise-RTM
DefaultLanguage=en
ThemeMode=dark
LiquidGlass=true
VisualEffects=true
AutoSaveInterval=1000
VFS_Storage=IndexedDB
SecureBoot=Enabled
DefenderRealtime=Active`
  },
  {
    id: 'defender-signatures',
    name: 'defender_database.db',
    path: 'C:/System/Config/defender_database.db',
    type: 'file',
    parentId: 'sys_config',
    fileType: 'code',
    size: 4500000,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[NEXT_DEFENDER_VIRUS_SIGNATURES_V7.0.0]
SignaturesCount=2495120
HeuristicEngine=AI_NextGen_v7
LastDefinitionUpdate=2026-08-17
ZeroDayShield=ACTIVE`
  },

  // Files in Logs
  {
    id: 'boot-log',
    name: 'boot_session.log',
    path: 'C:/System/Logs/boot_session.log',
    type: 'file',
    parentId: 'sys_logs',
    fileType: 'txt',
    size: 1240,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[00:00.001] BIOS/UEFI Initialized (FastBoot mode)
[00:00.042] Loading WebKernel Quantum 7.0 ... OK
[00:00.115] Initializing IndexedDB NVMe Virtual Storage ... MOUNTED (C:)
[00:00.180] Loading WebGPU Compositor and Glass Shaders ... OK
[00:00.240] Starting Axion Defender Real-time Threat Guard ... RUNNING
[00:00.310] Starting System Daemons (p_kernel, p_wm, p_fs, p_net, p_audio) ... ALL HEALTHY
[00:00.395] User Desktop Session Established. Status: 100% READY.`
  },
  {
    id: 'security-audit-log',
    name: 'security_audit.log',
    path: 'C:/System/Logs/security_audit.log',
    type: 'file',
    parentId: 'sys_logs',
    fileType: 'txt',
    size: 920,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[SECURITY_EVENT_AUDIT]
Event ID 1001: Axion Defender Firewall engaged. Zero unauthorized inbound packets.
Event ID 1002: Memory integrity scan passed with zero anomalies.
Event ID 1003: BitLocker NVMe Encryption Key loaded securely.`
  },

  // Files in Desktop
  {
    id: 'readme-txt',
    name: 'Readme.txt',
    path: 'C:/Desktop/Readme.txt',
    type: 'file',
    parentId: 'desktop',
    fileType: 'txt',
    size: 512,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `===========================================
  Axion OS 7.0 - Cloud Operating System
===========================================

Welcome to Axion OS 7.0! A fast, modern operating system running in your browser with persistent virtual storage.

Features:
• Axion Defender Security Center & Cloud Antivirus Protection
• IndexedDB NVMe Real Persistent Virtual File System
• System Context Menu (Desktop, Files, Taskbar)
• Task Manager (taskmgr) - Live CPU/RAM charts, actual storage metrics
• File Explorer - Create, view, edit, download and upload files
• Terminal / CLI - Full command-line suite (neofetch, matrix, ps, kill, curl, idb...)
• AxionPad, Web Browser, Calculator, AxionPaint, Sticky Notes
• Lo-Fi Ambient Synthesizer & Visualizer
• Minesweeper Retro Game
• Dynamic multi-language support (English, Türkçe, Deutsch, Français, Español)
• Liquid Glass translucent styling & fluid animations

Shortcuts:
• Alt + Tab: Switch active windows
• Ctrl + Shift + Esc: Open Task Manager
• Win / Meta: Open Start Menu`
  },
  {
    id: 'system-info',
    name: 'System_Info.txt',
    path: 'C:/Desktop/System_Info.txt',
    type: 'file',
    parentId: 'desktop',
    fileType: 'txt',
    size: 320,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `[Axion OS v7.0 Enterprise Edition]
Kernel: WebKernel x86_64 Cloud Engine v7.0
Memory: 16.00 GB DDR5 Virtual Hyper-Memory
Storage: IndexedDB NVMe SSD (Persistent & Encrypted)
Security: Axion Defender AI Real-Time Protection (Active)
Graphics: WebGPU Quantum Engine v7.0
Network: 10 Gbps Fiber Cloud Link (Active)
Status: System 100% Stable and Secure`
  },

  // Documents
  {
    id: 'notes-doc',
    name: 'Project_Notes.txt',
    path: 'C:/Documents/Project_Notes.txt',
    type: 'file',
    parentId: 'documents',
    fileType: 'txt',
    size: 240,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `1. Axion OS 7.0 Architecture Deployment [Completed]
2. Axion Defender Security & Firewall Integration [Completed]
3. IndexedDB Persistent NVMe Storage & Real Quota Engine [Completed]
4. Multi-language isolation and high-performance UI [Completed]
5. Out-of-Box Setup Wizard & System Reset Engine [Completed]`
  },
  {
    id: 'script-js',
    name: 'benchmark.js',
    path: 'C:/Documents/benchmark.js',
    type: 'file',
    parentId: 'documents',
    fileType: 'js',
    size: 180,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: `// Axion OS Server Benchmark Script
async function runDiagnostic() {
  console.log("Measuring server latency...");
  const latency = Math.floor(Math.random() * 15) + 5;
  return { status: "OK", latency: \`\${latency}ms\`, health: "100%" };
}`
  },

  // Downloads
  {
    id: 'sample-download',
    name: 'axion_setup_patch.zip',
    path: 'C:/Downloads/axion_setup_patch.zip',
    type: 'file',
    parentId: 'downloads',
    fileType: 'code',
    size: 1048576,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    content: 'BINARY_DATA_ENCRYPTED'
  }
];

/** Rebrand system file text saved by older versions (Cloud Next OS -> Axion OS), never touching deletions. */
export function migrateSystemContent(items: FSItem[]): FSItem[] {
  const oldBrand = /Cloud ?[Nn]ext|CLOUDNEXT/;
  return items.map((item) => {
    if (item.type !== 'file' || !item.content || !oldBrand.test(item.content)) return item;
    const original = INITIAL_FS.find((f) => f.id === item.id);
    return original ? { ...item, content: original.content } : item;
  });
}

export function getInitialFileSystem(): FSItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('cloud_next_os_vfs_v39');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return migrateSystemContent(parsed);
      }
    }
  } catch (e) {
    console.error('Error loading VFS from localStorage:', e);
  }
  return INITIAL_FS;
}

export function saveFileSystemToStorage(items: FSItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Error saving VFS to localStorage:', e);
  }
  // Also asynchronously persist to IndexedDB
  saveFileSystemToIDB(items).catch((err) => console.warn('IDB Save error:', err));
}
