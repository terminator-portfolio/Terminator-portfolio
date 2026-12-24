export type Lang = 'ru' | 'en';
export type OSMode = 'xp' | 'upgrading' | 'aios';

export interface LocalizedText {
  ru: string;
  en: string;
}

export interface StatItem {
  label: LocalizedText;
  value: LocalizedText;
}

export interface ArsenalCategory {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  level: number;
  tools: string[];
}

export interface MissionLogEntry {
  year: string;
  title: LocalizedText;
  role: LocalizedText;
  summary: LocalizedText;
  metrics: LocalizedText;
}

export interface NdaProject {
  id: string;
  codename: string;
  sector: LocalizedText;
  deliverable: LocalizedText;
  year: string;
  clearance: string;
}

export interface BriefModuleOption {
  id: string;
  label: LocalizedText;
  eta: LocalizedText;
}

export const SITE_CONFIG = {
  brandName: {
    ru: 'AI-Терминатор 2027',
    en: 'AI-Terminator 2027',
  },
  shortName: {
    ru: 'ИИ-КРЕАТОР // 2027',
    en: 'AI-CREATOR // 2027',
  },
  tagline: {
    ru: 'Один человек, целая студия',
    en: 'One person, a full studio',
  },
  telegramHandle: '@denis_omni',
  status: {
    ru: 'Свободен для проектов — Q1/Q2 2027',
    en: 'Available for projects — Q1/Q2 2027',
  },
  wallpapers: {
    primary: './assets/aistudio/windows-xp-bliss-4k-lu-1280x1024_25661026.jpg',
    fallback: './src/assets/images/xp_bliss_fallback_1798007081931.jpg',
  },
  stats: [
    {
      label: { ru: 'Опыт в видео и генерации', en: 'Video & AI Generation' },
      value: { ru: '2+ года (в AI — 3+ года)', en: '2+ yrs (3+ yrs in AI)' },
    },
    {
      label: { ru: 'Проектов', en: 'Projects' },
      value: { ru: '70+', en: '70+' },
    },
    {
      label: { ru: 'AI-Стек', en: 'AI Stack' },
      value: { ru: 'Seedance, Kling, ComfyUI…', en: 'Seedance, Kling, ComfyUI…' },
    },
    {
      label: { ru: 'Формат', en: 'Format' },
      value: { ru: 'Удалённо / Весь мир', en: 'Remote / Worldwide' },
    },
  ] as StatItem[],
  manifestoParagraphs: {
    ru: [
      'Привет, я Денис. В нейросетях более 3 лет, из них 2+ года плотно занимаюсь AI-видеопродакшном, моушн-дизайном и генерацией визуала.',
      'Один Full-Stack ИИ-креатор заменяет классическую продакшн-студию, моушн-отдел и команду разработки — без раздутых смет, пяти уровней менеджеров и месяцев согласований. От идеи и сценария до финального рендера, деплоя сайтов, приложений и настройки автоматизаций всё работает как единый слаженный механизм.',
      'Прошёл путь от небольших задач на фрилансе до крупных коммерческих проектов. Работал с ведущими фармацевтическими компаниями («Герофарм», «Активный компонент»), делал ролик для недельного покерного турнира Winline.',
      'Индустрия AI меняется каждую неделю — я непрерывно осваиваю свежие модели, тестирую новые инструменты и сразу внедряю актуальные тренды в коммерческие проекты.',
    ],
    en: [
      'Hi, I am Denis. Over 3 years in AI, including 2+ years focused deeply on AI video production, motion design, and visual generation.',
      'A single Full-Stack AI Creator replaces a traditional production studio, motion team, and engineering squad — without bloated budgets, five layers of managers, or months of handoffs. From idea and script to final render, deploying websites and apps, and setting up automations, everything runs as one synchronized engine.',
      'Progressed from freelance tasks to major commercial campaigns, working with leading pharma brands (Geropharm, Active Component) and producing video for the Winline week-long poker tournament.',
      'The AI industry evolves every week — I continuously adopt fresh models, test new tools, and immediately bring cutting-edge trends into commercial projects.',
    ],
  },
  briefModules: [
    {
      id: 'ai-video',
      label: { ru: 'AI-Видео и клипы', en: 'AI Video & Music Videos' },
      eta: { ru: '5–14 дней', en: '5–14 days' },
    },
    {
      id: 'cgi-ads',
      label: { ru: 'Реклама / CGI', en: 'Commercials / CGI' },
      eta: { ru: '4–10 дней', en: '4–10 days' },
    },
    {
      id: 'web-mvp',
      label: { ru: 'Сайты и Web-MVP', en: 'Websites & Web-MVP' },
      eta: { ru: '5–12 дней', en: '5–12 days' },
    },
    {
      id: 'ai-agents',
      label: { ru: 'AI-Агенты и автоматизация', en: 'AI Agents & Automation' },
      eta: { ru: '3–10 дней', en: '3–10 days' },
    },
    {
      id: 'avatars',
      label: { ru: 'Цифровые аватары', en: 'Digital Avatars' },
      eta: { ru: '3–7 дней', en: '3–7 days' },
    },
    {
      id: 'content-factory',
      label: { ru: 'Контент-завод', en: 'Content Factory' },
      eta: { ru: '7–14 дней', en: '7–14 days' },
    },
  ] as BriefModuleOption[],
  arsenal: [
    {
      id: 'video-engine',
      title: { ru: 'Видеогенерация и аватары', en: 'Video Generation & Avatars' },
      subtitle: {
        ru: 'Коммерческий AI-видеопродакшн полного цикла, свет, реализм и нодовые пайплайны',
        en: 'Full-cycle commercial AI video production, lighting, realism, and node pipelines',
      },
      level: 96,
      tools: ['Seedance', 'Kling', 'OmniFlash', 'MAGI-2', 'HappyWan', 'HeyGen', 'ComfyUI', 'CapCut'],
    },
    {
      id: 'image-gen',
      title: { ru: 'Генерация изображений', en: 'Image Generation' },
      subtitle: {
        ru: 'Контролируемый визуал, работа со светом и консистентность кадров',
        en: 'Controlled visual generation, lighting design, and frame consistency',
      },
      level: 95,
      tools: ['Midjourney', 'Flux', 'Seedream', 'Nano Banana', 'GPT-4o Image', 'ComfyUI'],
    },
    {
      id: 'music-audio',
      title: { ru: 'Генерация музыки и аудио', en: 'Music & Audio Generation' },
      subtitle: {
        ru: 'Оригинальная музыка, сонграйтинг, драматургия трека и озвучка под ключ',
        en: 'Original music, songwriting, track dramaturgy, and turnkey audio production',
      },
      level: 94,
      tools: ['Suno', 'Udio', 'ElevenLabs'],
    },
    {
      id: 'web-mvp',
      title: { ru: 'LLM, вайбкодинг и разработка', en: 'LLM, Vibe-Coding & Dev' },
      subtitle: {
        ru: 'Сайты, приложения, Web-MVP и быстрый деплой продуктов',
        en: 'Websites, apps, Web-MVPs, and rapid product launches',
      },
      level: 93,
      tools: ['Claude', 'Gemini', 'Codex', 'Google AI Studio', 'Antigravity'],
    },
    {
      id: 'ai-agents',
      title: { ru: 'Автоматизация, боты и агенты', en: 'Automation, Bots & Agents' },
      subtitle: {
        ru: 'Автономные пайплайны, Telegram-боты, AI-агенты и бизнес-автоматизация',
        en: 'Autonomous pipelines, Telegram bots, AI agents, and business workflows',
      },
      level: 91,
      tools: ['Make', 'n8n', 'Zapier', 'AI Agents', 'Telegram Bots'],
    },
  ] as ArsenalCategory[],
  missionLog: [
    {
      year: '2026–2027',
      title: { ru: 'AI-Терминатор Studio (Solo Full-Stack)', en: 'AI-Terminator Studio (Solo Full-Stack)' },
      role: { ru: 'Основатель, AI-режиссёр и Full-Stack инженер', en: 'Founder, AI Director & Full-Stack Engineer' },
      summary: {
        ru: 'Запуск автономных продакшн-пайплайнов под ключ: музыкальные клипы, рекламные кампании для экранов ТЦ, интерактивные Web-MVP и AI-агенты для продаж.',
        en: 'Delivering turnkey production pipelines: music videos, mall LED billboard commercials, interactive Web-MVPs, and autonomous sales AI agents.',
      },
      metrics: { ru: '35+ релизов · цикл в 4× быстрее агентства', en: '35+ launches · 4× faster than agency cycles' },
    },
    {
      year: '2025',
      title: { ru: 'Конвейерные контент-заводы и цифровые двойники', en: 'Content Factories & Digital Brand Twins' },
      role: { ru: 'Lead AI Creative Technologist', en: 'Lead AI Creative Technologist' },
      summary: {
        ru: 'Построил автоматизированные фабрики Reels/Shorts на базе ComfyUI, ElevenLabs и n8n, локализовал бренд-аватаров на 6 языков.',
        en: 'Architected automated Reels/Shorts factories with ComfyUI, ElevenLabs, and n8n; localized brand avatars across 6 languages.',
      },
      metrics: { ru: '12M+ органических просмотров · 6 языков', en: '12M+ organic views · 6 languages' },
    },
    {
      year: '2024',
      title: { ru: 'Коммерческое AI-видео и CGI-реклама', en: 'Commercial AI Video & CGI Advertising' },
      role: { ru: 'AI Video Director & Motion Lead', en: 'AI Video Director & Motion Lead' },
      summary: {
        ru: 'Переход от классического монтажа к гибридному CGI + генеративному видео для e-commerce, финтеха и музыкальных артистов.',
        en: 'Transitioned from traditional editing to hybrid CGI + generative video pipelines for e-commerce, fintech, and music artists.',
      },
      metrics: { ru: '25+ рекламных роликов и клипов', en: '25+ commercial spots & music videos' },
    },
  ] as MissionLogEntry[],
  ndaProjects: [
    {
      id: 'nda-01',
      codename: 'PROJECT_OBSIDIAN_LED',
      sector: { ru: 'Ритейл и наружные 3D-билборды', en: 'Retail & Anamorphic 3D Billboards' },
      deliverable: {
        ru: 'Серия из 6 рекламных 4K CGI-роликов для сети премиальных ТЦ',
        en: 'Series of 6 commercial 4K CGI spots for flagship mall screens',
      },
      year: '2026',
      clearance: 'NDA-L3',
    },
    {
      id: 'nda-02',
      codename: 'NEURAL_SALES_CORE',
      sector: { ru: 'Финтех и B2B-автоматизация', en: 'Fintech & B2B Automation' },
      deliverable: {
        ru: 'Мультиагентная система квалификации лидов + CRM-интеграция и веб-кабинет',
        en: 'Multi-agent lead qualification suite + CRM sync and web dashboard',
      },
      year: '2026',
      clearance: 'NDA-L4',
    },
    {
      id: 'nda-03',
      codename: 'SYNTH_PERSONA_EU',
      sector: { ru: 'Международный EdTech-бренд', en: 'International EdTech Brand' },
      deliverable: {
        ru: 'Цифровой двойник спикера с липсинком и дубляжом 120 уроков на 5 языков',
        en: 'Digital twin presenter with lip-sync dubbing 120 lessons into 5 languages',
      },
      year: '2025',
      clearance: 'NDA-L3',
    },
    {
      id: 'nda-04',
      codename: 'APEX_LAUNCH_MVP',
      sector: { ru: 'AI-стартап (Seed Round)', en: 'AI Startup (Seed Round)' },
      deliverable: {
        ru: 'Интерактивный продуктовый сайт + рабочий Web-MVP за 9 дней до питча инвесторам',
        en: 'Interactive product site + working Web-MVP delivered 9 days before investor pitch',
      },
      year: '2026',
      clearance: 'NDA-L4',
    },
  ] as NdaProject[],
};

export const UI_TEXT = {
  ru: {
    bootTitle: 'Windows XP',
    bootSubtitle: 'AI-Terminator Edition · Build 2001→2027',
    bootSkip: 'Нажмите в любом месте, чтобы пропустить загрузку',
    start: 'Пуск',
    myComputer: 'Мой компьютер',
    aboutFile: 'обо_мне.txt',
    portfolioFolder: 'Портфолио_2027',
    winampApp: 'Winamp',
    paintApp: 'Paint',
    ndaFile: 'Секретный_архив.zip',
    contactsFile: 'Контакты.lnk',
    upgradeExe: 'ОБНОВЛЕНИЕ_2027.exe',
    recycleBin: 'Корзина',
    resumeFile: 'RESUME_2001.txt',
    systemInfo: 'Сведения о системе',
    updateBalloonTitle: 'Обнаружено обновление!',
    updateBalloonBody: 'Доступно обновление до AI OS 2027. Нажмите для перехода.',
    upgradeStartMenu: 'Обновить до AI OS 2027',
    ctxWallpaper: 'Сменить обои (загрузить файл)',
    ctxResetWallpaper: 'Сбросить обои по умолчанию',
    ctxUpgrade: 'Запустить ОБНОВЛЕНИЕ_2027.exe',
    ctxArrange: 'Упорядочить окна каскадом',
    orderSimilar: 'Заказать похожее',
    taskLabel: 'Задача',
    stackLabel: 'AI-Стек и инструменты',
    durationLabel: 'Срок реализации',
    categoryLabel: 'Категория',
    requestNdaAccess: 'Запросить доступ в Telegram',
    ndaNotice: 'Проекты защищены соглашением о неразглашении. Превью и кейсы предоставляются лично по запросу.',
    missionTitle: 'Запуск миссии / Контакты',
    selectModules: 'Выберите нужные модули:',
    commentLabel: 'Опишите задачу, сроки или референсы:',
    commentPlaceholder: 'Например: нужен 45-секундный AI-клип или интерактивный сайт под запуск продукта...',
    openTelegram: 'СВЯЗАТЬСЯ В TELEGRAM',
    copyBrief: 'Скопировать бриф',
    copiedBrief: 'Бриф скопирован!',
    selectAtLeastOne: 'Выберите хотя бы один модуль или напишите комментарий, чтобы сформировать бриф.',
    briefPreview: 'Предпросмотр сообщения для Telegram',
    upgradeWizardTitle: 'Мастер обновления до AI OS v2027 (AI-Терминатор)',
    upgradeWizardSubtitle: 'Подготовка к переходу на архитектуру следующего поколения',
    upgradeButton: '[ ЗАГРУЗИТЬ ОБНОВЛЕНИЕ // UPGRADE TO AI OS 2027 ]',
    upgradeInstalling: 'Идёт развёртывание ядра AI OS v2027...',
    upgradeModulesTitle: 'Устанавливаемые модули:',
    downgradeToXp: 'Downgrade to XP',
    searchPlaceholder: 'Поиск окон, кейсов или команд...',
    searchNoResults: 'Ничего не найдено. Попробуйте другой запрос.',
    quickSearch: 'Поиск',
    allSystemsOnline: 'ALL SYSTEMS ONLINE',
    dockManifesto: 'MANIFESTO',
    dockModules: 'MODULES',
    dockArsenal: 'ARSENAL',
    dockMissionLog: 'MISSION LOG',
    dockNda: 'NDA VAULT',
    dockSound: 'SOUND ENGINE',
    dockDeploy: 'DEPLOY',
    winampAddTrack: 'Добавить MP3/WAV',
    winampHint: 'Перетащите свои MP3-файлы прямо в Winamp или нажмите кнопку добавления трека.',
    soundUpload: 'Загрузить свой трек',
    close: 'Закрыть',
    minimize: 'Свернуть',
    backToDesktop: 'Назад на рабочий стол',
    allCategories: 'Все кейсы',
  },
  en: {
    bootTitle: 'Windows XP',
    bootSubtitle: 'AI-Terminator Edition · Build 2001→2027',
    bootSkip: 'Click anywhere to skip boot sequence',
    start: 'Start',
    myComputer: 'My Computer',
    aboutFile: 'about_me.txt',
    portfolioFolder: 'Portfolio_2027',
    winampApp: 'Winamp',
    paintApp: 'Paint',
    ndaFile: 'Classified_Archive.zip',
    contactsFile: 'Contacts.lnk',
    upgradeExe: 'UPGRADE_2027.exe',
    recycleBin: 'Recycle Bin',
    resumeFile: 'RESUME_2001.txt',
    systemInfo: 'System Information',
    updateBalloonTitle: 'Update Available!',
    updateBalloonBody: 'Upgrade to AI OS 2027 is ready. Click to launch.',
    upgradeStartMenu: 'Upgrade to AI OS 2027',
    ctxWallpaper: 'Change wallpaper (upload file)',
    ctxResetWallpaper: 'Reset default wallpaper',
    ctxUpgrade: 'Run UPGRADE_2027.exe',
    ctxArrange: 'Arrange windows neatly',
    orderSimilar: 'Order Similar Project',
    taskLabel: 'Objective',
    stackLabel: 'AI Stack & Tools',
    durationLabel: 'Turnaround',
    categoryLabel: 'Category',
    requestNdaAccess: 'Request Access on Telegram',
    ndaNotice: 'Commercial projects are protected by NDA. Full previews and breakdowns are shared privately on request.',
    missionTitle: 'Mission Launch / Contacts',
    selectModules: 'Select required modules:',
    commentLabel: 'Describe your goal, timeline, or references:',
    commentPlaceholder: 'Example: looking for a 45s AI music video or an interactive launch site...',
    openTelegram: 'CONTACT VIA TELEGRAM',
    copyBrief: 'Copy Brief',
    copiedBrief: 'Brief Copied!',
    selectAtLeastOne: 'Select at least one module or enter a note to assemble your brief.',
    briefPreview: 'Telegram message preview',
    upgradeWizardTitle: 'Upgrade Wizard — AI OS v2027 (AI-Terminator)',
    upgradeWizardSubtitle: 'Preparing migration to next-generation creator architecture',
    upgradeButton: '[ INSTALL UPDATE // UPGRADE TO AI OS 2027 ]',
    upgradeInstalling: 'Deploying AI OS v2027 core modules...',
    upgradeModulesTitle: 'Packages to be installed:',
    downgradeToXp: 'Downgrade to XP',
    searchPlaceholder: 'Search windows, cases, or commands...',
    searchNoResults: 'No matching items found.',
    quickSearch: 'Search',
    allSystemsOnline: 'ALL SYSTEMS ONLINE',
    dockManifesto: 'MANIFESTO',
    dockModules: 'MODULES',
    dockArsenal: 'ARSENAL',
    dockMissionLog: 'MISSION LOG',
    dockNda: 'NDA VAULT',
    dockSound: 'SOUND ENGINE',
    dockDeploy: 'DEPLOY',
    winampAddTrack: 'Add MP3/WAV',
    winampHint: 'Drag & drop your own MP3 files straight into Winamp or click Add Track.',
    soundUpload: 'Load Audio File',
    close: 'Close',
    minimize: 'Minimize',
    backToDesktop: 'Back to Desktop',
    allCategories: 'All Cases',
  },
} as const;
