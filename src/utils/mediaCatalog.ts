import { PortfolioCase, VideoAspectRatio, VideoFolder } from '../data/cases';
import { ResolvedTrack } from '../data/tracks';

export interface RemoteMediaFolder {
  id: string;
  nameRu: string;
  nameEn: string;
  subtitleRu: string;
  subtitleEn: string;
  order: number;
  isPublic: boolean;
  createdBy: string;
}

export interface RemoteMediaVideo {
  id: string;
  folderId: string;
  titleRu: string;
  titleEn: string;
  filename: string;
  videoUrl: string;
  previewImage: string;
  descriptionRu: string;
  descriptionEn: string;
  aspectRatio: VideoAspectRatio;
  isPublic: boolean;
  createdBy: string;
}

export interface RemoteMediaAudio {
  id: string;
  title: string;
  artist: string;
  url: string;
  duration: number;
  isPublic: boolean;
  createdBy: string;
}

// Blueprint limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  idMax: 80,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  folderNameMax: 80,
  folderSubtitleMax: 160,
  folderOrderMin: 0,
  folderOrderMax: 1000,
  videoTitleMax: 120,
  videoFilenameMax: 120,
  videoUrlMin: 10,
  videoUrlMax: 500,
  videoDescriptionMax: 400,
  audioTitleMax: 120,
  audioArtistMax: 80,
  audioUrlMin: 10,
  audioUrlMax: 500,
  audioDurationMin: 1,
  audioDurationMax: 3600,
  httpsPattern: /^https:\/\/.*$/,
} as const;

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/** Generates a blueprint-safe Firestore document ID (^[a-zA-Z0-9_-]+$, max 64 chars). */
export function slugifyMediaId(raw: string, prefix = 'item'): string {
  const transliterated = raw
    .toLowerCase()
    .split('')
    .map((ch) => CYRILLIC_TO_LATIN[ch] ?? ch)
    .join('');

  const cleaned = transliterated
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 48);

  const suffix = Math.random().toString(36).slice(2, 8);
  const base = cleaned.length > 0 ? cleaned : prefix;
  return `${base}-${suffix}`.slice(0, BLUEPRINT_LIMITS.idMax);
}

/** Builds a neat Explorer filename ending with .mp4 from a video title. */
export function buildSafeVideoFilename(titleOrFilename: string): string {
  const trimmed = titleOrFilename.trim();
  if (!trimmed) return 'Video.mp4';
  const withoutExt = trimmed.replace(/\.(mp4|mov|avi|webm)$/i, '');
  const normalized = withoutExt
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, BLUEPRINT_LIMITS.videoFilenameMax - 4);
  return `${normalized || 'Video'}.mp4`;
}

/** Parses "mm:ss" or raw seconds into a clamped blueprint duration (1..3600). */
export function parseAudioDuration(raw: string | number): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.min(
      BLUEPRINT_LIMITS.audioDurationMax,
      Math.max(BLUEPRINT_LIMITS.audioDurationMin, Math.round(raw))
    );
  }
  const str = String(raw ?? '').trim();
  if (!str) return 180;
  const colonMatch = str.match(/^(\d{1,2}):(\d{1,2})$/);
  if (colonMatch) {
    const mins = parseInt(colonMatch[1], 10);
    const secs = parseInt(colonMatch[2], 10);
    const total = mins * 60 + secs;
    return Math.min(
      BLUEPRINT_LIMITS.audioDurationMax,
      Math.max(BLUEPRINT_LIMITS.audioDurationMin, total || 180)
    );
  }
  const num = Number(str);
  if (Number.isFinite(num) && num > 0) {
    return Math.min(
      BLUEPRINT_LIMITS.audioDurationMax,
      Math.max(BLUEPRINT_LIMITS.audioDurationMin, Math.round(num))
    );
  }
  return 180;
}

/** Detects 9:16, 3:4, or 16:9 from numeric width and height (e.g., Kinescope oEmbed). */
export function detectAspectRatioFromDimensions(
  width: number,
  height: number
): VideoAspectRatio {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return '16:9';
  }
  const ratio = width / height;
  if (ratio < 0.66) return '9:16';
  if (ratio < 0.92) return '3:4';
  return '16:9';
}

export interface FolderDraftInput {
  nameRu: string;
  nameEn?: string;
  subtitleRu?: string;
  subtitleEn?: string;
  order?: number;
}

export function validateFolderDraft(input: FolderDraftInput): {
  ok: true;
  data: Omit<RemoteMediaFolder, 'id' | 'createdBy'>;
} | {
  ok: false;
  error: string;
} {
  const nameRu = input.nameRu.trim().slice(0, BLUEPRINT_LIMITS.folderNameMax);
  if (!nameRu) {
    return { ok: false, error: 'Введите название папки' };
  }
  const nameEn = (input.nameEn?.trim() || nameRu).slice(0, BLUEPRINT_LIMITS.folderNameMax);
  const subtitleRu = (input.subtitleRu?.trim() || '').slice(0, BLUEPRINT_LIMITS.folderSubtitleMax);
  const subtitleEn = (input.subtitleEn?.trim() || subtitleRu).slice(
    0,
    BLUEPRINT_LIMITS.folderSubtitleMax
  );
  const rawOrder = Number.isFinite(input.order) ? Number(input.order) : 100;
  const order = Math.min(
    BLUEPRINT_LIMITS.folderOrderMax,
    Math.max(BLUEPRINT_LIMITS.folderOrderMin, Math.round(rawOrder))
  );

  return {
    ok: true,
    data: {
      nameRu,
      nameEn,
      subtitleRu,
      subtitleEn,
      order,
      isPublic: true,
    },
  };
}

export interface VideoDraftInput {
  folderId: string;
  titleRu: string;
  titleEn?: string;
  filename?: string;
  videoUrl: string;
  previewImage?: string;
  descriptionRu?: string;
  descriptionEn?: string;
  aspectRatio?: VideoAspectRatio;
}

export function validateVideoDraft(input: VideoDraftInput): {
  ok: true;
  data: Omit<RemoteMediaVideo, 'id' | 'createdBy'>;
} | {
  ok: false;
  error: string;
} {
  const folderId = input.folderId.trim();
  if (!folderId || !BLUEPRINT_LIMITS.idPattern.test(folderId) || folderId.length > BLUEPRINT_LIMITS.idMax) {
    return { ok: false, error: 'Выберите папку для видео' };
  }

  const videoUrl = input.videoUrl.trim();
  if (
    videoUrl.length < BLUEPRINT_LIMITS.videoUrlMin ||
    videoUrl.length > BLUEPRINT_LIMITS.videoUrlMax ||
    !BLUEPRINT_LIMITS.httpsPattern.test(videoUrl)
  ) {
    return { ok: false, error: 'Ссылка на видео должна начинаться с https://' };
  }

  const titleRu = input.titleRu.trim().slice(0, BLUEPRINT_LIMITS.videoTitleMax);
  if (!titleRu) {
    return { ok: false, error: 'Введите название видео' };
  }
  const titleEn = (input.titleEn?.trim() || titleRu).slice(0, BLUEPRINT_LIMITS.videoTitleMax);
  const filename = buildSafeVideoFilename(input.filename?.trim() || titleRu);

  const previewImageRaw = (input.previewImage || '').trim().slice(0, BLUEPRINT_LIMITS.videoUrlMax);
  if (previewImageRaw.length > 0 && !BLUEPRINT_LIMITS.httpsPattern.test(previewImageRaw)) {
    return { ok: false, error: 'Ссылка на обложку должна начинаться с https://' };
  }

  const descriptionRu = (input.descriptionRu?.trim() || '').slice(
    0,
    BLUEPRINT_LIMITS.videoDescriptionMax
  );
  const descriptionEn = (input.descriptionEn?.trim() || descriptionRu).slice(
    0,
    BLUEPRINT_LIMITS.videoDescriptionMax
  );

  const aspectRatio: VideoAspectRatio =
    input.aspectRatio === '9:16' || input.aspectRatio === '3:4' ? input.aspectRatio : '16:9';

  return {
    ok: true,
    data: {
      folderId,
      titleRu,
      titleEn,
      filename,
      videoUrl,
      previewImage: previewImageRaw,
      descriptionRu,
      descriptionEn,
      aspectRatio,
      isPublic: true,
    },
  };
}

export interface AudioDraftInput {
  title: string;
  artist?: string;
  url: string;
  duration?: string | number;
}

export function validateAudioDraft(input: AudioDraftInput): {
  ok: true;
  data: Omit<RemoteMediaAudio, 'id' | 'createdBy'>;
} | {
  ok: false;
  error: string;
} {
  const title = input.title.trim().slice(0, BLUEPRINT_LIMITS.audioTitleMax);
  if (!title) {
    return { ok: false, error: 'Введите название трека' };
  }

  const artist = (input.artist?.trim() || 'Denis AI').slice(0, BLUEPRINT_LIMITS.audioArtistMax);
  const url = input.url.trim();
  if (
    url.length < BLUEPRINT_LIMITS.audioUrlMin ||
    url.length > BLUEPRINT_LIMITS.audioUrlMax ||
    !BLUEPRINT_LIMITS.httpsPattern.test(url)
  ) {
    return { ok: false, error: 'Ссылка на аудио должна начинаться с https://' };
  }

  const duration = parseAudioDuration(input.duration ?? 180);

  return {
    ok: true,
    data: {
      title,
      artist,
      url,
      duration,
      isPublic: true,
    },
  };
}

/** Converts a Firestore MediaVideo record into the portfolio's PortfolioCase shape. */
export function remoteVideoToPortfolioCase(
  video: RemoteMediaVideo,
  folderName: { ru: string; en: string }
): PortfolioCase {
  return {
    id: `remote-video-${video.id}`,
    filename: video.filename,
    fileType: 'video',
    briefModuleId: 'ai-video',
    title: {
      ru: video.titleRu,
      en: video.titleEn || video.titleRu,
    },
    category: {
      ru: folderName.ru,
      en: folderName.en,
    },
    description: {
      ru:
        video.descriptionRu ||
        'AI-видеоролик из портфолио Дениса — режиссура, генерация, монтаж и саунд-дизайн.',
      en:
        video.descriptionEn ||
        video.descriptionRu ||
        'AI video production piece from Denis’s portfolio — directing, generation, editing & sound design.',
    },
    task: {
      ru: 'Реализовать проект под ключ с контролем качества, стиля и динамики кадра.',
      en: 'Deliver a turnkey AI video project with consistent style, pacing, and lighting.',
    },
    stack: ['Seedance / Kling', 'ComfyUI', 'CapCut', 'AI Production'],
    duration: {
      ru: '3–10 дней',
      en: '3–10 days',
    },
    previewImage: video.previewImage || undefined,
    visualType: 'image',
    gradient: 'from-slate-900 via-zinc-900 to-black',
    videoUrl: video.videoUrl,
    aspectRatio: video.aspectRatio,
  };
}

export interface MergedMediaCatalog {
  videoFolders: VideoFolder[];
  allVideoCases: PortfolioCase[];
  audioTracks: ResolvedTrack[];
}

/**
 * Pure merge of built-in portfolio folders/tracks with Firestore custom folders, videos, and audio.
 * Remote videos targeting a built-in folder are appended inside that folder; remote folders are appended sorted by order.
 */
export function mergeMediaCatalog(
  baseFolders: VideoFolder[],
  baseTracks: ResolvedTrack[],
  remoteFolders: RemoteMediaFolder[],
  remoteVideos: RemoteMediaVideo[],
  remoteAudio: RemoteMediaAudio[]
): MergedMediaCatalog {
  const folderMap = new Map<string, VideoFolder>();
  const orderedIds: string[] = [];

  for (const base of baseFolders) {
    folderMap.set(base.id, {
      ...base,
      items: [...base.items],
    });
    orderedIds.push(base.id);
  }

  const sortedRemoteFolders = [...remoteFolders].sort((a, b) => a.order - b.order);
  for (const rf of sortedRemoteFolders) {
    if (folderMap.has(rf.id)) {
      const existing = folderMap.get(rf.id)!;
      folderMap.set(rf.id, {
        ...existing,
        folderName: { ru: rf.nameRu, en: rf.nameEn || rf.nameRu },
        subtitle: {
          ru: rf.subtitleRu || existing.subtitle.ru,
          en: rf.subtitleEn || rf.subtitleRu || existing.subtitle.en,
        },
      });
    } else {
      folderMap.set(rf.id, {
        id: rf.id,
        folderName: { ru: rf.nameRu, en: rf.nameEn || rf.nameRu },
        subtitle: {
          ru: rf.subtitleRu || 'Видеоролики портфолио',
          en: rf.subtitleEn || rf.subtitleRu || 'Portfolio videos',
        },
        items: [],
      });
      orderedIds.push(rf.id);
    }
  }

  for (const rv of remoteVideos) {
    const targetFolder = folderMap.get(rv.folderId);
    if (!targetFolder) continue;
    const existsAlready = targetFolder.items.some(
      (item) => item.videoUrl && item.videoUrl === rv.videoUrl
    );
    if (!existsAlready) {
      targetFolder.items.push(remoteVideoToPortfolioCase(rv, targetFolder.folderName));
    }
  }

  const videoFolders = orderedIds
    .map((id) => folderMap.get(id))
    .filter((f): f is VideoFolder => Boolean(f));

  const allVideoCases = videoFolders.flatMap((folder) => folder.items);

  const audioTracks: ResolvedTrack[] = [...baseTracks];
  for (const ra of remoteAudio) {
    const duplicate = audioTracks.some((t) => t.url === ra.url);
    if (!duplicate) {
      audioTracks.push({
        id: `remote-audio-${ra.id}`,
        title: ra.title,
        artist: ra.artist,
        duration: ra.duration,
        url: ra.url,
      });
    }
  }

  return { videoFolders, allVideoCases, audioTracks };
}

/** Finds the parent folder (built-in or custom) that contains the given case ID. */
export function findFolderForCaseInList(
  folders: VideoFolder[],
  caseId: string
): VideoFolder | null {
  return folders.find((folder) => folder.items.some((item) => item.id === caseId)) ?? null;
}
