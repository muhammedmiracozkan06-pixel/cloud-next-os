import React, { useEffect, useState } from 'react';
import { AlertTriangle, ShieldAlert, XCircle } from 'lucide-react';
import { useOS } from '../context/OSContext';
import { tx } from '../utils/systemIntegrity';

/** Windows-style modal: confirmation for system file deletion, and error dialogs. */
export const SystemDialog: React.FC = () => {
  const { systemDialog, dismissSystemDialog, confirmSystemDialog, repairSystem, settings } = useOS();
  if (!systemDialog) return null;
  const lang = settings.language;
  const isConfirm = systemDialog.kind === 'confirm';

  const handleRepair = () => {
    dismissSystemDialog();
    repairSystem('all');
  };

  return (
    <div
      id="system-dialog"
      className="fixed inset-0 z-[99999990] flex items-center justify-center bg-black/50 backdrop-blur-[2px] select-none"
    >
      <div className="w-[460px] max-w-[92vw] rounded-lg border border-zinc-600/60 bg-zinc-900 shadow-2xl text-zinc-100 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 border-b border-zinc-700 text-sm font-medium">
          {isConfirm ? (
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          ) : (
            <XCircle className="w-4 h-4 text-red-400" />
          )}
          {systemDialog.title}
        </div>
        <div className="p-5 space-y-3">
          <p className="text-sm leading-relaxed text-zinc-200">{systemDialog.message}</p>
          {systemDialog.details && systemDialog.details.length > 0 && (
            <ul className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded p-2.5 space-y-1.5">
              {systemDialog.details.map((d, i) => (
                <li key={i}>• {d}</li>
              ))}
            </ul>
          )}
          {systemDialog.code && (
            <p className="text-[11px] font-mono text-zinc-500">
              {tx(lang, 'Hata kodu', 'Error code')}: {systemDialog.code}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2 px-4 py-3 bg-zinc-950/60 border-t border-zinc-800">
          {isConfirm ? (
            <>
              <button
                onClick={confirmSystemDialog}
                className="px-4 py-1.5 text-sm rounded bg-red-600 hover:bg-red-500 text-white"
              >
                {tx(lang, 'Sil', 'Delete')}
              </button>
              <button
                onClick={dismissSystemDialog}
                className="px-4 py-1.5 text-sm rounded bg-zinc-700 hover:bg-zinc-600"
              >
                {tx(lang, 'İptal', 'Cancel')}
              </button>
            </>
          ) : (
            <>
              {systemDialog.offerRepair && (
                <button
                  onClick={handleRepair}
                  className="px-4 py-1.5 text-sm rounded bg-blue-600 hover:bg-blue-500 text-white"
                >
                  {tx(lang, 'Sistemi Onar (SFC)', 'Repair System (SFC)')}
                </button>
              )}
              <button
                onClick={dismissSystemDialog}
                className="px-4 py-1.5 text-sm rounded bg-zinc-700 hover:bg-zinc-600"
              >
                {tx(lang, 'Tamam', 'OK')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/** Blue screen of death, then automatic reboot. */
export const BsodScreen: React.FC = () => {
  const { bsod, rebootFromBsod, settings } = useOS();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!bsod) {
      setProgress(0);
      return;
    }
    const timer = setInterval(() => {
      setProgress((p) => Math.min(100, p + 4));
    }, 160);
    return () => clearInterval(timer);
  }, [bsod]);

  useEffect(() => {
    if (bsod && progress >= 100) rebootFromBsod();
  }, [bsod, progress, rebootFromBsod]);

  if (!bsod) return null;
  const lang = settings.language;

  return (
    <div
      id="bsod-screen"
      className="fixed inset-0 z-[999999999] bg-[#0a5eb5] text-white flex flex-col justify-center px-[8vw] select-none cursor-none font-sans"
    >
      <div className="text-[110px] leading-none mb-6">:(</div>
      <p className="text-2xl max-w-3xl leading-snug mb-8">
        {tx(
          lang,
          'Sisteminizde bir sorun oluştu ve yeniden başlatılması gerekiyor. Yalnızca bazı hata bilgilerini topluyoruz, ardından sizin için yeniden başlatacağız.',
          'Your PC ran into a problem and needs to restart. We are just collecting some error info, and then we will restart for you.'
        )}
      </p>
      <p className="text-xl mb-8">{progress}% {tx(lang, 'tamamlandı', 'complete')}</p>
      <div className="text-sm space-y-1 opacity-90">
        <p>{tx(lang, 'Bu soruyla ilgili daha fazla bilgi için: axion.os/stopcode', 'For more information about this issue: axion.os/stopcode')}</p>
        <p>{tx(lang, 'Durdurma kodu', 'Stop code')}: {bsod.stopCode}</p>
        <p>{tx(lang, 'Başarısız olan dosya', 'What failed')}: {bsod.file}</p>
      </div>
    </div>
  );
};

/** Shown when a boot-critical file is missing: recovery environment. */
export const BootFailureScreen: React.FC = () => {
  const { bootFailure, bsod, repairSystem, restartOS, settings, isRestarting } = useOS();
  const [repairing, setRepairing] = useState(false);
  if (!bootFailure || bsod || isRestarting) return null;
  const lang = settings.language;

  const handleRepair = () => {
    setRepairing(true);
    setTimeout(() => {
      repairSystem('boot');
      setRepairing(false);
      restartOS();
    }, 1800);
  };

  return (
    <div
      id="boot-failure-screen"
      className="fixed inset-0 z-[999999998] bg-[#0b0b0f] text-zinc-100 flex items-center justify-center select-none font-sans"
    >
      <div className="w-[560px] max-w-[92vw] space-y-6 px-6">
        <div className="flex items-center gap-3">
          <ShieldAlert className="w-10 h-10 text-red-400" />
          <h1 className="text-2xl font-semibold">{tx(lang, 'Kurtarma', 'Recovery')}</h1>
        </div>
        <p className="text-lg">
          {tx(lang, 'Axion OS düzgün başlatılamadı.', 'Axion OS did not start correctly.')}
        </p>
        <p className="text-sm text-zinc-400">
          {tx(
            lang,
            'Başlatma için gerekli bir sistem dosyası eksik veya bozuk. Başlangıç Onarımı bu dosyaları geri yükleyebilir.',
            'A file required to start the system is missing or damaged. Startup Repair can restore it.'
          )}
        </p>
        <ul className="text-xs font-mono bg-zinc-900 border border-zinc-800 rounded p-3 space-y-1.5">
          {bootFailure.map((d) => (
            <li key={d.path}>
              {d.path.replace('C:', '')} — {tx(lang, 'Hata kodu', 'Error code')}: {d.bootErrorCode}
            </li>
          ))}
        </ul>
        <div className="flex gap-3">
          <button
            disabled={repairing}
            onClick={handleRepair}
            className="px-5 py-2 text-sm rounded bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white"
          >
            {repairing
              ? tx(lang, 'Onarılıyor...', 'Repairing...')
              : tx(lang, 'Başlangıç Onarımı', 'Startup Repair')}
          </button>
          <button
            disabled={repairing}
            onClick={restartOS}
            className="px-5 py-2 text-sm rounded bg-zinc-700 hover:bg-zinc-600 disabled:opacity-60"
          >
            {tx(lang, 'Yeniden Başlat', 'Restart')}
          </button>
        </div>
      </div>
    </div>
  );
};
