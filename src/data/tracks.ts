export interface AudioTrack {
  id: string;
  artist: string;
  title: string;
  duration: number;
  srcPath: string;
}

export const DEMO_TRACKS: AudioTrack[] = [
  {
    id: 'track-1',
    artist: 'AI-2027',
    title: 'Влюбляюсь на всех языках',
    duration: 202,
    srcPath: './assets/aistudio/_________________________ff4cf0a7.mp3',
  },
  {
    id: 'track-2',
    artist: 'AI-2027',
    title: 'Искать настоящее',
    duration: 203,
    srcPath: './assets/aistudio/______-__________8637b52d.mp3',
  },
  {
    id: 'track-3',
    artist: 'AI-2027',
    title: 'Не расти так быстро',
    duration: 188,
    srcPath: './assets/aistudio/____________________28_20b6fc00.mp3',
  },
  {
    id: 'track-4',
    artist: 'AI-2027',
    title: 'Песня о тебе и Бали',
    duration: 125,
    srcPath: './assets/aistudio/____________________cd68cf71.mp3',
  },
  {
    id: 'track-5',
    artist: 'AI-2027',
    title: 'Я твой ред флаг',
    duration: 177,
    srcPath: './assets/aistudio/_________________25bf1d07.mp3',
  },
];

export interface ResolvedTrack {
  id: string;
  artist: string;
  title: string;
  duration: number;
  url: string;
}

let cachedResolvedTracks: ResolvedTrack[] | null = null;

/**
 * Resolves the 5 Winamp / Sound Engine MP3 tracks into playable URLs.
 */
export function getResolvedDemoTracks(): ResolvedTrack[] {
  if (cachedResolvedTracks) {
    return cachedResolvedTracks;
  }

  cachedResolvedTracks = DEMO_TRACKS.map((track) => ({
    id: track.id,
    artist: track.artist,
    title: track.title,
    duration: track.duration,
    url: track.srcPath,
  }));

  return cachedResolvedTracks;
}
