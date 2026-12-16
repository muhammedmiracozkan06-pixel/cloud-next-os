import React from 'react';
import { OSProvider, useOS } from './context/OSContext';
import { Desktop } from './components/Desktop/Desktop';
import { WindowFrame } from './components/Window/WindowFrame';
import { Taskbar } from './components/Taskbar/Taskbar';
import { StartMenu } from './components/StartMenu/StartMenu';
import { ControlCenter } from './components/ControlCenter';
import { CalendarPopup } from './components/CalendarPopup';
import { NotificationCenter } from './components/NotificationCenter';
import { ContextMenu } from './components/ContextMenu/ContextMenu';
import { AltTabSwitcher } from './components/AltTabSwitcher';
import { LockScreen } from './components/LockScreen';
import { SetupWizard } from './components/SetupWizard/SetupWizard';
import { SystemBootOverlay } from './components/SystemBootOverlay';
import { SystemDialog, BsodScreen, RecoveryScreen, CrashGlitchScreen } from './components/SystemScreens';

const OSMainWorkspace: React.FC = () => {
  const { windows, isSleeping, setSleeping, settings } = useOS();

  return (
    <>
    <div
      id="axion-os-root"
      style={{
        filter: `brightness(${settings.brightness}%)`,
      }}
      className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100 font-sans"
    >
      {/* Desktop Canvas Surface */}
      <Desktop />

      {/* Render All Open Windows */}
      {windows.map((win) => (
        <WindowFrame key={win.id} window={win} />
      ))}

      {/* Taskbar & Navigation */}
      <Taskbar />

      {/* Popups & Panels */}
      <StartMenu />
      <ControlCenter />
      <CalendarPopup />
      <NotificationCenter />
      <ContextMenu />
      <AltTabSwitcher />
      <LockScreen />

      {/* First-Run Setup Wizard (OOBE) */}
      <SetupWizard />

      {/* System Restart / Reset Visual Boot Sequence */}
      <SystemBootOverlay />

      {/* System errors: dialogs, blue screen, recovery */}
      <SystemDialog />
      <RecoveryScreen />
      <BsodScreen />

      {/* Sleep Screen Overlay */}
      {isSleeping && (
        <div
          id="sleep-mode-overlay"
          onClick={() => setSleeping(false)}
          className="fixed inset-0 z-[9999999] bg-black flex flex-col items-center justify-center cursor-pointer select-none text-slate-500 text-xs"
        >
          <div className="w-3 h-3 rounded-full bg-slate-700 animate-ping mb-3" />
          <p>Axion OS 7.0 Uyku Modunda</p>
          <p className="text-[10px] text-slate-600 mt-1">Uyanmak için herhangi bir yere tıklayın</p>
        </div>
      )}
    </div>
    <CrashGlitchScreen />
    </>
  );
};

export default function App() {
  return (
    <OSProvider>
      <OSMainWorkspace />
    </OSProvider>
  );
}
