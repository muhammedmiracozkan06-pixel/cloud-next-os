import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ShieldAlert, XCircle, Play, Wrench, Terminal as TerminalIcon, Power } from 'lucide-react';
import { useOS } from '../context/OSContext';
import { computeIntegrity, tx } from '../utils/systemIntegrity';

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

/** Crash visual: ugly random colors, tearing / sliding screen and question marks, then the blue screen. */
export const CrashGlitchScreen: React.FC = () => {
  const { crashGlitch, finishCrashGlitch } = useOS();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finishRef = useRef(finishCrashGlitch);
  finishRef.current = finishCrashGlitch;
  const active = Boolean(crashGlitch);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      finishRef.current();
      return;
    }
    const W = (canvas.width = window.innerWidth);
    const H = (canvas.height = window.innerHeight);
    const root = document.getElementById('axion-os-root') as HTMLElement | null;
    const prevTransform = root?.style.transform ?? '';
    const prevFilter = root?.style.filter ?? '';
    const prevBodyBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#000';

    const DURATION = 5200;
    const start = performance.now();
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const rcolor = () => `rgb(${rnd(0, 255) | 0},${rnd(0, 255) | 0},${rnd(0, 255) | 0})`;

    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / DURATION);

      // Random (ugly) colored blocks
      const blocks = 4 + Math.floor(t * 50);
      for (let i = 0; i < blocks; i++) {
        ctx.fillStyle = rcolor();
        ctx.fillRect(rnd(0, W), rnd(0, H), rnd(10, W * (0.1 + 0.5 * t)), rnd(4, 20 + 120 * t));
      }

      // Screen tearing: horizontal bands slide sideways
      const bands = 2 + Math.floor(t * 9);
      for (let i = 0; i < bands; i++) {
        const y = rnd(0, H);
        const h = rnd(8, 40 + 140 * t);
        const dx = rnd(-1, 1) * W * (0.05 + 0.35 * t);
        ctx.drawImage(canvas, 0, y, W, h, dx, y, W, h);
      }

      // Question marks
      const marks = 1 + Math.floor(t * 12);
      for (let i = 0; i < marks; i++) {
        const size = rnd(24, 60 + 180 * t);
        ctx.font = `bold ${size}px sans-serif`;
        ctx.fillStyle = Math.random() < 0.5 ? '#ffffff' : rcolor();
        ctx.fillText('?', rnd(0, W), rnd(size, H));
      }

      if (Math.random() < 0.12) ctx.clearRect(0, 0, W, H); // flicker
      canvas.style.opacity = String(Math.min(1, (0.25 + 0.75 * t) * rnd(0.7, 1.2)));

      // The real desktop shakes, slides and changes colors underneath
      if (root) {
        root.style.transform = `translate(${rnd(-1, 1) * (10 + 90 * t)}px, ${rnd(-1, 1) * (4 + 40 * t)}px) skewX(${rnd(-1, 1) * (2 + 18 * t)}deg)`;
        root.style.filter = `hue-rotate(${rnd(0, 360)}deg) saturate(${1 + rnd(0, 3) * t}) contrast(${1 + t})`;
      }
    };

    const interval = setInterval(tick, 55);
    const timeout = setTimeout(() => finishRef.current(), DURATION);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
      if (root) {
        root.style.transform = prevTransform;
        root.style.filter = prevFilter;
      }
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      id="crash-glitch-screen"
      ref={canvasRef}
      className="fixed inset-0 z-[999999997] w-screen h-screen cursor-none"
      style={{ opacity: 0.25 }}
    />
  );
};

const FILE_SIZE = (n?: number) => (n === undefined ? '' : String(n).padStart(10, ' '));

/** Command prompt of the recovery environment. Only here: userlist / userselect / passwordchng. */
const RecoveryTerminal: React.FC<{ onExit: () => void }> = ({ onExit }) => {
  const { fileSystem, repairSystem, restartOS, settings, updateSettings } = useOS();
  const lang = settings.language;
  const [cwd, setCwd] = useState('C:');
  const [selected, setSelected] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<string[]>(() => [
    'Axion Recovery Environment [Version 7.0]',
    tx(lang, 'Yardım için HELP yazın.', 'Type HELP for a list of commands.'),
    '',
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);
  useEffect(() => endRef.current?.scrollIntoView({ block: 'end' }), [lines]);

  const prompt = `${cwd.replace(/\//g, '\\')}> `;
  const hasPassword = Boolean(settings.lockPin && settings.lockPin.trim() !== '');
  const users = [
    { name: settings.username, role: tx(lang, 'Yönetici', 'Administrator'), enabled: true },
    { name: 'Guest', role: tx(lang, 'Misafir', 'Guest'), enabled: false },
    { name: 'DefaultAccount', role: tx(lang, 'Sistem', 'System'), enabled: false },
  ];
  const unquote = (v: string) => v.trim().replace(/^"(.*)"$/, '$1').trim();

  const run = (raw: string) => {
    const cmd = raw.trim();
    const out: string[] = [`${prompt}${raw}`];
    if (!cmd) {
      setLines((l) => [...l, ...out]);
      return;
    }
    const first = cmd.split(/\s+/)[0];
    const argStr = cmd.slice(first.length).trim();
    const c = first.toLowerCase();

    switch (c) {
      case 'help':
        out.push(
          tx(lang, 'Kurtarma Komut Referansı:', 'Recovery Command Reference:'),
          '  DIR                      ' + tx(lang, 'Geçerli klasörü listeler', 'Lists the current folder'),
          '  CD <klasör | ..>         ' + tx(lang, 'Klasör değiştirir', 'Changes folder'),
          '  TYPE <dosya>             ' + tx(lang, 'Dosya içeriğini gösterir', 'Shows file contents'),
          '  SFC /SCANNOW             ' + tx(lang, 'Eksik sistem dosyalarını onarır', 'Repairs missing system files'),
          '  USERLIST                 ' + tx(lang, 'Kullanıcı hesaplarını listeler', 'Lists user accounts'),
          '  USERSELECT "kullanıcı"   ' + tx(lang, 'Bir kullanıcı hesabı seçer', 'Selects a user account'),
          '  PASSWORDCHNG /RESET      ' + tx(lang, 'Seçili kullanıcının şifresini kaldırır', 'Removes the selected user password'),
          '  CLS                      ' + tx(lang, 'Ekranı temizler', 'Clears the screen'),
          '  EXIT                     ' + tx(lang, 'Kurtarma menüsüne döner', 'Returns to the recovery menu'),
          '  RESTART                  ' + tx(lang, 'Bilgisayarı yeniden başlatır', 'Restarts the computer')
        );
        break;
      case 'cls':
        setLines([]);
        return;
      case 'dir': {
        const dir = fileSystem.find((f) => f.path === cwd && f.type === 'folder');
        const children = dir ? fileSystem.filter((f) => f.parentId === dir.id) : [];
        out.push(tx(lang, ` ${cwd.replace(/\//g, '\\')} dizini`, ` Directory of ${cwd.replace(/\//g, '\\')}`), '');
        children.forEach((f) => out.push(f.type === 'folder' ? `  <DIR>       ${f.name}` : `${FILE_SIZE(f.size)}    ${f.name}`));
        out.push('', tx(lang, `  ${children.length} öğe`, `  ${children.length} item(s)`));
        break;
      }
      case 'cd': {
        const target = unquote(argStr);
        if (!target) {
          out.push(cwd.replace(/\//g, '\\'));
        } else if (target === '..') {
          setCwd(cwd.includes('/') ? cwd.slice(0, cwd.lastIndexOf('/')) : cwd);
        } else {
          const norm = target.replace(/\\/g, '/').replace(/\/$/, '');
          const dir = fileSystem.find((f) => f.path === cwd && f.type === 'folder');
          const dest = fileSystem.find(
            (f) =>
              f.type === 'folder' &&
              (f.path.toLowerCase() === norm.toLowerCase() ||
                (f.parentId === dir?.id && f.name.toLowerCase() === norm.toLowerCase()))
          );
          if (dest) setCwd(dest.path);
          else out.push(tx(lang, 'Sistem belirtilen yolu bulamıyor.', 'The system cannot find the path specified.'));
        }
        break;
      }
      case 'type': {
        const name = unquote(argStr).toLowerCase();
        const dir = fileSystem.find((f) => f.path === cwd && f.type === 'folder');
        const file = fileSystem.find((f) => f.type === 'file' && f.parentId === dir?.id && f.name.toLowerCase() === name);
        if (!name) out.push(tx(lang, 'Komutun sözdizimi hatalı.', 'The syntax of the command is incorrect.'));
        else if (!file) out.push(tx(lang, 'Sistem belirtilen dosyayı bulamıyor.', 'The system cannot find the file specified.'));
        else out.push(...(file.content || '').split('\n').slice(0, 60));
        break;
      }
      case 'sfc': {
        if (argStr.toLowerCase() !== '/scannow') {
          out.push('SFC /SCANNOW');
        } else {
          const n = repairSystem('all');
          out.push(
            tx(lang, 'Sistem taraması başlatılıyor...', 'Beginning system scan...'),
            n > 0
              ? tx(lang, `Bozuk dosyalar bulundu ve onarıldı. (${n} dosya geri yüklendi)`, `Corrupt files were found and repaired. (${n} file(s) restored)`)
              : tx(lang, 'Sistem Dosyası Denetleyicisi bütünlük ihlali bulamadı.', 'System File Checker did not find any integrity violations.')
          );
        }
        break;
      }
      case 'userlist':
        out.push(tx(lang, 'Kullanıcı hesapları:', 'User accounts:'), '');
        users.forEach((u, i) => {
          const status = u.enabled
            ? `${tx(lang, 'Şifre', 'Password')}: ${hasPassword ? tx(lang, 'Var', 'Set') : tx(lang, 'Yok', 'None')}`
            : tx(lang, 'Devre dışı', 'Disabled');
          out.push(`  [${i + 1}] ${u.name}  (${u.role})  -  ${status}${selected === u.name ? '   <' + tx(lang, 'seçili', 'selected') + '>' : ''}`);
        });
        break;
      case 'userselect': {
        const name = unquote(argStr);
        if (!name) {
          out.push(tx(lang, 'Kullanım: USERSELECT "kullanıcı adı"', 'Usage: USERSELECT "username"'));
          break;
        }
        const user = users.find((u) => u.name.toLowerCase() === name.toLowerCase());
        if (!user) out.push(tx(lang, `Kullanıcı bulunamadı: ${name}`, `User not found: ${name}`));
        else if (!user.enabled) out.push(tx(lang, `${user.name} hesabı devre dışı.`, `The account ${user.name} is disabled.`));
        else {
          setSelected(user.name);
          out.push(tx(lang, `Kullanıcı seçildi: ${user.name}`, `User selected: ${user.name}`));
        }
        break;
      }
      case 'passwordchng': {
        if (argStr.toLowerCase() !== '/reset') {
          out.push(tx(lang, 'Kullanım: PASSWORDCHNG /RESET', 'Usage: PASSWORDCHNG /RESET'));
        } else if (!selected) {
          out.push(tx(lang, 'Kullanıcı seçilmedi. Önce USERSELECT "kullanıcı adı" kullanın.', 'No user selected. Use USERSELECT "username" first.'));
        } else if (!hasPassword) {
          out.push(tx(lang, `${selected} hesabının zaten şifresi yok.`, `${selected} already has no password.`));
        } else {
          updateSettings({ lockPin: '' });
          out.push(tx(lang, `${selected} hesabının şifresi kaldırıldı.`, `The password of ${selected} has been removed.`));
        }
        break;
      }
      case 'exit':
        setLines((l) => [...l, ...out]);
        onExit();
        return;
      case 'restart':
      case 'reboot':
        out.push(tx(lang, 'Yeniden başlatılıyor...', 'Restarting...'));
        setLines((l) => [...l, ...out]);
        restartOS();
        return;
      default:
        out.push(tx(lang, `'${first}' iç ya da dış komut, çalıştırılabilir program veya toplu iş dosyası olarak tanınmıyor.`, `'${first}' is not recognized as an internal or external command, operable program or batch file.`));
    }
    out.push('');
    setLines((l) => [...l, ...out]);
  };

  return (
    <div
      className="w-[820px] max-w-[94vw] h-[520px] max-h-[88vh] flex flex-col rounded-lg border border-zinc-600/60 bg-black shadow-2xl overflow-hidden"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-800 text-xs text-zinc-200 select-none">
        <span>{tx(lang, 'Komut İstemi - Kurtarma Ortamı', 'Command Prompt - Recovery Environment')}</span>
        <button onClick={onExit} className="px-2 py-0.5 rounded hover:bg-zinc-700">✕</button>
      </div>
      <div className="flex-1 overflow-y-auto p-3 font-mono text-[13px] leading-5 text-zinc-300 whitespace-pre-wrap break-words">
        {lines.map((l, i) => (
          <div key={i}>{l || '\u00A0'}</div>
        ))}
        <form
          className="flex"
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
            setInput('');
          }}
        >
          <span className="whitespace-pre">{prompt}</span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent outline-none text-zinc-100 caret-zinc-100"
            spellCheck={false}
            autoComplete="off"
          />
        </form>
        <div ref={endRef} />
      </div>
    </div>
  );
};

/** Recovery Menu: shown after a crash, when the system cannot boot, or via F8 on the lock screen. */
export const RecoveryScreen: React.FC = () => {
  const { recovery, bsod, crashGlitch, isRestarting, repairSystem, restartOS, settings, fileSystem } = useOS();
  const [view, setView] = useState<'menu' | 'terminal'>('menu');
  const [repairing, setRepairing] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!recovery) {
      setView('menu');
      setStatus(null);
    }
  }, [recovery]);

  if (!recovery || bsod || crashGlitch || isRestarting) return null;
  const lang = settings.language;
  const bootBroken = computeIntegrity(fileSystem).bootBroken;

  const handleRepair = () => {
    setRepairing(true);
    setStatus(null);
    setTimeout(() => {
      const n = repairSystem('boot');
      setRepairing(false);
      setStatus(
        n > 0
          ? tx(lang, `Başlangıç Onarımı tamamlandı: ${n} dosya geri yüklendi.`, `Startup Repair finished: ${n} file(s) restored.`)
          : tx(lang, 'Başlangıç Onarımı bu bilgisayarda bir sorun bulamadı.', 'Startup Repair could not find any problem on this PC.')
      );
    }, 1800);
  };

  const reasonText =
    bootBroken.length > 0
      ? tx(lang, 'Axion OS düzgün başlatılamadı. Başlatma için gerekli bir sistem dosyası eksik veya bozuk.', 'Axion OS did not start correctly. A file required to start the system is missing or damaged.')
      : recovery.reason === 'crash'
      ? tx(lang, 'Axion OS beklenmedik bir şekilde kapandı (çok fazla işlem aynı anda açıldı).', 'Axion OS shut down unexpectedly (too many processes were open at once).')
      : tx(lang, 'Kurtarma ortamı.', 'Recovery environment.');

  const options = [
    { icon: Play, label: tx(lang, 'Devam et', 'Continue'), desc: tx(lang, 'Çık ve Axion OS\'e devam et', 'Exit and continue to Axion OS'), onClick: () => restartOS() },
    { icon: Wrench, label: tx(lang, 'Başlangıç Onarımı', 'Startup Repair'), desc: tx(lang, 'Windows\'un başlamasını engelleyen sorunları düzelt', 'Fix problems that keep Axion OS from loading'), onClick: handleRepair },
    { icon: TerminalIcon, label: tx(lang, 'Komut İstemi', 'Command Prompt'), desc: tx(lang, 'Gelişmiş sorun giderme için komut satırı', 'Command line for advanced troubleshooting'), onClick: () => setView('terminal') },
    { icon: Power, label: tx(lang, 'Yeniden Başlat', 'Restart'), desc: tx(lang, 'Bilgisayarı yeniden başlat', 'Restart the computer'), onClick: () => restartOS() },
  ];

  return (
    <div
      id="recovery-screen"
      className="fixed inset-0 z-[999999998] bg-[#0b0b0f] text-zinc-100 flex items-center justify-center select-none font-sans"
    >
      {view === 'terminal' ? (
        <RecoveryTerminal onExit={() => setView('menu')} />
      ) : (
        <div className="w-[600px] max-w-[92vw] space-y-6 px-6">
          <div className="flex items-center gap-3">
            <ShieldAlert className="w-9 h-9 text-sky-400" />
            <div>
              <h1 className="text-2xl font-semibold">{tx(lang, 'Kurtarma Menüsü', 'Recovery Menu')}</h1>
              <p className="text-sm text-zinc-400">{tx(lang, 'Bir seçenek belirleyin', 'Choose an option')}</p>
            </div>
          </div>
          <p className="text-sm text-zinc-300">{reasonText}</p>
          {bootBroken.length > 0 && (
            <ul className="text-xs font-mono bg-zinc-900 border border-zinc-800 rounded p-3 space-y-1.5">
              {bootBroken.map((d) => (
                <li key={d.path}>
                  {d.path.replace('C:', '')} — {tx(lang, 'Hata kodu', 'Error code')}: {d.bootErrorCode}
                </li>
              ))}
            </ul>
          )}
          <div className="space-y-2">
            {options.map((o) => (
              <button
                key={o.label}
                disabled={repairing}
                onClick={o.onClick}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-sky-500/50 disabled:opacity-50 text-left transition-colors"
              >
                <o.icon className="w-6 h-6 text-sky-400 shrink-0" />
                <span>
                  <span className="block text-sm font-medium">{o.label}</span>
                  <span className="block text-xs text-zinc-400">{o.desc}</span>
                </span>
              </button>
            ))}
          </div>
          {(repairing || status) && (
            <p className="text-sm text-sky-300">{repairing ? tx(lang, 'Bilgisayarınız onarılıyor...', 'Repairing your PC...') : status}</p>
          )}
        </div>
      )}
    </div>
  );
};
