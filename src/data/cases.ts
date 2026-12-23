import { LocalizedText } from './config';

export type CaseVisualType = 'image' | 'content-factory' | 'audio-studio' | 'nda-vault';

export interface PortfolioCase {
  id: string;
  filename: string;
  fileType: 'video' | 'web' | 'exe' | 'audio' | 'archive';
  briefModuleId: string;
  title: LocalizedText;
  category: LocalizedText;
  description: LocalizedText;
  task: LocalizedText;
  stack: string[];
  duration: LocalizedText;
  previewImage?: string;
  visualType: CaseVisualType;
  gradient: string;
  videoUrl?: string;
}

export const PORTFOLIO_CASES: PortfolioCase[] = [
  {
    id: 'ai-video-clips',
    filename: '01_AI-ВИДЕО_КЛИПЫ.avi',
    fileType: 'video',
    briefModuleId: 'ai-video',
    title: {
      ru: 'Музыкальные AI-клипы с липсинком и режиссурой',
      en: 'AI Music Videos with Lip-Sync & Cinema Directing',
    },
    category: {
      ru: 'AI-Видео / Режиссура',
      en: 'AI Video / Directing',
    },
    description: {
      ru: 'Полноценные музыкальные клипы с единым визуальным стилем, точной синхронизацией губ под вокал, динамическим монтажом и киношной цветокоррекцией.',
      en: 'Full-length music videos featuring consistent character cinematography, frame-accurate vocal lip-sync, rhythmic editing, and film color grading.',
    },
    task: {
      ru: 'Создать клип уровня ТВ и YouTube-премьеры без съёмочной площадки, актёров и аренды камер — с сохранением узнаваемого образа артиста в каждой сцене.',
      en: 'Produce a broadcast-grade music video without studio rentals or film crews while keeping character identity and lighting consistent across every shot.',
    },
    stack: ['Kling / Veo', 'ComfyUI', 'LatentSync', 'DaVinci Resolve', 'After Effects'],
    duration: {
      ru: '7–14 дней',
      en: '7–14 days',
    },
    previewImage: './src/assets/images/case_ai_music_video_1798007217632.jpg',
    visualType: 'image',
    gradient: 'from-amber-950 via-stone-900 to-neutral-950',
    videoUrl: '',
  },
  {
    id: 'cgi-commercials',
    filename: '02_РЕКЛАМА_CGI.mov',
    fileType: 'video',
    briefModuleId: 'cgi-ads',
    title: {
      ru: 'Коммерческая реклама, ролики для ТЦ и билбордов',
      en: 'Commercial CGI Ads, Mall Screens & Billboards',
    },
    category: {
      ru: 'Реклама / CGI',
      en: 'Commercials / CGI',
    },
    description: {
      ru: 'Эффектные рекламные ролики, 3D-презентации продуктов и форматные видео для медиафасадов, торговых центров и performance-кампаний.',
      en: 'High-impact product films, liquid-metal CGI spots, and widescreen/vertical reels engineered for mall LED facades and paid social campaigns.',
    },
    task: {
      ru: 'Выделить продукт в потоке рекламы за первые 1.5 секунды и адаптировать мастер-ролик под 16:9, 9:16 и нестандартные LED-экраны.',
      en: 'Capture viewer attention in the first 1.5 seconds and deliver master spots adapted for 16:9, 9:16, and custom LED billboard ratios.',
    },
    stack: ['Blender CGI', 'Runway / Veo', 'Houdini FX', 'After Effects', 'Sound Design'],
    duration: {
      ru: '5–10 дней',
      en: '5–10 days',
    },
    previewImage: './src/assets/images/case_cgi_commercial_1798007080383.jpg',
    visualType: 'image',
    gradient: 'from-slate-900 via-zinc-900 to-black',
    videoUrl: '',
  },
  {
    id: 'web-mvp',
    filename: '03_САЙТЫ_И_WEB-MVP.html',
    fileType: 'web',
    briefModuleId: 'web-mvp',
    title: {
      ru: 'Интерактивные сайты, лендинги и быстрые Web-MVP',
      en: 'Interactive Websites, Landings & Rapid Web-MVPs',
    },
    category: {
      ru: 'Web-разработка / MVP',
      en: 'Web Dev / MVP',
    },
    description: {
      ru: 'Нестандартные креативные сайты, интерактивные продуктовые витрины и рабочие Web-приложения на React + TypeScript с высокой скоростью загрузки.',
      en: 'Bespoke interactive sites, editorial brand experiences, and functional React + TypeScript Web-MVPs built for speed and conversion.',
    },
    task: {
      ru: 'Собрать запоминающийся цифровой флагман или рабочий прототип стартапа за 1–2 недели с чистой архитектурой и адаптацией под Telegram WebView.',
      en: 'Ship a memorable digital flagship or investor-ready startup MVP in 1–2 weeks with clean architecture and crisp mobile responsiveness.',
    },
    stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Next.js / Vite', 'Framer / WebGL'],
    duration: {
      ru: '5–12 дней',
      en: '5–12 days',
    },
    previewImage: './src/assets/images/case_web_mvp_1798007080829.jpg',
    visualType: 'image',
    gradient: 'from-zinc-900 via-neutral-900 to-stone-950',
    videoUrl: '',
  },
  {
    id: 'ai-agents-bots',
    filename: '04_AI-АГЕНТЫ_И_БОТЫ.exe',
    fileType: 'exe',
    briefModuleId: 'ai-agents',
    title: {
      ru: 'Автономные AI-агенты, пайплайны и автоматизация',
      en: 'Autonomous AI Agents, Pipelines & Automation',
    },
    category: {
      ru: 'AI-Агенты / Автоматизация',
      en: 'AI Agents / Automation',
    },
    description: {
      ru: 'Интеллектуальные боты для Telegram и веба, автоматическая обработка лидов, генерация отчётов, парсинг и связки с CRM без участия человека.',
      en: 'Intelligent Telegram & web agents that qualify leads, orchestrate content workflows, sync CRM pipelines, and automate repetitive operations 24/7.',
    },
    task: {
      ru: 'Снять рутину с команды продаж и продакшна, сократив время ответа клиентам до 10 секунд и автоматизировав передачу данных в таблицы и CRM.',
      en: 'Eliminate manual team bottlenecks by reducing lead response times to under 10 seconds with reliable tool-calling and CRM webhooks.',
    },
    stack: ['n8n', 'TypeScript / Python', 'LLM Agents', 'Telegram API', 'RAG / Webhooks'],
    duration: {
      ru: '4–10 дней',
      en: '4–10 days',
    },
    previewImage: './src/assets/images/case_ai_agents_1798007081192.jpg',
    visualType: 'image',
    gradient: 'from-neutral-950 via-amber-950/40 to-zinc-950',
    videoUrl: '',
  },
  {
    id: 'digital-avatars',
    filename: '05_ЦИФРОВЫЕ_АВАТАРЫ.mp4',
    fileType: 'video',
    briefModuleId: 'avatars',
    title: {
      ru: 'Цифровые двойники брендов и AI-локализация',
      en: 'Digital Brand Avatars & AI Localization',
    },
    category: {
      ru: 'Аватары / Локализация',
      en: 'Avatars / Localization',
    },
    description: {
      ru: 'Реалистичные цифровые амбассадоры и клоны основателей для регулярного видеомаркетинга, курсов и мультиязычного дубляжа с сохранением голоса.',
      en: 'Photorealistic brand spokespeople and founder digital twins for ongoing video content, onboarding courses, and multi-language voice-preserved dubbing.',
    },
    task: {
      ru: 'Масштабировать присутствие спикера в видеоконтенте и выйти на зарубежные рынки без повторных студийных съёмок.',
      en: 'Scale executive video presence and localize campaigns into global markets without booking repeat studio shoots.',
    },
    stack: ['HeyGen / Custom LoRA', 'ElevenLabs Voice Clone', 'SyncLabs', 'DaVinci Resolve'],
    duration: {
      ru: '3–7 дней',
      en: '3–7 days',
    },
    previewImage: './src/assets/images/case_digital_avatars_1798007082719.jpg',
    visualType: 'image',
    gradient: 'from-stone-900 via-zinc-900 to-neutral-950',
    videoUrl: '',
  },
  {
    id: 'content-factories',
    filename: '06_КОНТЕНТ_ЗАВОДЫ.mp4',
    fileType: 'video',
    briefModuleId: 'content-factory',
    title: {
      ru: 'Конвейерное производство Reels / Shorts под ключ',
      en: 'Turnkey Reels & Shorts Content Factories',
    },
    category: {
      ru: 'Контент-завод / Трафик',
      en: 'Content Factory / Growth',
    },
    description: {
      ru: 'Системный выпуск 30–90 вертикальных роликов в месяц: сценарии, генерация сцен, динамические субтитры, озвучка и автопубликация.',
      en: 'Systematic production of 30–90 vertical videos per month: hook scripting, AI scene generation, kinetic captions, voiceover, and scheduled publishing.',
    },
    task: {
      ru: 'Построить воспроизводимый медиаконвейер, который стабильно приносит органический охват при стоимости ролика в 5× ниже ручного продакшна.',
      en: 'Build a repeatable short-form media assembly line generating consistent organic reach at 5× lower unit cost than manual production.',
    },
    stack: ['n8n Orchestrator', 'ComfyUI Batch', 'ElevenLabs', 'FFmpeg', 'Premiere / CapCut'],
    duration: {
      ru: '7–14 дней (запуск)',
      en: '7–14 days (setup)',
    },
    visualType: 'content-factory',
    gradient: 'from-sky-950 via-slate-900 to-zinc-950',
    videoUrl: '',
  },
  {
    id: 'ai-audio-sound',
    filename: '07_AI_АУДИО_САУНД.wav',
    fileType: 'audio',
    briefModuleId: 'ai-video',
    title: {
      ru: 'Генерация треков, бренд-саунд и озвучка',
      en: 'AI Track Generation, Brand Sound & Voiceover',
    },
    category: {
      ru: 'Аудио / Саунд-дизайн',
      en: 'Audio / Sound Design',
    },
    description: {
      ru: 'Уникальные саундтреки под рекламу и игры, фирменные аудио-логотипы, дикторская озвучка и мастеринг без риска авторских страйков.',
      en: 'Custom commercial soundtracks, sonic brand signatures, studio-grade voiceovers, and mastered mixes with zero copyright strike risks.',
    },
    task: {
      ru: 'Создать узнаваемое звучание бренда и синхронизировать саунд-дизайн с ритмом видеоролика или интерактивного интерфейса.',
      en: 'Craft a signature sonic identity and lock sound design seamlessly to commercial edits or interactive web experiences.',
    },
    stack: ['Suno / Udio Pro', 'ElevenLabs SFX', 'Ableton Live', 'Web Audio API', 'Mastering'],
    duration: {
      ru: '2–5 дней',
      en: '2–5 days',
    },
    visualType: 'audio-studio',
    gradient: 'from-cyan-950 via-slate-950 to-neutral-950',
    videoUrl: '',
  },
  {
    id: 'nda-classified',
    filename: '08_NDA_ЗАСЕКРЕЧЕНО.zip',
    fileType: 'archive',
    briefModuleId: 'ai-agents',
    title: {
      ru: 'Закрытые коммерческие проекты под NDA',
      en: 'Classified Commercial Projects under NDA',
    },
    category: {
      ru: 'NDA / Enterprise',
      en: 'NDA / Enterprise',
    },
    description: {
      ru: 'Спецпроекты для крупных брендов, финтех-команд и закрытых продуктовых запусков. Демонстрация и разбор архитектуры доступны на личном созвоне.',
      en: 'Confidential builds for enterprise brands, fintech teams, and stealth product launches. Private walkthroughs and architecture demos available on request.',
    },
    task: {
      ru: 'Решать нестандартные задачи бизнеса под строгим NDA: от закрытых AI-инструментов внутри компании до флагманских рекламных кампаний.',
      en: 'Execute high-stakes initiatives under strict NDA — from internal enterprise AI suites to flagship commercial campaigns.',
    },
    stack: ['Enterprise AI', 'Private Pipelines', '4K CGI', 'Full-Stack Web', 'Strict NDA'],
    duration: {
      ru: 'Индивидуально',
      en: 'Custom scope',
    },
    visualType: 'nda-vault',
    gradient: 'from-red-950/80 via-zinc-950 to-black',
    videoUrl: '',
  },
];
