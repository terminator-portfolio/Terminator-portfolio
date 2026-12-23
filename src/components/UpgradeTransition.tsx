import { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, Terminal, X } from 'lucide-react';
import { Lang, UI_TEXT } from '../data/config';

interface UpgradeTransitionProps {
  lang: Lang;
  onCancel: () => void;
  onComplete: () => void;
}

const CMD_LOGS = [
  'Microsoft Windows XP [Version 5.1.2600]',
  '(C) Copyright 1985-2001 Microsoft Corp.',
  '',
  'C:\\WINDOWS\\system32> init_upgrade.exe --target=AI_OS_2027',
  'CONNECTING TO NEURAL NET... OK',
  'VERIFYING CREATOR LICENSE [AI-TERMINATOR]... OK',
  'DOWNLOADING AI CREATOR SUITE v2.7... [100%]',
  'INJECTING VIDEO PIPELINE (VEO / KLING / CGI)... DONE',
  'MOUNTING WEB-MVP ENGINE & AUTONOMOUS AGENTS... DONE',
  'SYNCHRONIZING AUDIO & LIP-SYNC MATRIX... DONE',
  'UNMOUNTING LEGACY LUNA SHELL... OK',
  'DEPLOYING AI TERMINATOR CORE... [READY]',
  'REBOOTING INTO AI OS v2027...',
];

const PACKAGES = {
  ru: [
    'AI Video & Lip-Sync Engine (4K Cinema)',
    'Commercial CGI & Billboard Pipeline',
    'Interactive Web-MVP Runtime (React + TS)',
    'Autonomous AI Agents & n8n Orchestrator',
    'Sound Engine & Spectral Visualizer',
  ],
  en: [
    'AI Video & Lip-Sync Engine (4K Cinema)',
    'Commercial CGI & Billboard Pipeline',
    'Interactive Web-MVP Runtime (React + TS)',
    'Autonomous AI Agents & n8n Orchestrator',
    'Sound Engine & Spectral Visualizer',
  ],
};

export function UpgradeTransition({ lang, onCancel, onComplete }: UpgradeTransitionProps) {
  const t = UI_TEXT[lang];
  const [stage, setStage] = useState<'ready' | 'installing' | 'glitch'>('ready');
  const [progress, setProgress] = useState(0);
  const [visibleLogs, setVisibleLogs] = useState(0);

  useEffect(() => {
    if (stage !== 'installing') return;

    const totalMs = 3500;
    const stepMs = 140;
    const start = Date.now();

    const update = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);

      const logCount = Math.min(
        CMD_LOGS.length,
        Math.max(3, Math.ceil((elapsed / totalMs) * CMD_LOGS.length))
      );
      setVisibleLogs(logCount);

      if (elapsed >= totalMs) {
        window.clearInterval(intervalId);
        setStage('glitch');
      }
    };

    update();
    const intervalId = window.setInterval(update, stepMs);
    return () => window.clearInterval(intervalId);
  }, [stage]);

  useEffect(() => {
    if (stage !== 'glitch') return;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 820);
    return () => window.clearTimeout(timer);
  }, [stage, onComplete]);

  const totalSegments = 24;
  const filledSegments = Math.round((progress / 100) * totalSegments);

  return (
    <div
      data-testid="upgrade-transition-layer"
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/35 backdrop-blur-[1px] xp-font"
    >
      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-4 max-w-[1120px] w-full">
        {/* Classic XP Upgrade Wizard Window */}
        <section
          aria-label={t.upgradeWizardTitle}
          className="xp-window w-full max-w-[540px] flex flex-col overflow-hidden"
        >
          <div className="xp-titlebar h-[30px] px-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <h2 className="text-[12px] font-bold truncate">{t.upgradeWizardTitle}</h2>
            </div>
            {stage === 'ready' && (
              <button
                type="button"
                onClick={onCancel}
                aria-label={t.close}
                className="xp-btn-control xp-btn-close"
              >
                <X className="w-3 h-3 stroke-[2.8]" />
              </button>
            )}
          </div>

          {/* Blue XP Wizard Banner */}
          <div className="bg-gradient-to-r from-[#0046c7] via-[#1c66e5] to-[#4e95ff] text-white px-5 py-4 flex items-center justify-between gap-4 border-b border-[#003599]">
            <div>
              <p className="text-[11px] font-mono text-sky-100">WINDOWS XP → AI OS v2027</p>
              <h3 className="text-[16px] font-bold mt-0.5 leading-snug">
                {t.upgradeWizardSubtitle}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-lg bg-white/15 border border-white/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </div>
          </div>

          <div className="p-5 bg-[#ece9d8] text-black space-y-4">
            <div className="space-y-2">
              <div className="text-[12px] font-bold text-[#003c74]">{t.upgradeModulesTitle}</div>
              <ul className="bg-white border border-[#919b9c] p-3 space-y-1.5 text-[12px]">
                {PACKAGES[lang].map((pkg, idx) => {
                  const done =
                    stage !== 'ready' && progress >= Math.round(((idx + 1) / PACKAGES[lang].length) * 95);
                  return (
                    <li key={pkg} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <CheckCircle2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            done ? 'text-[#24ab1b]' : 'text-[#316ac5]'
                          }`}
                        />
                        <span>{pkg}</span>
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        {done ? 'OK' : stage === 'installing' ? '...' : 'READY'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {stage !== 'ready' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-zinc-800">{t.upgradeInstalling}</span>
                  <span className="font-mono font-bold tabular-nums">{progress}%</span>
                </div>
                {/* Classic segmented green XP progress bar */}
                <div
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="xp-progress-track h-5 p-[2px] flex items-center gap-[2px]"
                >
                  {Array.from({ length: totalSegments }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-full flex-1 rounded-[1px] ${
                        idx < filledSegments ? 'xp-progress-chunk' : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#d4d0c8] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={stage !== 'ready'}
                onClick={onCancel}
                className="xp-button px-4 py-1.5 text-[12px] disabled:opacity-45 cursor-pointer"
              >
                {lang === 'ru' ? 'Отмена' : 'Cancel'}
              </button>

              <button
                type="button"
                disabled={stage !== 'ready'}
                onClick={() => setStage('installing')}
                data-testid="start-upgrade-btn"
                className="xp-button xp-button-primary px-4 py-2 text-[12px] font-bold text-[#003599] disabled:opacity-60 cursor-pointer"
              >
                {t.upgradeButton}
              </button>
            </div>
          </div>
        </section>

        {/* Automatic CMD Terminal Window opening alongside during installation */}
        {stage !== 'ready' && (
          <section
            aria-label="C:\WINDOWS\system32\cmd.exe"
            data-testid="upgrade-cmd-terminal"
            className="xp-window w-full max-w-[500px] flex flex-col overflow-hidden"
          >
            <div className="xp-titlebar h-[30px] px-2.5 flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-white shrink-0" />
              <h2 className="text-[12px] font-bold truncate font-mono">
                C:\WINDOWS\system32\cmd.exe
              </h2>
            </div>

            <div className="bg-black text-[#c7f9cc] font-mono text-[12px] leading-relaxed p-4 h-[320px] overflow-y-auto">
              {CMD_LOGS.slice(0, visibleLogs).map((line, idx) => (
                <div key={idx} className={line.includes('OK') || line.includes('DONE') || line.includes('READY') ? 'text-[#4ade80]' : 'text-zinc-200'}>
                  {line || '\u00A0'}
                </div>
              ))}
              <span className="inline-block w-2 h-4 bg-[#4ade80] align-middle mt-1" />
            </div>
          </section>
        )}
      </div>

      {/* Short Glitch / Reassembly Overlay on 100% */}
      {stage === 'glitch' && (
        <div
          data-testid="os-glitch-flash"
          className="fixed inset-0 z-[200] pointer-events-none os-glitch-overlay bg-[#090b10] flex items-center justify-center"
        >
          <div className="text-center font-mono space-y-2">
            <div className="text-sky-400 text-xs tracking-[0.35em]">INITIALIZING KERNEL</div>
            <div className="text-white text-3xl font-bold tracking-widest">AI-OS v2027</div>
          </div>
        </div>
      )}
    </div>
  );
}
