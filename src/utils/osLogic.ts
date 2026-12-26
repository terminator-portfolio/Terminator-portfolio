import { Lang, OSMode, SITE_CONFIG } from '../data/config';
import { PortfolioCase, VideoAspectRatio } from '../data/cases';

export type WindowId =
  | 'my-computer'
  | 'about'
  | 'portfolio'
  | 'case-viewer'
  | 'nda'
  | 'contacts'
  | 'recycle-bin'
  | 'resume-2001'
  | 'system-info'
  | 'upgrade-wizard'
  | 'arsenal'
  | 'mission-log'
  | 'sound-engine'
  | 'paint'
  | 'admin';

export interface WindowInstance {
  id: WindowId;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized?: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export type WindowRegistry = Record<WindowId, WindowInstance>;

export interface WindowBounds {
  viewportWidth: number;
  viewportHeight: number;
  topInset: number;
  bottomInset: number;
}

export function clampWindowPosition(
  x: number,
  y: number,
  width: number,
  height: number,
  bounds: WindowBounds
): { x: number; y: number } {
  const minVisibleX = Math.min(120, width);
  const maxX = Math.max(0, bounds.viewportWidth - minVisibleX);
  const minX = -Math.max(0, width - minVisibleX);
  const minY = bounds.topInset;
  const maxY = Math.max(minY, bounds.viewportHeight - bounds.bottomInset - Math.min(48, height));

  return {
    x: Math.round(Math.min(maxX, Math.max(minX, x))),
    y: Math.round(Math.min(maxY, Math.max(minY, y))),
  };
}

export function getMaxZIndex(windows: WindowRegistry): number {
  let max = 10;
  for (const key of Object.keys(windows) as WindowId[]) {
    if (windows[key].zIndex > max) {
      max = windows[key].zIndex;
    }
  }
  return max;
}

export function openWindowState(windows: WindowRegistry, id: WindowId): WindowRegistry {
  const nextZ = getMaxZIndex(windows) + 1;
  return {
    ...windows,
    [id]: {
      ...windows[id],
      isOpen: true,
      isMinimized: false,
      zIndex: nextZ,
    },
  };
}

export function focusWindowState(windows: WindowRegistry, id: WindowId): WindowRegistry {
  const current = windows[id];
  if (!current.isOpen) {
    return openWindowState(windows, id);
  }
  const maxZ = getMaxZIndex(windows);
  if (current.zIndex === maxZ && !current.isMinimized) {
    return windows;
  }
  return {
    ...windows,
    [id]: {
      ...current,
      isMinimized: false,
      zIndex: maxZ + 1,
    },
  };
}

export function minimizeWindowState(windows: WindowRegistry, id: WindowId): WindowRegistry {
  return {
    ...windows,
    [id]: {
      ...windows[id],
      isMinimized: true,
    },
  };
}

export function toggleMaximizeWindowState(windows: WindowRegistry, id: WindowId): WindowRegistry {
  const current = windows[id];
  const nextZ = getMaxZIndex(windows) + 1;
  return {
    ...windows,
    [id]: {
      ...current,
      isOpen: true,
      isMinimized: false,
      isMaximized: !current.isMaximized,
      zIndex: nextZ,
    },
  };
}

export function closeWindowState(windows: WindowRegistry, id: WindowId): WindowRegistry {
  return {
    ...windows,
    [id]: {
      ...windows[id],
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
    },
  };
}

export function moveWindowState(
  windows: WindowRegistry,
  id: WindowId,
  x: number,
  y: number,
  bounds: WindowBounds
): WindowRegistry {
  const target = windows[id];
  const clamped = clampWindowPosition(x, y, target.width, target.height, bounds);
  return {
    ...windows,
    [id]: {
      ...target,
      x: clamped.x,
      y: clamped.y,
    },
  };
}

/**
 * Opens the video/case player window with aspect-aware dimensions so vertical 9:16 / 3:4
 * reels get a focused portrait frame and never overflow the desktop viewport.
 */
export function openCaseViewerWindowState(
  windows: WindowRegistry,
  aspectRatio: VideoAspectRatio | undefined,
  bounds: WindowBounds
): WindowRegistry {
  const opened = openWindowState(windows, 'case-viewer');
  const current = opened['case-viewer'];
  const isPortrait = aspectRatio === '9:16' || aspectRatio === '3:4';

  const maxAvailWidth = Math.max(360, bounds.viewportWidth - 32);
  const maxAvailHeight = Math.max(
    420,
    bounds.viewportHeight - bounds.topInset - bounds.bottomInset - 24
  );

  const targetWidth = Math.min(isPortrait ? 540 : 740, maxAvailWidth);
  const targetHeight = Math.min(isPortrait ? 760 : 640, maxAvailHeight);

  const desiredX = Math.max(12, Math.round((bounds.viewportWidth - targetWidth) / 2));
  const desiredY = Math.max(
    bounds.topInset + 10,
    Math.min(
      bounds.topInset + (isPortrait ? 18 : 34),
      bounds.viewportHeight - bounds.bottomInset - targetHeight - 10
    )
  );
  const clamped = clampWindowPosition(desiredX, desiredY, targetWidth, targetHeight, bounds);

  return {
    ...opened,
    'case-viewer': {
      ...current,
      width: targetWidth,
      height: targetHeight,
      x: clamped.x,
      y: clamped.y,
    },
  };
}

export function createInitialXpWindows(): WindowRegistry {
  return {
    'my-computer': {
      id: 'my-computer',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 155,
      y: 44,
      width: 680,
      height: 480,
    },
    about: {
      id: 'about',
      isOpen: true,
      isMinimized: false,
      zIndex: 13,
      x: 132,
      y: 26,
      width: 512,
      height: 612,
    },
    portfolio: {
      id: 'portfolio',
      isOpen: true,
      isMinimized: false,
      zIndex: 12,
      x: 658,
      y: 26,
      width: 520,
      height: 612,
    },
    'case-viewer': {
      id: 'case-viewer',
      isOpen: false,
      isMinimized: false,
      zIndex: 14,
      x: 240,
      y: 38,
      width: 740,
      height: 640,
    },
    nda: {
      id: 'nda',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 240,
      y: 84,
      width: 620,
      height: 470,
    },
    contacts: {
      id: 'contacts',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 320,
      y: 66,
      width: 590,
      height: 545,
    },
    'recycle-bin': {
      id: 'recycle-bin',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 280,
      y: 120,
      width: 520,
      height: 360,
    },
    'resume-2001': {
      id: 'resume-2001',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 260,
      y: 96,
      width: 520,
      height: 420,
    },
    'system-info': {
      id: 'system-info',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 420,
      y: 130,
      width: 440,
      height: 390,
    },
    'upgrade-wizard': {
      id: 'upgrade-wizard',
      isOpen: false,
      isMinimized: false,
      zIndex: 20,
      x: 190,
      y: 110,
      width: 540,
      height: 430,
    },
    arsenal: {
      id: 'arsenal',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 180,
      y: 74,
      width: 640,
      height: 490,
    },
    'mission-log': {
      id: 'mission-log',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 240,
      y: 84,
      width: 630,
      height: 470,
    },
    'sound-engine': {
      id: 'sound-engine',
      isOpen: false,
      isMinimized: false,
      zIndex: 10,
      x: 780,
      y: 110,
      width: 470,
      height: 440,
    },
    paint: {
      id: 'paint',
      isOpen: false,
      isMinimized: false,
      zIndex: 15,
      x: 210,
      y: 42,
      width: 700,
      height: 530,
    },
    admin: {
      id: 'admin',
      isOpen: false,
      isMinimized: false,
      zIndex: 16,
      x: 240,
      y: 44,
      width: 680,
      height: 590,
    },
  };
}

export function createInitialAiosWindows(): WindowRegistry {
  const base = createInitialXpWindows();
  return {
    ...base,
    about: {
      ...base.about,
      isOpen: false,
      isMinimized: false,
      zIndex: 12,
      x: 72,
      y: 66,
      width: 510,
      height: 625,
    },
    portfolio: {
      ...base.portfolio,
      isOpen: false,
      isMinimized: false,
      zIndex: 13,
      x: 608,
      y: 66,
      width: 756,
      height: 675,
    },
    arsenal: {
      ...base.arsenal,
      isOpen: false,
      x: 150,
      y: 96,
      width: 670,
      height: 500,
    },
    'mission-log': {
      ...base['mission-log'],
      isOpen: false,
      x: 220,
      y: 94,
      width: 650,
      height: 480,
    },
    'sound-engine': {
      ...base['sound-engine'],
      isOpen: false,
      x: 820,
      y: 110,
      width: 480,
      height: 455,
    },
    'case-viewer': {
      ...base['case-viewer'],
      isOpen: false,
      x: 340,
      y: 86,
      width: 720,
      height: 560,
    },
    contacts: {
      ...base.contacts,
      isOpen: false,
      x: 370,
      y: 86,
      width: 620,
      height: 565,
    },
    nda: {
      ...base.nda,
      isOpen: false,
      x: 260,
      y: 96,
      width: 640,
      height: 490,
    },
    admin: {
      ...base.admin,
      isOpen: false,
      x: 280,
      y: 78,
      width: 700,
      height: 600,
    },
  };
}

export function buildBriefText(
  lang: Lang,
  selectedModuleIds: string[],
  comment: string,
  referenceCaseTitle?: string
): string {
  const moduleLabels = SITE_CONFIG.briefModules
    .filter((mod) => selectedModuleIds.includes(mod.id))
    .map((mod) => mod.label[lang]);

  const lines: string[] = [];
  if (lang === 'ru') {
    lines.push('Привет! Хочу обсудить проект (AI-Терминатор 2027).');
    if (moduleLabels.length > 0) {
      lines.push(`Модули: ${moduleLabels.join(', ')}`);
    }
    if (referenceCaseTitle) {
      lines.push(`Ориентир / кейс: ${referenceCaseTitle}`);
    }
    if (comment.trim()) {
      lines.push(`Детали: ${comment.trim()}`);
    }
  } else {
    lines.push('Hi! I would like to discuss a project (AI-Terminator 2027).');
    if (moduleLabels.length > 0) {
      lines.push(`Modules: ${moduleLabels.join(', ')}`);
    }
    if (referenceCaseTitle) {
      lines.push(`Reference case: ${referenceCaseTitle}`);
    }
    if (comment.trim()) {
      lines.push(`Details: ${comment.trim()}`);
    }
  }
  return lines.join('\n');
}

export function buildTelegramUrl(handle: string, briefText: string): string {
  const cleanHandle = handle.trim().replace(/^@/, '') || 'denis_omni';
  const encoded = encodeURIComponent(briefText);
  return `https://t.me/${cleanHandle}?text=${encoded}`;
}

export interface CommandPaletteItem {
  id: string;
  kind: 'window' | 'case' | 'system';
  title: string;
  subtitle: string;
  windowId?: WindowId;
  caseId?: string;
  action?: 'toggle-lang' | 'downgrade-xp' | 'upgrade-aios';
}

export function getCommandPaletteItems(
  lang: Lang,
  cases: PortfolioCase[],
  osMode: OSMode
): CommandPaletteItem[] {
  const windowItems: CommandPaletteItem[] = [
    {
      id: 'win-about',
      kind: 'window',
      title: lang === 'ru' ? 'MANIFESTO — Обо мне' : 'MANIFESTO — About Me',
      subtitle: lang === 'ru' ? 'Позиционирование и статистика' : 'Manifesto and studio stats',
      windowId: 'about',
    },
    {
      id: 'win-portfolio',
      kind: 'window',
      title: lang === 'ru' ? 'MODULES — Портфолио (8 кейсов)' : 'MODULES — Portfolio (8 cases)',
      subtitle: lang === 'ru' ? 'AI-видео, CGI, Web-MVP, агенты' : 'AI video, CGI, Web-MVP, agents',
      windowId: 'portfolio',
    },
    {
      id: 'win-arsenal',
      kind: 'window',
      title: lang === 'ru' ? 'ARSENAL — AI-стек и навыки' : 'ARSENAL — AI Stack & Skills',
      subtitle: 'Video Engine · Web & MVP · AI Agents · Audio',
      windowId: 'arsenal',
    },
    {
      id: 'win-mission-log',
      kind: 'window',
      title: lang === 'ru' ? 'MISSION LOG — Таймлайн опыта' : 'MISSION LOG — Experience Timeline',
      subtitle: '2024 — 2027',
      windowId: 'mission-log',
    },
    {
      id: 'win-nda',
      kind: 'window',
      title: lang === 'ru' ? 'NDA VAULT — Закрытые кейсы' : 'NDA VAULT — Classified Archive',
      subtitle: lang === 'ru' ? 'Запрос доступа в Telegram' : 'Private access on request',
      windowId: 'nda',
    },
    {
      id: 'win-sound',
      kind: 'window',
      title: lang === 'ru' ? 'SOUND ENGINE — Аудиоплеер' : 'SOUND ENGINE — Audio Visualizer',
      subtitle: lang === 'ru' ? 'Демо-треки и загрузка MP3' : 'Demo tracks & MP3 upload',
      windowId: 'sound-engine',
    },
    {
      id: 'win-contacts',
      kind: 'window',
      title: lang === 'ru' ? 'DEPLOY — Конфигуратор брифа' : 'DEPLOY — Project Brief Configurator',
      subtitle: lang === 'ru' ? 'Отправить заявку в Telegram' : 'Send brief via Telegram',
      windowId: 'contacts',
    },
    {
      id: 'win-admin',
      kind: 'window',
      title: lang === 'ru' ? 'ADMIN — Медиа-менеджер (Папки / Видео / Аудио)' : 'ADMIN — Media Manager (Folders / Video / Audio)',
      subtitle: lang === 'ru' ? 'Управление ссылками портфолио' : 'Manage portfolio folders & links',
      windowId: 'admin',
    },
  ];

  const caseItems: CommandPaletteItem[] = cases.map((c) => ({
    id: `case-${c.id}`,
    kind: 'case',
    title: `${c.filename} — ${c.title[lang]}`,
    subtitle: `${c.category[lang]} · ${c.stack.slice(0, 3).join(', ')}`,
    caseId: c.id,
  }));

  const systemItems: CommandPaletteItem[] = [
    {
      id: 'sys-lang',
      kind: 'system',
      title: lang === 'ru' ? 'Переключить язык на English (EN)' : 'Switch Language to Russian (RU)',
      subtitle: 'RU / EN',
      action: 'toggle-lang',
    },
    osMode === 'aios'
      ? {
          id: 'sys-downgrade',
          kind: 'system',
          title: lang === 'ru' ? 'Откатиться в Windows XP (2001)' : 'Downgrade to Windows XP (2001)',
          subtitle: 'Luna Blue + Winamp 2.9',
          action: 'downgrade-xp',
        }
      : {
          id: 'sys-upgrade',
          kind: 'system',
          title: lang === 'ru' ? 'Обновиться до AI OS v2027' : 'Upgrade to AI OS v2027',
          subtitle: 'AI-Terminator Core',
          action: 'upgrade-aios',
        },
  ];

  return [...windowItems, ...caseItems, ...systemItems];
}

export function searchCommands(
  query: string,
  lang: Lang,
  cases: PortfolioCase[],
  osMode: OSMode
): CommandPaletteItem[] {
  const all = getCommandPaletteItems(lang, cases, osMode);
  const q = query.trim().toLowerCase();
  if (!q) return all;
  return all.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.kind.toLowerCase().includes(q)
  );
}

/**
 * Pure PCM 16-bit WAV synthesizer (no DOM/WebAudio dependency so it works in Node tests
 * and produces valid playable WAV bytes for Webamp and HTML5 Audio with zero 404s).
 */
export interface SynthTrackSpec {
  bpm: number;
  durationSec: number;
  rootHz: number;
  chordSemitones: number[];
  arpSemitones: number[];
  bassWave: 'saw' | 'triangle' | 'sine';
}

export function generateWavBytes(spec: SynthTrackSpec, sampleRate = 22050): Uint8Array {
  const numChannels = 1;
  const bitsPerSample = 16;
  const numSamples = Math.floor(sampleRate * spec.durationSec);
  const dataSize = numSamples * numChannels * (bitsPerSample / 8);
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF header
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true);
  view.setUint16(32, numChannels * (bitsPerSample / 8), true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const beatDur = 60 / spec.bpm;
  const sixteenthDur = beatDur / 4;
  const barDur = beatDur * 4;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const barIdx = Math.floor(t / barDur);
    const beatPos = (t % beatDur) / beatDur;
    const stepIdx = Math.floor(t / sixteenthDur);
    const stepPos = (t % sixteenthDur) / sixteenthDur;

    // Chord transposition per bar
    const chordShift = spec.chordSemitones[barIdx % spec.chordSemitones.length];
    const bassFreq = spec.rootHz * Math.pow(2, chordShift / 12);

    // Bass synth
    let bass = 0;
    const bassPhase = (t * bassFreq) % 1;
    if (spec.bassWave === 'saw') {
      bass = 2 * bassPhase - 1;
    } else if (spec.bassWave === 'triangle') {
      bass = 4 * Math.abs(bassPhase - 0.5) - 1;
    } else {
      bass = Math.sin(2 * Math.PI * bassFreq * t);
    }
    const bassEnv = Math.exp(-beatPos * 2.2) * 0.24;

    // Warm pad harmonic
    const padFreq = bassFreq * 2;
    const fifthFreq = bassFreq * 3;
    const pad =
      (Math.sin(2 * Math.PI * padFreq * t) * 0.12 +
        Math.sin(2 * Math.PI * fifthFreq * t) * 0.08) *
      (0.75 + 0.25 * Math.sin(2 * Math.PI * 0.5 * t));

    // Plucky synth arpeggio
    const arpSemi = spec.arpSemitones[stepIdx % spec.arpSemitones.length] + chordShift;
    const arpFreq = spec.rootHz * 2 * Math.pow(2, arpSemi / 12);
    const arpEnv = Math.exp(-stepPos * 5.2) * 0.22;
    const arp =
      (Math.sin(2 * Math.PI * arpFreq * t) + 0.35 * Math.sin(4 * Math.PI * arpFreq * t)) * arpEnv;

    // Soft punchy kick on every beat
    const kickEnv = Math.exp(-beatPos * 16);
    const kickFreq = 52 + 88 * Math.exp(-beatPos * 26);
    const kick = Math.sin(2 * Math.PI * kickFreq * t) * kickEnv * 0.32;

    // Crisp hi-hat on off-beats
    const hatGate = stepIdx % 2 === 1 ? 1 : 0;
    const hatEnv = Math.exp(-stepPos * 22) * hatGate * 0.06;
    const pseudoNoise = Math.sin(i * 12.9898) * 43758.5453;
    const hat = ((pseudoNoise - Math.floor(pseudoNoise)) * 2 - 1) * hatEnv;

    // Smooth fade-in and fade-out for seamless loop edges
    const fadeIn = Math.min(1, t / 0.08);
    const fadeOut = Math.min(1, (spec.durationSec - t) / 0.12);
    const sample = (bass * bassEnv + pad + arp + kick + hat) * fadeIn * fadeOut;

    const clamped = Math.max(-0.98, Math.min(0.98, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }

  return new Uint8Array(buffer);
}

/**
 * Converts a Kinescope video link (https://kinescope.io/<id> or https://kinescope.io/embed/<id>)
 * into a clean iframe embed URL (https://kinescope.io/embed/<id>).
 */
export function getKinescopeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^https?:\/\/(?:www\.)?kinescope\.io\/(?:embed\/)?([A-Za-z0-9_-]+)(?:[/?#].*)?$/i);
  if (!match) return null;
  return `https://kinescope.io/embed/${match[1]}`;
}

/**
 * Builds the default plain-text manifesto shown inside the editable Windows XP Notepad window.
 */
export function buildDefaultNotepadText(lang: Lang): string {
  if (lang === 'ru') {
    return [
      'ИИ-КРЕАТОР // 2027 — Один человек, целая студия',
      'Статус: Свободен для проектов — Q1/Q2 2027',
      '================================================',
      '',
      'Привет, я Денис. В нейросетях более 3 лет, из них 2+ года плотно занимаюсь AI-видеопродакшном, моушн-дизайном и генерацией визуала.',
      '',
      'Один Full-Stack ИИ-креатор заменяет классическую продакшн-студию, моушн-отдел и команду разработки — без раздутых смет, пяти уровней менеджеров и месяцев согласований. От идеи и сценария до финального рендера, деплоя сайтов, приложений и настройки автоматизаций всё работает как единый слаженный механизм.',
      '',
      'Опыт и масштаб:',
      'Прошёл путь от небольших задач на фрилансе до крупных коммерческих проектов. Работал с ведущими фармацевтическими компаниями («Герофарм», «Активный компонент»), делал ролик для недельного покерного турнира Winline.',
      '',
      'Что делаю:',
      '— Видеопродакшн и моушн-дизайн полного цикла: рекламные и корпоративные ролики, моушн-графика, музыкальные клипы, видеокарточки, контент для билбордов, больших экранов и экранов ТЦ — весь спектр задач.',
      '— Контролируемая генерация: точно управляю генерацией изображений, работаю со светом и понимаю, как добиваться реалистичного видео.',
      '— Музыка и сонграйтинг: большой опыт в написании и создании песен — глубоко понимаю структуру трека, драматургию и ритмику, создаю оригинальную музыку и тексты под ключ.',
      '— Нодовые пайплайны: собираю кастомные рабочие процессы в ComfyUI.',
      '— Разработка и автоматизация: создаю сайты и приложения (вайбкодинг), настраиваю ботов, AI-агентов и автоматизацию процессов.',
      '',
      'Индустрия AI меняется каждую неделю — я непрерывно осваиваю свежие модели, тестирую новые инструменты и сразу внедряю актуальные тренды в коммерческие проекты.',
      '',
      '------------------------------------------------',
      'AI-СТЕК И ИНСТРУМЕНТЫ',
      '',
      '• Видеогенерация и аватары:',
      '  Seedance, Kling, OmniFlash, MAGI-2, HappyWan, HeyGen',
      '',
      '• Генерация изображений:',
      '  Midjourney, Flux, Seedream, Nano Banana, GPT-4o Image',
      '',
      '• Генерация музыки и аудио:',
      '  Suno, Udio, ElevenLabs',
      '',
      '• Кастомные пайплайны (отдельно):',
      '  ComfyUI',
      '',
      '• Монтаж, моушн-дизайн и постпродакшн:',
      '  CapCut',
      '',
      '• LLM, вайбкодинг и разработка:',
      '  Claude, Gemini, Codex, Google AI Studio, Antigravity',
      '',
      '• Автоматизация, боты и агенты:',
      '  Make, n8n, Zapier',
      '',
      '...и другие инструменты под конкретную задачу.',
      '',
      '------------------------------------------------',
      '- Опыт в видео и генерации: 2+ года (в AI — 3+ года)',
      '- Проектов: 70+',
      '- Формат: Удалённо / Весь мир',
      `- Telegram: ${SITE_CONFIG.telegramHandle}`,
    ].join('\n');
  }

  return [
    'AI-CREATOR // 2027 — One person, a full studio',
    'Status: Available for projects — Q1/Q2 2027',
    '================================================',
    '',
    'Hi, I am Denis. Over 3 years in AI, including 2+ years focused deeply on AI video production, motion design, and visual generation.',
    '',
    'A single Full-Stack AI Creator replaces a traditional production studio, motion team, and engineering squad — without bloated budgets, five layers of managers, or months of handoffs. From idea and script to final render, deploying websites and apps, and setting up automations, everything runs as one synchronized engine.',
    '',
    'Experience & Scale:',
    'Progressed from freelance tasks to large commercial projects. Worked with leading pharmaceutical companies (Geropharm, Active Component) and created a promotional video for the Winline week-long poker tournament.',
    '',
    'What I do:',
    '— Full-cycle video production & motion design: commercials, corporate videos, motion graphics, music videos, marketplace video cards, content for billboards, LED walls, and mall screens.',
    '— Controlled generation: precise image generation, lighting control, and realistic AI video direction.',
    '— Music & songwriting: extensive experience writing and producing songs — deep understanding of track structure, dramaturgy, and rhythm; turnkey original music and lyrics.',
    '— Node pipelines: custom workflows in ComfyUI.',
    '— Development & automation: websites and apps (vibe-coding), bots, AI agents, and process automation.',
    '',
    'The AI industry evolves every week — I continuously adopt fresh models, test new tools, and immediately bring cutting-edge trends into commercial projects.',
    '',
    '------------------------------------------------',
    'AI STACK & TOOLS',
    '',
    '• Video generation & avatars:',
    '  Seedance, Kling, OmniFlash, MAGI-2, HappyWan, HeyGen',
    '',
    '• Image generation:',
    '  Midjourney, Flux, Seedream, Nano Banana, GPT-4o Image',
    '',
    '• Music & audio generation:',
    '  Suno, Udio, ElevenLabs',
    '',
    '• Custom pipelines:',
    '  ComfyUI',
    '',
    '• Editing, motion design & post-production:',
    '  CapCut',
    '',
    '• LLM, vibe-coding & development:',
    '  Claude, Gemini, Codex, Google AI Studio, Antigravity',
    '',
    '• Automation, bots & agents:',
    '  Make, n8n, Zapier',
    '',
    '...and other tools tailored to each project.',
    '',
    '------------------------------------------------',
    '- Video & generation experience: 2+ years (3+ years in AI)',
    '- Projects: 70+',
    '- Format: Remote / Worldwide',
    `- Telegram: ${SITE_CONFIG.telegramHandle}`,
  ].join('\n');
}

/**
 * Computes 1-based Notepad line & column indices for a given caret offset.
 */
export function computeLineCol(text: string, selectionStart: number): { line: number; col: number } {
  const clamped = Math.max(0, Math.min(text.length, selectionStart));
  const before = text.slice(0, clamped);
  const lines = before.split('\n');
  return {
    line: lines.length,
    col: (lines[lines.length - 1]?.length ?? 0) + 1,
  };
}


