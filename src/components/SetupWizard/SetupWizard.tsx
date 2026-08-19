import React, { useState, useEffect } from 'react';
import { useOS } from '../../context/OSContext';
import { Icon } from '../common/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { SUPPORTED_LANGUAGES, Language, getTranslation } from '../../utils/translations';

export const SetupWizard: React.FC = () => {
  const { settings, updateSettings, lockScreen } = useOS();

  // If setup is already completed, do not render unless triggered
  if (settings.isSetupCompleted) return null;

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedLang, setSelectedLang] = useState<Language>(settings.language || 'tr');
  const [usernameInput, setUsernameInput] = useState(settings.username || 'Cloud Administrator');
  const [pinInput, setPinInput] = useState('');
  const [selectedTheme, setSelectedTheme] = useState<'dark' | 'light'>((settings.themeMode as 'dark' | 'light') || 'dark');
  const [installProgress, setInstallProgress] = useState(0);
  const [installStatusText, setInstallStatusText] = useState('');
  const [isRebooting, setIsRebooting] = useState(false);
  const [rebootReason, setRebootReason] = useState('');

  const t = (key: string, fallback?: string) => getTranslation(selectedLang, key, fallback);

  // Step 2 Installation Progress Simulation
  useEffect(() => {
    if (currentStep !== 2) return;

    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setInstallProgress(progress);

      if (progress < 25) {
        setInstallStatusText(t('setupKernelInit'));
      } else if (progress < 55) {
        setInstallStatusText(t('setupVFSInit'));
      } else if (progress < 80) {
        setInstallStatusText(t('setupSecurityInit'));
      } else if (progress < 95) {
        setInstallStatusText(t('setupDriversInit'));
      } else {
        setInstallStatusText(t('setupFinalizing'));
      }

      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setCurrentStep(3);
        }, 600);
      }
    }, 45);

    return () => clearInterval(interval);
  }, [currentStep, selectedLang]);

  // Handle Step 1 -> Step 2
  const handleLanguageSelect = () => {
    updateSettings({ language: selectedLang });
    setCurrentStep(2);
  };

  // Handle Step 3 -> Reboot 1 -> Step 4 (Theme selection)
  const handleAccountSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    updateSettings({
      username: usernameInput.trim() || 'Cloud Administrator',
      lockPin: pinInput.trim() // Can be empty!
    });

    // Trigger First Reboot Animation
    setIsRebooting(true);
    setRebootReason(t('rebootingTitle'));

    setTimeout(() => {
      setIsRebooting(false);
      setCurrentStep(4); // Proceed to Theme Selection
    }, 1800);
  };

  // Handle Step 4 (Theme Selection) -> Step 5
  const handleThemeChoice = (theme: 'dark' | 'light') => {
    setSelectedTheme(theme);
    updateSettings({
      themeMode: theme,
      wallpaper: theme === 'light' ? 'nordic-frost' : 'elegant-dark'
    });
    setCurrentStep(5);
  };

  // Handle Step 5 (Effects Prompt) -> Reboot 2 -> Finish
  const handleEffectsChoice = (enableEffects: boolean) => {
    updateSettings({
      liquidGlass: enableEffects,
      visualEffects: enableEffects
    });

    // Trigger Second Reboot Animation
    setIsRebooting(true);
    setRebootReason(t('finalRebootTitle'));

    setTimeout(() => {
      setIsRebooting(false);
      updateSettings({ isSetupCompleted: true });
      lockScreen();
    }, 1800);
  };

  return (
    <div
      id="cloud-next-oobe-setup"
      className="fixed inset-0 z-[9999999] bg-zinc-950 flex items-center justify-center select-none text-zinc-100 overflow-hidden font-sans"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Reboot Screen Overlay */}
      <AnimatePresence>
        {isRebooting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999999] bg-black flex flex-col items-center justify-center space-y-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 shadow-2xl mb-2">
              <Icon name="Cloud" size={36} className="animate-pulse" />
            </div>
            <div className="w-8 h-8 border-2 border-blue-500/20 border-t-blue-400 rounded-full animate-spin" />
            <div className="text-center space-y-1">
              <div className="text-sm font-semibold text-zinc-100">{rebootReason}</div>
              <div className="text-xs text-zinc-500 font-mono">Cloud Next OS 7.0 MicroKernel</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Wizard Card */}
      <div className="w-full max-w-xl p-8 bg-zinc-900/90 backdrop-blur-3xl border border-zinc-800/90 rounded-3xl shadow-2xl relative z-10">
        {/* Cloud Next OS Branding Header */}
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-800/80">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Icon name="Cloud" size={24} />
          </div>
          <div>
            <h1 className="text-base font-semibold text-zinc-100">Cloud Next OS 7.0</h1>
            <p className="text-xs text-blue-400 font-medium">Enterprise Cloud Workspace</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 font-mono text-xs text-zinc-500">
            <span>
              {t('step', 'Step')} {currentStep} / 5
            </span>
          </div>
        </div>

        {/* STEP 1: LANGUAGE SELECTION */}
        {currentStep === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div>
              <h2 className="text-xl font-bold text-zinc-100">{t('setupWelcome')}</h2>
              <p className="text-xs text-zinc-400 mt-1">{t('setupSelectLanguage')}</p>
            </div>

            {/* Language Selection Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isSelected = selectedLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setSelectedLang(lang.code);
                      updateSettings({ language: lang.code });
                    }}
                    className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all text-left ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 shadow-md shadow-blue-500/10 text-white ring-1 ring-blue-500/40'
                        : 'bg-zinc-950/60 border-zinc-800/80 hover:bg-zinc-800 text-zinc-300'
                    }`}
                  >
                    <span className="text-2xl">{lang.flag}</span>
                    <div>
                      <div className="font-semibold text-sm">{lang.nativeName}</div>
                      <div className="text-[11px] text-zinc-500">{lang.name}</div>
                    </div>
                    {isSelected && (
                      <div className="ml-auto w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white">
                        <Icon name="Check" size={12} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={handleLanguageSelect}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                <span>{t('next')}</span>
                <Icon name="ArrowRight" size={15} />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: INSTALLATION PROGRESS */}
        {currentStep === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6 py-4"
          >
            <div className="text-center space-y-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-lg">
                <Icon name="DownloadCloud" size={28} className="animate-bounce" />
              </div>
              <h2 className="text-xl font-bold text-zinc-100">{t('setupInstalling')}</h2>
              <p className="text-xs text-zinc-400">{t('setupInstallSubtitle')}</p>
            </div>

            {/* Progress Percentage Display */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-zinc-400">{installStatusText}</span>
                <span className="text-blue-400 font-bold text-sm">%{installProgress}</span>
              </div>

              <div className="w-full h-3 bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 p-0.5 shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-sky-400 rounded-full transition-all duration-100"
                  style={{ width: `${installProgress}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-zinc-950/70 border border-zinc-800 rounded-xl text-center text-[11px] text-zinc-500 font-mono">
              IndexedDB NVMe Disk • 10G Cloud Network • Quantum MicroKernel 7.0
            </div>
          </motion.div>
        )}

        {/* STEP 3: USERNAME & OPTIONAL PASSWORD */}
        {currentStep === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div>
              <h2 className="text-xl font-bold text-zinc-100">{t('setupAccountTitle')}</h2>
              <p className="text-xs text-zinc-400 mt-1">{t('setupAccountSubtitle')}</p>
            </div>

            <form onSubmit={handleAccountSubmit} className="space-y-4">
              {/* Username field */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                  <Icon name="User" size={14} className="text-blue-400" />
                  {t('usernameLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder={t('usernameLabel', 'Username')}
                  className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Optional Password / PIN */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Icon name="Lock" size={14} className="text-blue-400" />
                    {t('passwordLabel')}
                  </span>
                  <span className="text-[10px] text-zinc-500">({t('optional', 'Optional')})</span>
                </label>
                <input
                  type="password"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder={t('passwordPlaceholder')}
                  className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                />
                <p className="text-[11px] text-zinc-500 flex items-center gap-1.5 mt-1">
                  <Icon name="Info" size={13} className="text-blue-400 shrink-0" />
                  {t('passwordHint')}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPinInput('');
                    handleAccountSubmit();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition-colors"
                >
                  {t('continueWithoutPassword')}
                </button>

                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
                >
                  <span>{t('saveAndContinue')}</span>
                  <Icon name="ArrowRight" size={15} />
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* STEP 4: THEME SELECTION (LIGHT MODE / DARK MODE) */}
        {currentStep === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div>
              <h2 className="text-xl font-bold text-zinc-100">{t('setupThemeTitle', 'Theme & Appearance')}</h2>
              <p className="text-xs text-zinc-400 mt-1">{t('setupThemeSubtitle', 'Select your preferred visual mode for Cloud next OS 7.0.')}</p>
            </div>

            {/* Theme Cards: Dark vs Light */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Dark Mode Card */}
              <div
                onClick={() => setSelectedTheme('dark')}
                className={`cursor-pointer rounded-2xl p-4 border transition-all relative overflow-hidden flex flex-col justify-between ${
                  selectedTheme === 'dark'
                    ? 'bg-zinc-950 border-blue-500 ring-2 ring-blue-500/40 shadow-xl'
                    : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                }`}
              >
                {/* Mini OS UI Mockup in Dark Mode */}
                <div className="h-28 rounded-xl bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-2.5 border border-zinc-800/80 mb-3 flex flex-col justify-between shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-rose-500/80" />
                      <div className="w-2 h-2 rounded-full bg-amber-500/80" />
                      <div className="w-2 h-2 rounded-full bg-emerald-500/80" />
                    </div>
                    <div className="w-12 h-1.5 rounded-full bg-zinc-800" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="w-3/4 h-2 rounded bg-blue-500/30" />
                    <div className="w-1/2 h-2 rounded bg-zinc-800" />
                  </div>
                  {/* Mini taskbar */}
                  <div className="h-4 rounded-lg bg-zinc-900/90 border border-zinc-800 flex items-center px-1.5 gap-1">
                    <div className="w-2.5 h-2.5 rounded bg-blue-500" />
                    <div className="w-2 h-2 rounded bg-zinc-700" />
                    <div className="w-2 h-2 rounded bg-zinc-700" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-sm text-zinc-100 flex items-center gap-2">
                      <Icon name="Moon" size={15} className="text-blue-400" />
                      <span>{t('themeDark', 'Dark Mode')}</span>
                    </div>
                    {selectedTheme === 'dark' && (
                      <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center text-white">
                        <Icon name="Check" size={10} />
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">{t('themeDarkDesc', 'Deep contrast, sleek midnight glass aesthetic')}</p>
                </div>
              </div>

              {/* Light Mode Card */}
              <div
                onClick={() => setSelectedTheme('light')}
                className={`cursor-pointer rounded-2xl p-4 border transition-all relative overflow-hidden flex flex-col justify-between ${
                  selectedTheme === 'light'
                    ? 'bg-slate-100 border-sky-500 ring-2 ring-sky-500/40 shadow-xl text-slate-900'
                    : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                }`}
              >
                {/* Mini OS UI Mockup in Light Mode */}
                <div className="h-28 rounded-xl bg-gradient-to-br from-slate-100 via-sky-50 to-white p-2.5 border border-slate-200 mb-3 flex flex-col justify-between shadow-inner">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-rose-400" />
                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                      <div className="w-2 h-2 rounded-full bg-emerald-400" />
                    </div>
                    <div className="w-12 h-1.5 rounded-full bg-slate-300" />
                  </div>
                  <div className="space-y-1.5">
                    <div className="w-3/4 h-2 rounded bg-sky-400/40" />
                    <div className="w-1/2 h-2 rounded bg-slate-300" />
                  </div>
                  {/* Mini taskbar */}
                  <div className="h-4 rounded-lg bg-white/90 border border-slate-200 flex items-center px-1.5 gap-1">
                    <div className="w-2.5 h-2.5 rounded bg-sky-500" />
                    <div className="w-2 h-2 rounded bg-slate-400" />
                    <div className="w-2 h-2 rounded bg-slate-400" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <div className="font-semibold text-sm text-zinc-100 flex items-center gap-2">
                      <Icon name="Sun" size={15} className="text-amber-400" />
                      <span>{t('themeLight', 'Light Mode')}</span>
                    </div>
                    {selectedTheme === 'light' && (
                      <div className="w-4 h-4 rounded-full bg-sky-500 flex items-center justify-center text-white">
                        <Icon name="Check" size={10} />
                      </div>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-1">{t('themeLightDesc', 'Bright, clean, and modern daylight workspace')}</p>
                </div>
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition-colors"
              >
                {t('back', '< Back')}
              </button>

              <button
                onClick={() => handleThemeChoice(selectedTheme)}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                <span>{t('next', 'Next >')}</span>
                <Icon name="ArrowRight" size={15} />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 5: VISUAL EFFECTS & LIQUID GLASS SELECTION */}
        {currentStep === 5 && (
          <motion.div
            key="step-5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <div>
              <h2 className="text-xl font-bold text-zinc-100">{t('effectsPromptTitle')}</h2>
              <p className="text-xs text-blue-400 font-medium mt-1">{t('effectsPromptQuestion')}</p>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 text-xs text-zinc-300 leading-relaxed space-y-2">
              <p>{t('effectsPromptDesc')}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <Icon name="Check" size={13} className="text-emerald-400" />
                  <span>{t('liquidGlass', 'Liquid Glass')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Icon name="Check" size={13} className="text-emerald-400" />
                  <span>{t('smoothTransitions', 'Smooth Animations')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Icon name="Check" size={13} className="text-emerald-400" />
                  <span>{t('crispShadows', 'Window Shadows')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Icon name="Check" size={13} className="text-emerald-400" />
                  <span>{t('customizableInSettings', 'Customizable in Settings')}</span>
                </div>
              </div>
            </div>

            {/* Option Cards */}
            <div className="space-y-2.5">
              <button
                onClick={() => handleEffectsChoice(true)}
                className="w-full p-4 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white border border-blue-400/40 text-left transition-all shadow-lg shadow-blue-500/25 flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-sm">{t('enableAllEffects')}</div>
                  <div className="text-[11px] text-blue-100/80 mt-0.5">{t('enableAllEffectsDesc', 'Highest visual fidelity, fluid animations, and translucent glass')}</div>
                </div>
                <Icon name="Sparkles" size={20} className="group-hover:scale-110 transition-transform" />
              </button>

              <button
                onClick={() => handleEffectsChoice(false)}
                className="w-full p-3.5 rounded-2xl bg-zinc-950/60 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-left transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="font-medium text-xs">{t('disableEffects')}</div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">{t('disableEffectsDesc', 'Solid colors and optimized performance')}</div>
                </div>
                <Icon name="Cpu" size={18} className="text-zinc-500" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
