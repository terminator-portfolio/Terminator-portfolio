import { LocalizedText } from './config';

export type CaseVisualType = 'image' | 'content-factory' | 'audio-studio' | 'nda-vault';
export type VideoAspectRatio = '16:9' | '9:16' | '3:4';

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
  aspectRatio?: VideoAspectRatio;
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

export interface VideoFolder {
  id: string;
  folderName: { ru: string; en: string };
  subtitle: { ru: string; en: string };
  items: PortfolioCase[];
}

export const VIDEO_FOLDERS: VideoFolder[] = [
  {
    id: 'corporate-video',
    folderName: {
      ru: 'Корпоративный ролик',
      en: 'Corporate Video',
    },
    subtitle: {
      ru: 'Имиджевые фильмы, HR-ролики и презентации компаний',
      en: 'Brand films, HR reels & company presentations',
    },
    items: [
      {
        id: 'video-corp-birthday',
        filename: 'Корпоративный_ролик_ДР.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Корпоративный ролик на день рождения компании',
          en: 'Company Anniversary Corporate Film',
        },
        category: {
          ru: 'Корпоративный ролик',
          en: 'Corporate Video',
        },
        description: {
          ru: 'Праздничный корпоративный ролик к дню рождения компании с AI-режиссурой, динамичным монтажом и брендовой графикой.',
          en: 'Anniversary corporate film crafted with AI directing, dynamic editing, and bespoke brand motion graphics.',
        },
        task: {
          ru: 'Создать яркий имиджевый ролик к юбилею компании, который объединяет команду и транслирует масштаб бренда.',
          en: 'Create an energetic anniversary showcase that unites the team and highlights company milestones.',
        },
        stack: ['Veo / Kling', 'Runway Gen', 'DaVinci Resolve', 'After Effects', 'Sound Design'],
        duration: {
          ru: '5–10 дней',
          en: '5–10 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/1c9f13d8-2d04-498e-b0c1-bcf3c5d43c44/poster_lg/01a2a391-9b10-72ac-a99c-27554ec1f5bc.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/797sHkoST9pwwTsmuFBtiq',
      },
      {
        id: 'video-corp-hr',
        filename: 'Корпоративный_HR_ролик.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Корпоративный HR-ролик',
          en: 'Corporate HR Brand Video',
        },
        category: {
          ru: 'Корпоративный ролик',
          en: 'Corporate Video',
        },
        description: {
          ru: 'Имиджевый HR-ролик для привлечения сильных специалистов, презентации корпоративной культуры и онбординга.',
          en: 'Employer branding HR film designed to attract top talent, showcase team culture, and elevate onboarding.',
        },
        task: {
          ru: 'Передать атмосферу и ценности компании за короткий хронометраж без долгой выездной съёмки.',
          en: 'Communicate company culture and values cleanly without multi-week studio shoots.',
        },
        stack: ['Veo / Kling', 'ComfyUI', 'DaVinci Resolve', 'After Effects', 'AI Voiceover'],
        duration: {
          ru: '5–9 дней',
          en: '5–9 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/3b467efb-9f3a-45f3-8732-433c70704414/poster_lg/01a2a391-674b-7dc5-905f-48de53b3063d.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/tuKe5w41ERzs6eY41bBT94',
      },
    ],
  },
  {
    id: 'mall-billboard',
    folderName: {
      ru: 'Ролик для ТЦ',
      en: 'Mall Screen Video',
    },
    subtitle: {
      ru: 'Ролики для экранов торговых центров, DOOH и медиафасадов',
      en: 'Shopping mall LED screens, DOOH displays & billboards',
    },
    items: [
      {
        id: 'video-mall-rutsenka',
        filename: 'Руценка_Экран_ТЦ.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Руценка — Уценённая бытовая техника',
          en: 'Rutsenka — Discount Home Appliances (Mall LED)',
        },
        category: {
          ru: 'Ролик для ТЦ',
          en: 'Mall Screen Video',
        },
        description: {
          ru: 'Контрастный видеоролик для цифровых экранов торгового центра — крупная типографика, читаемость без звука и мгновенный оффер.',
          en: 'High-contrast shopping mall LED spot with bold typography, silent readability, and an instant value proposition.',
        },
        task: {
          ru: 'Остановить взгляд посетителей ТЦ за первую секунду без звука и чётко донести выгоду покупки.',
          en: 'Capture mall foot traffic within the first second without sound and communicate the offer clearly.',
        },
        stack: ['Veo / Kling', 'After Effects', '3D Motion', 'LED Display Master'],
        duration: {
          ru: '3–6 дней',
          en: '3–6 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/70b5a884-242a-48e7-841c-61dd9e52f510/poster_lg/01a2a387-5d9a-76ed-b5f9-4ff6f5e7e076.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/mrkCFiQHEzoYCogdJzbYzD',
      },
      {
        id: 'video-mall-yoga-balance',
        filename: 'Йога_Баланс_Экран_ТЦ.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Йога Баланс',
          en: 'Yoga Balance — Mall Screen Spot',
        },
        category: {
          ru: 'Ролик для ТЦ',
          en: 'Mall Screen Video',
        },
        description: {
          ru: 'Эстетичный атмосферный ролик для LED-экранов торгового центра с плавной кинематографичной картинкой и чистой подачей бренда.',
          en: 'Atmospheric mall screen commercial combining calm visual rhythm with crisp brand visibility.',
        },
        task: {
          ru: 'Выделиться среди агрессивной наружной рекламы за счёт спокойной эстетики и мгновенной узнаваемости студии.',
          en: 'Stand out from noisy mall signage through serene cinematography and clear brand recall.',
        },
        stack: ['Veo / Kling', 'DaVinci Resolve', 'After Effects', 'LED Screen Format'],
        duration: {
          ru: '3–6 дней',
          en: '3–6 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/5c1aef76-b57a-4e71-a9d8-6ec942c74381/poster_lg/01a2a387-46ce-7ac9-8d1f-ee1e8c5a05c6.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/o3h4WvCnh8xEh7mob45u6K',
      },
      {
        id: 'video-mall-yasam',
        filename: 'ЯСАМ_Экран_ТЦ.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'ЯСАМ',
          en: 'YASAM — Mall Screen Spot',
        },
        category: {
          ru: 'Ролик для ТЦ',
          en: 'Mall Screen Video',
        },
        description: {
          ru: 'Яркий динамичный ролик для медиаэкранов ТЦ с сильной визуальной композицией и адаптацией под требования площадки.',
          en: 'Bold shopping mall screen spot engineered for high visibility and exact venue display specifications.',
        },
        task: {
          ru: 'Привлечь внимание прохожих в трафике торгового центра и запомниться с первого показа.',
          en: 'Catch attention in busy mall corridors and leave a memorable brand impression on first glance.',
        },
        stack: ['Veo / Kling', 'After Effects', 'CGI / Motion', 'DOOH Master'],
        duration: {
          ru: '3–6 дней',
          en: '3–6 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/96cd0aac-d6b9-4634-9369-d424318d6a35/poster_lg/01a2a387-8217-7a1e-a658-774d43e44ea0.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/hbLDJxVoWjWkPtQff4TGJ7',
      },
    ],
  },
  {
    id: 'digital-avatars',
    folderName: {
      ru: 'Цифровые аватары',
      en: 'Digital Avatars',
    },
    subtitle: {
      ru: 'Цифровые двойники брендов, спикеров и AI-дубляж',
      en: 'Brand digital twins, virtual hosts & AI localization',
    },
    items: [
      {
        id: 'video-avatar-01',
        filename: 'Цифровой_аватар_01.mp4',
        fileType: 'video',
        briefModuleId: 'avatars',
        title: {
          ru: 'Цифровой аватар — Спикер #01',
          en: 'Digital Avatar — Brand Host #01',
        },
        category: {
          ru: 'Цифровые аватары',
          en: 'Digital Avatars',
        },
        description: {
          ru: 'Реалистичный цифровой спикер с естественной мимикой, синхронизацией губ и студийным светом для видеомаркетинга и презентаций бренда.',
          en: 'Photorealistic digital spokesperson with natural facial expressions, accurate lip-sync, and studio lighting for brand videos.',
        },
        task: {
          ru: 'Создать узнаваемого цифрового амбассадора для регулярного выпуска роликов без затрат на съёмочную площадку.',
          en: 'Build a consistent digital brand ambassador for ongoing video releases without studio shoots.',
        },
        stack: ['HeyGen / Custom LoRA', 'ElevenLabs Voice Clone', 'SyncLabs', 'CapCut'],
        duration: {
          ru: '3–7 дней',
          en: '3–7 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/17c9a6fa-7f01-44df-bc3d-599f545a4b20/poster_lg/01a2ac7b-7a1a-7a3f-9768-ee23eff121d4.jpg',
        visualType: 'image',
        gradient: 'from-stone-900 via-zinc-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/hJ7tRDtSMPrrbbyy2ZkLfz',
      },
      {
        id: 'video-avatar-02',
        filename: 'Цифровой_аватар_02.mp4',
        fileType: 'video',
        briefModuleId: 'avatars',
        title: {
          ru: 'Цифровой аватар — Спикер #02',
          en: 'Digital Avatar — Brand Host #02',
        },
        category: {
          ru: 'Цифровые аватары',
          en: 'Digital Avatars',
        },
        description: {
          ru: 'Цифровой двойник спикера с живой жестикуляцией и чистым студийным голосом для обучающих модулей, анонсов и корпоративных каналов.',
          en: 'Digital twin host with lifelike gestures and studio voice synthesis for training modules, announcements, and corporate media.',
        },
        task: {
          ru: 'Масштабировать выпуск экспертного видеоконтента и обновлять сценарии за часы вместо недель съёмок.',
          en: 'Scale executive video output and iterate scripts in hours instead of booking repeat studio sessions.',
        },
        stack: ['HeyGen / Custom LoRA', 'ElevenLabs Voice Clone', 'SyncLabs', 'CapCut'],
        duration: {
          ru: '3–7 дней',
          en: '3–7 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/518ccc16-daee-4a23-bcde-d50c10b843fc/poster_lg/01a2ac7d-e5f4-7aea-9648-af033478ac1a.jpg',
        visualType: 'image',
        gradient: 'from-stone-900 via-zinc-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/go8Tkg7HYAn1Fqw6UHymMx',
      },
      {
        id: 'video-avatar-host-01',
        filename: 'Ведущая_01.mp4',
        fileType: 'video',
        briefModuleId: 'avatars',
        title: {
          ru: 'AI-ведущая — Выпуск #01',
          en: 'AI Virtual Presenter — Episode #01',
        },
        category: {
          ru: 'Цифровые аватары',
          en: 'Digital Avatars',
        },
        description: {
          ru: 'Виртуальная ведущая в формате новостей и обзоров с точной артикуляцией, интонациями и студийной композицией кадра.',
          en: 'Virtual studio presenter crafted for news briefings and product updates with crisp articulation and broadcast framing.',
        },
        task: {
          ru: 'Запустить регулярную рубрику с постоянной ведущей и быстрым озвучиванием новых текстов под ключ.',
          en: 'Launch a recurring presenter-led series with rapid script-to-video turnaround.',
        },
        stack: ['HeyGen', 'Kling / OmniFlash', 'ElevenLabs', 'CapCut'],
        duration: {
          ru: '3–6 дней',
          en: '3–6 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/bc752ea9-4678-46a2-8367-e5ded58637b5/poster_lg/01a2ac75-6e55-7c77-94f3-68c523177bfa.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/8tfv6sq9yYjGD42pwxMAa7',
      },
      {
        id: 'video-avatar-host-02',
        filename: 'Ведущая_02.mp4',
        fileType: 'video',
        briefModuleId: 'avatars',
        title: {
          ru: 'AI-ведущая — Выпуск #02',
          en: 'AI Virtual Presenter — Episode #02',
        },
        category: {
          ru: 'Цифровые аватары',
          en: 'Digital Avatars',
        },
        description: {
          ru: 'Второй выпуск с AI-ведущей — сохранение единого образа персонажа, естественная подача текста и чистая дикция.',
          en: 'Second episode featuring consistent character identity, natural cadence, and broadcast-ready delivery.',
        },
        task: {
          ru: 'Подтвердить консистентность цифрового образа ведущей в серии роликов с разными сценариями.',
          en: 'Maintain seamless presenter continuity across multi-episode scripts and announcements.',
        },
        stack: ['HeyGen', 'Kling / OmniFlash', 'ElevenLabs', 'CapCut'],
        duration: {
          ru: '3–6 дней',
          en: '3–6 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/f84e0633-e94d-45d9-918d-2e9277b47813/poster_lg/01a2ac75-58f4-7e9c-87be-f91c8d99c1f7.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/0Ej2rXYdmDorhcUGdypEj8',
      },
      {
        id: 'video-avatar-vertical-full',
        filename: 'Аватар_Вертикальный.mp4',
        fileType: 'video',
        briefModuleId: 'avatars',
        title: {
          ru: 'Цифровой аватар — Вертикальный формат 9:16',
          en: 'Digital Avatar — Vertical 9:16 Reel',
        },
        category: {
          ru: 'Цифровые аватары',
          en: 'Digital Avatars',
        },
        description: {
          ru: 'Вертикальный ролик 9:16 с цифровым аватаром для Reels, Shorts и TikTok — плотная динамика речи, естественная мимика и готовность к трафику.',
          en: 'Vertical 9:16 digital avatar video tailored for Reels, Shorts, and TikTok with engaging pacing and lifelike facial motion.',
        },
        task: {
          ru: 'Адаптировать формат цифрового спикера под вертикальные площадки и короткие конверсионные видео.',
          en: 'Adapt a digital spokesperson format specifically for high-retention vertical social feeds.',
        },
        stack: ['HeyGen', 'ElevenLabs Voice Clone', 'ComfyUI', 'CapCut'],
        duration: {
          ru: '2–5 дней',
          en: '2–5 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/5ed01a9b-513b-49e8-8460-8ba9244532c0/poster_lg/01a2ac74-7084-7bd2-8622-e1a2d872488f.jpg',
        visualType: 'image',
        gradient: 'from-stone-900 via-zinc-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/dW1MoFLbjDB1nKWZLiSCxa',
        aspectRatio: '9:16',
      },
    ],
  },
  {
    id: 'music-video',
    folderName: {
      ru: 'Музыкальное видео',
      en: 'Music Video',
    },
    subtitle: {
      ru: 'AI-клипы с режиссурой, липсинком и 4K-монтажом',
      en: 'AI music videos with directing, lip-sync & 4K edit',
    },
    items: [
      {
        id: 'video-music-white-dove',
        filename: 'Крылья_Белый_голубь.mp4',
        fileType: 'video',
        briefModuleId: 'ai-video',
        title: {
          ru: 'Крылья — Белый голубь',
          en: 'Wings — White Dove (AI Music Video)',
        },
        category: {
          ru: 'Музыкальное видео',
          en: 'Music Video',
        },
        description: {
          ru: 'Атмосферный музыкальный AI-клип с цельной художественной режиссурой, эмоциональной драматургией и киношной цветокоррекцией.',
          en: 'Atmospheric AI music video with cohesive visual direction, emotional storytelling, and cinematic color grading.',
        },
        task: {
          ru: 'Создать клип уровня музыкального релиза с единой визуальной вселенной без студийных съёмок.',
          en: 'Produce a release-ready music video with a unified visual world without physical studio production.',
        },
        stack: ['Kling / Veo', 'ComfyUI', 'LatentSync', 'DaVinci Resolve', 'After Effects'],
        duration: {
          ru: '7–14 дней',
          en: '7–14 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/1bebfaaf-caf8-4804-84fe-4664c111e591/poster_lg/01a2a385-ec2d-7836-bf20-12cb04b79b16.jpg',
        visualType: 'image',
        gradient: 'from-amber-950 via-stone-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/eUhUAE9jsCDVt5QwU2bqzZ',
        aspectRatio: '9:16',
      },
      {
        id: 'video-music-reach-out',
        filename: 'Протяни_руку_финал.mp4',
        fileType: 'video',
        briefModuleId: 'ai-video',
        title: {
          ru: 'Протяни руку',
          en: 'Reach Out — AI Music Video',
        },
        category: {
          ru: 'Музыкальное видео',
          en: 'Music Video',
        },
        description: {
          ru: 'Полноценный музыкальный AI-клип с точным попаданием в ритм трека, выразительными планами и кинематографичным грейдингом.',
          en: 'Full AI music video cut tightly to the vocal rhythm with expressive shots and filmic color grading.',
        },
        task: {
          ru: 'Передать настроение и историю песни через сильный визуальный ряд и динамичный монтаж.',
          en: 'Translate the song’s story and mood into compelling visual storytelling and rhythmic editing.',
        },
        stack: ['Kling / Veo', 'ComfyUI', 'LatentSync', 'DaVinci Resolve', 'After Effects'],
        duration: {
          ru: '7–14 дней',
          en: '7–14 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/e3901970-5eb9-4b6e-925f-153ee421e803/poster_lg/01a2a385-feae-7a97-9620-899cf9d7a031.jpg',
        visualType: 'image',
        gradient: 'from-amber-950 via-stone-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/hYSEEJiPP7puafrLHJyGZL',
        aspectRatio: '9:16',
      },
      {
        id: 'video-music-still-right-here',
        filename: 'Im_Still_Right_Here.mp4',
        fileType: 'video',
        briefModuleId: 'ai-video',
        title: {
          ru: "I'm Still Right Here",
          en: "I'm Still Right Here — AI Music Video",
        },
        category: {
          ru: 'Музыкальное видео',
          en: 'Music Video',
        },
        description: {
          ru: 'Вертикальный музыкальный AI-клип с кинематографичной постановкой света, эмоциональной атмосферой и точной синхронизацией монтажа с ритмом трека.',
          en: 'Vertical 9:16 AI music video featuring atmospheric lighting, emotional visual storytelling, and beat-locked rhythmic editing.',
        },
        task: {
          ru: 'Создать цельный атмосферный клип в вертикальном формате с выразительной драматургией и киношным грейдингом.',
          en: 'Craft a cohesive vertical music video with strong emotional narrative and filmic color grading.',
        },
        stack: ['Seedance / Kling', 'ComfyUI', 'Suno / Audio Sync', 'CapCut'],
        duration: {
          ru: '5–12 дней',
          en: '5–12 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/62d2fe6e-72cd-49a3-8763-d5ae6dd4ab6b/poster_lg/01a2b16b-f948-705c-accc-73137a37713c.jpg',
        visualType: 'image',
        gradient: 'from-amber-950 via-stone-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/2ucCjBgKS63rWyQxcaWPno',
        aspectRatio: '9:16',
      },
      {
        id: 'video-music-weapon',
        filename: 'Оружие.mp4',
        fileType: 'video',
        briefModuleId: 'ai-video',
        title: {
          ru: 'Оружие',
          en: 'Weapon — AI Music Video',
        },
        category: {
          ru: 'Музыкальное видео',
          en: 'Music Video',
        },
        description: {
          ru: 'Выразительный вертикальный музыкальный AI-клип с напряжённой драматургией, динамичным монтажом и киношной атмосферой.',
          en: 'Expressive vertical 9:16 AI music video with dramatic storytelling, punchy beat-synced editing, and cinematic lighting.',
        },
        task: {
          ru: 'Визуализировать характер и энергетику трека через сильный художественный образ и ритмичный монтаж.',
          en: 'Capture the track’s intensity through bold visual direction and tightly paced editing.',
        },
        stack: ['Seedance / Kling', 'ComfyUI', 'Suno / Audio Sync', 'CapCut'],
        duration: {
          ru: '5–12 дней',
          en: '5–12 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/513927e7-5944-4226-8eeb-f207bb283df3/poster_lg/01a2b17a-5369-71e2-9089-4d3d15bafaf8.jpg',
        visualType: 'image',
        gradient: 'from-amber-950 via-stone-900 to-neutral-950',
        videoUrl: 'https://kinescope.io/wBypVsQueeYvzqa234SrGE',
        aspectRatio: '9:16',
      },
    ],
  },
  {
    id: 'motion-design',
    folderName: {
      ru: 'Motion Design',
      en: 'Motion Design',
    },
    subtitle: {
      ru: '3D/2D-графика, кинетическая типографика и заставки',
      en: '3D/2D motion graphics, kinetic typography & idents',
    },
    items: [
      {
        id: 'video-motion-heinz-layers',
        filename: 'Heinz_Four_Layers_Deep.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Heinz — Four Layers Deep',
          en: 'Heinz — Four Layers Deep (Motion Design)',
        },
        category: {
          ru: 'Motion Design',
          en: 'Motion Design',
        },
        description: {
          ru: 'Динамичный моушн-ролик с многослойной 3D/2D-графикой, кинетической типографикой, точным ритмом монтажа и акцентным саунд-дизайном.',
          en: 'Dynamic motion design spot featuring layered 3D/2D graphics, kinetic typography, tight rhythmic pacing, and punchy sound design.',
        },
        task: {
          ru: 'Раскрыть продукт и идею бренда через выразительную моушн-графику, слои и запоминающуюся визуальную динамику.',
          en: 'Showcase the product and brand concept through layered motion graphics and high-impact visual rhythm.',
        },
        stack: ['After Effects', '3D Motion', 'AI Visuals', 'CapCut', 'Sound Design'],
        duration: {
          ru: '4–8 дней',
          en: '4–8 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/009d4dd8-afeb-4584-99d2-05c86e6dbf9b/poster_lg/01a2a78f-cc0f-712e-8285-ead329ecef84.jpg',
        visualType: 'image',
        gradient: 'from-sky-950 via-slate-900 to-zinc-950',
        videoUrl: 'https://kinescope.io/f812RsYSQMsRMb6DrpfibU',
        aspectRatio: '9:16',
      },
      {
        id: 'video-motion-reel-02',
        filename: 'Motion_Design_02.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Motion Design — Визуальный ролик',
          en: 'Motion Design — Visual Reel',
        },
        category: {
          ru: 'Motion Design',
          en: 'Motion Design',
        },
        description: {
          ru: 'Современный моушн-дизайн с плавной анимацией, выразительными переходами, графическими акцентами и синхронизацией со звуком.',
          en: 'Modern motion design piece combining smooth animation, crisp transitions, graphic accents, and audio-synced editing.',
        },
        task: {
          ru: 'Упаковать идею в эффектный моушн-ролик, который удерживает внимание с первого кадра.',
          en: 'Deliver a striking motion design reel engineered to hold viewer attention from frame one.',
        },
        stack: ['After Effects', '3D / 2D Motion', 'AI Textures', 'CapCut', 'Sound Design'],
        duration: {
          ru: '4–8 дней',
          en: '4–8 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/60ff1e3e-50d4-4c16-8441-b640a009e029/poster_lg/01a2a78f-b9c0-7e11-b56a-de8f68f4c42e.jpg',
        visualType: 'image',
        gradient: 'from-sky-950 via-slate-900 to-zinc-950',
        videoUrl: 'https://kinescope.io/gNNUPV611GDXvHV5veABH8',
        aspectRatio: '9:16',
      },
    ],
  },
  {
    id: 'commercial-video',
    folderName: {
      ru: 'Рекламный ролик',
      en: 'Commercial Video',
    },
    subtitle: {
      ru: 'Продающие рекламные креативы для брендов и запуска',
      en: 'Performance & brand commercials built for conversion',
    },
    items: [
      {
        id: 'video-ad-aura-beauty',
        filename: 'Aura_Beauty.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Aura Beauty',
          en: 'Aura Beauty — Commercial Spot',
        },
        category: {
          ru: 'Рекламный ролик',
          en: 'Commercial Video',
        },
        description: {
          ru: 'Премиальный бьюти-ролик с эстетичным светом, макро-планами продукта и глянцевой подачей бренда.',
          en: 'Luxury beauty commercial featuring glossy macro product shots, sculptural lighting, and editorial pacing.',
        },
        task: {
          ru: 'Создать визуал уровня люксового бьюти-бренда для рекламных кампаний и соцсетей.',
          en: 'Craft luxury beauty campaign visuals tailored for paid social and digital launches.',
        },
        stack: ['Veo / Kling', 'After Effects', 'DaVinci Resolve', 'Sound Design'],
        duration: {
          ru: '4–8 дней',
          en: '4–8 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/adad5090-4ea0-4189-8b5c-7595bb6eeec0/poster_lg/01a2a392-0510-7dcc-9432-56a701227104.jpg',
        visualType: 'image',
        gradient: 'from-amber-950 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/cEkDifeeor9gLDisp1Awjf',
      },
      {
        id: 'video-ad-hokaup',
        filename: 'HokaUp.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'HokaUp',
          en: 'HokaUp — Commercial Spot',
        },
        category: {
          ru: 'Рекламный ролик',
          en: 'Commercial Video',
        },
        description: {
          ru: 'Динамичный рекламный креатив с энергичным ритмом, сильным хуком и фокусом на запоминаемость продукта.',
          en: 'High-energy commercial creative engineered with a sharp visual hook and strong product recall.',
        },
        task: {
          ru: 'Захватить внимание зрителя в первые 1.5 секунды и выделить продукт в рекламной ленте.',
          en: 'Hook viewers in the first 1.5 seconds and outperform standard social ad creative.',
        },
        stack: ['Veo / Kling', 'CGI / Motion', 'After Effects', 'Sound Design'],
        duration: {
          ru: '4–8 дней',
          en: '4–8 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/b3f230ab-78aa-49e4-ba28-8def81b2953a/poster_lg/01a2a391-c667-79af-bfd3-91d25ad6c509.jpg',
        visualType: 'image',
        gradient: 'from-amber-950 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/cKaif5HifzREbybbBTypVx',
      },
      {
        id: 'video-ad-vpn2k',
        filename: 'VPN2k.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'VPN2k',
          en: 'VPN2k — Digital Product Commercial',
        },
        category: {
          ru: 'Рекламный ролик',
          en: 'Commercial Video',
        },
        description: {
          ru: 'Рекламный ролик цифрового сервиса с понятной визуальной метафорой скорости, приватности и стабильного соединения.',
          en: 'Performance ad spot for a digital service illustrating speed, privacy, and seamless access.',
        },
        task: {
          ru: 'Донести ценность IT-продукта просто, зрелищно и с высоким CTR.',
          en: 'Communicate a digital product benefit clearly with high click-through visual impact.',
        },
        stack: ['Veo / Kling', 'After Effects', 'Motion Graphics', 'Sound Design'],
        duration: {
          ru: '3–7 дней',
          en: '3–7 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/29b36103-560b-42f1-9165-2d2797366ced/poster_lg/01a2a391-99d7-7506-b477-22cec6d34b44.jpg',
        visualType: 'image',
        gradient: 'from-slate-900 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/14LQDoBctG7SWj2TzcKJ4W',
      },
      {
        id: 'video-ad-spot-04',
        filename: 'Рекламный_ролик_04.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Рекламный ролик — Бренд-спот',
          en: 'Commercial Brand Spot #04',
        },
        category: {
          ru: 'Рекламный ролик',
          en: 'Commercial Video',
        },
        description: {
          ru: 'Коммерческий рекламный ролик с киношной постановкой, динамичным монтажом и акцентным саунд-дизайном.',
          en: 'Commercial brand spot combining cinematic framing, rhythmic editing, and crisp sound design.',
        },
        task: {
          ru: 'Создать яркий рекламный ролик с высокой досматриваемостью для цифровых площадок.',
          en: 'Deliver a high-retention commercial film built for digital media placements.',
        },
        stack: ['Veo / Kling', 'DaVinci Resolve', 'After Effects', 'Sound Design'],
        duration: {
          ru: '4–8 дней',
          en: '4–8 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/7b68dfa6-0176-4003-bf1b-8bfab798662b/poster_lg/01a2a391-9ff6-718f-bf24-fc0349b2bb16.jpg',
        visualType: 'image',
        gradient: 'from-amber-950 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/jJb6cP94A1Ghz5oCAt8PZb',
        aspectRatio: '9:16',
      },
      {
        id: 'video-ad-heinz',
        filename: 'Heinz_Worth_It.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Heinz — Worth It',
          en: 'Heinz — Worth It (Commercial)',
        },
        category: {
          ru: 'Рекламный ролик',
          en: 'Commercial Video',
        },
        description: {
          ru: 'Аппетитный коммерческий фуд-спот с сочными крупными планами, кинематографичным светом и мощным рекламным ритмом.',
          en: 'Appetizing commercial food spot featuring rich hero close-ups, cinematic lighting, and punchy pacing.',
        },
        task: {
          ru: 'Показать продукт максимально аппетитно и зрелищно на уровне глобальной ТВ-рекламы.',
          en: 'Showcase the product with mouth-watering global TV commercial craft.',
        },
        stack: ['Veo / Kling', 'Food CGI', 'DaVinci Resolve', 'Sound Design'],
        duration: {
          ru: '4–9 дней',
          en: '4–9 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/a241bba7-f2db-4b39-b1f5-31d1f6feb178/poster_lg/01a2a391-b1f1-723a-9656-978181f2d3f9.jpg',
        visualType: 'image',
        gradient: 'from-red-950 via-zinc-900 to-black',
        videoUrl: 'https://kinescope.io/8icHQj2hWoAENjua2fvM9S',
      },
      {
        id: 'video-ad-nivea',
        filename: 'Nivea.mp4',
        fileType: 'video',
        briefModuleId: 'cgi-ads',
        title: {
          ru: 'Nivea',
          en: 'Nivea — Commercial Spot',
        },
        category: {
          ru: 'Рекламный ролик',
          en: 'Commercial Video',
        },
        description: {
          ru: 'Чистый коммерческий ролик с фирменной эстетикой бренда, мягким светом и выразительной предметной съёмкой.',
          en: 'Clean skincare brand commercial with soft studio lighting and refined product storytelling.',
        },
        task: {
          ru: 'Создать узнаваемый рекламный спот, передающий свежесть, заботу и качество продукта.',
          en: 'Produce an unmistakable commercial spot conveying freshness, care, and premium quality.',
        },
        stack: ['Veo / Kling', 'ComfyUI', 'DaVinci Resolve', 'Sound Design'],
        duration: {
          ru: '4–8 дней',
          en: '4–8 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/0563e557-f061-4d7b-bfa3-b276618c7943/poster_lg/01a2a391-9e85-739e-aa2e-a9d44031acb5.jpg',
        visualType: 'image',
        gradient: 'from-sky-950 via-slate-900 to-black',
        videoUrl: 'https://kinescope.io/oDgpTe87q2bW2FBMLMCePf',
        aspectRatio: '9:16',
      },
    ],
  },
  {
    id: 'marketplace-video',
    folderName: {
      ru: 'Видео для Marketplace',
      en: 'Marketplace Video',
    },
    subtitle: {
      ru: 'Видеообложки и обзоры товаров для WB, Ozon и Amazon',
      en: 'Product video covers & showcases for WB, Ozon & Amazon',
    },
    items: [
      {
        id: 'video-mp-emillisa',
        filename: 'EMILLISA_Зимой_в_юбке.mp4',
        fileType: 'video',
        briefModuleId: 'content-factory',
        title: {
          ru: 'EMILLISA — Зимой в юбке (15 с)',
          en: 'EMILLISA — Winter Skirt Showcase (15s)',
        },
        category: {
          ru: 'Видео для Marketplace',
          en: 'Marketplace Video',
        },
        description: {
          ru: 'Продающая 15-секундная видеообложка для карточки товара на маркетплейсе — демонстрация посадки, образа и фактуры в движении.',
          en: 'High-converting 15-second marketplace video cover highlighting fit, styling, and fabric movement.',
        },
        task: {
          ru: 'Выделить карточку товара в выдаче маркетплейса и повысить CTR и конверсию в корзину.',
          en: 'Make the product card pop in marketplace search results and lift add-to-cart conversion.',
        },
        stack: ['Kling / Veo', 'Fashion AI', 'After Effects', '9:16 / 3:4 Master'],
        duration: {
          ru: '2–4 дня',
          en: '2–4 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/1cf537dd-ae92-4936-8c2a-a6e084ed7516/poster_lg/01a2a393-ec3e-73aa-a6d7-c0c2181bf3e9.jpg',
        visualType: 'image',
        gradient: 'from-sky-950 via-slate-900 to-zinc-950',
        videoUrl: 'https://kinescope.io/53NsdZZ1QVTq13EpTq2g2y',
        aspectRatio: '9:16',
      },
      {
        id: 'video-mp-forall-textile',
        filename: 'Forall_Textile.mp4',
        fileType: 'video',
        briefModuleId: 'content-factory',
        title: {
          ru: 'Forall Textile',
          en: 'Forall Textile — Marketplace Video',
        },
        category: {
          ru: 'Видео для Marketplace',
          en: 'Marketplace Video',
        },
        description: {
          ru: 'Наглядная видеопрезентация текстиля для маркетплейсов с акцентом на фактуру ткани, детали и живую подачу в интерьере.',
          en: 'Product video showcase for marketplace textile listings emphasizing fabric texture, details, and lifestyle presentation.',
        },
        task: {
          ru: 'Показать качество материала в динамике и поднять доверие покупателя прямо в карточке товара.',
          en: 'Demonstrate material quality in motion to boost shopper confidence directly on the listing page.',
        },
        stack: ['Kling / Veo', 'Product Visualization', 'After Effects', 'Marketplace Master'],
        duration: {
          ru: '2–4 дня',
          en: '2–4 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/1b6a1d31-2beb-406f-be56-2496ccdfa600/poster_lg/01a2a391-e511-7335-967a-b3060c90d69f.jpg',
        visualType: 'image',
        gradient: 'from-sky-950 via-slate-900 to-zinc-950',
        videoUrl: 'https://kinescope.io/dwpy413sJqBX9YFNYh5cBN',
        aspectRatio: '3:4',
      },
    ],
  },
  {
    id: 'cartoons',
    folderName: {
      ru: 'Мультик',
      en: 'Animation / Cartoons',
    },
    subtitle: {
      ru: 'AI-анимация, короткометражные мультфильмы и персонажные истории',
      en: 'AI animation, short cartoons & stylized character stories',
    },
    items: [
      {
        id: 'video-cartoon-spike',
        filename: 'Spike.mp4',
        fileType: 'video',
        briefModuleId: 'ai-video',
        title: {
          ru: 'Spike',
          en: 'Spike — AI Animation',
        },
        category: {
          ru: 'Мультик',
          en: 'Animation / Cartoons',
        },
        description: {
          ru: 'Стилизованный вертикальный AI-мультфильм с единым персонажем, выразительной анимацией и динамичной раскадровкой.',
          en: 'Stylized vertical 9:16 AI short animation featuring consistent character design and expressive storytelling.',
        },
        task: {
          ru: 'Создать яркий короткометражный мультфильм с узнаваемым персонажем и цельным визуальным стилем.',
          en: 'Produce an engaging animated short with consistent character identity and cohesive art direction.',
        },
        stack: ['Seedance / Kling', 'Midjourney / Flux', 'ComfyUI', 'CapCut'],
        duration: {
          ru: '5–10 дней',
          en: '5–10 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/11d80586-7b9b-46d2-9b28-c8d3c80ed782/poster_lg/01a2b178-0ded-77d6-b0a5-29df793a1905.jpg',
        visualType: 'image',
        gradient: 'from-sky-950 via-indigo-950 to-zinc-950',
        videoUrl: 'https://kinescope.io/teeH2oS2ovtHxHbqMuwggn',
        aspectRatio: '9:16',
      },
      {
        id: 'video-cartoon-allergy',
        filename: 'Allergy.mp4',
        fileType: 'video',
        briefModuleId: 'ai-video',
        title: {
          ru: 'Allergy',
          en: 'Allergy — AI Animated Short',
        },
        category: {
          ru: 'Мультик',
          en: 'Animation / Cartoons',
        },
        description: {
          ru: 'Широкоформатный анимационный AI-ролик с харизматичной подачей, продуманной режиссурой сцен и саунд-дизайном.',
          en: 'Widescreen 16:9 AI animated short film with playful direction, expressive characters, and rich sound design.',
        },
        task: {
          ru: 'Собрать законченную анимационную историю в формате 16:9 с плавной динамикой и чистым монтажом.',
          en: 'Deliver a polished 16:9 animated story with smooth motion and crisp sound design.',
        },
        stack: ['Seedance / Kling', 'Midjourney / Flux', 'ComfyUI', 'CapCut'],
        duration: {
          ru: '5–10 дней',
          en: '5–10 days',
        },
        previewImage:
          'https://edge-ams-1.kinescopecdn.net/2077866d-3895-4a60-8e62-9ad94f6c9de6/posters/ced47990-802e-479f-bef7-a24036b390f8/poster_lg/01a2b178-6b6e-7677-89eb-ee20e9559a3b.jpg',
        visualType: 'image',
        gradient: 'from-sky-950 via-indigo-950 to-zinc-950',
        videoUrl: 'https://kinescope.io/ctR4FbJ6fiukkchF95NcBq',
      },
    ],
  },
];

export const ALL_VIDEO_FOLDER_CASES: PortfolioCase[] = VIDEO_FOLDERS.flatMap((folder) => folder.items);

/** Finds the parent video subfolder that contains the given case ID, or null if none. */
export function findVideoFolderForCase(caseId: string): VideoFolder | null {
  return VIDEO_FOLDERS.find((folder) => folder.items.some((item) => item.id === caseId)) ?? null;
}

