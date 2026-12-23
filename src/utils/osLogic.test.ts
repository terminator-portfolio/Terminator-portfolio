import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBriefText,
  buildTelegramUrl,
  clampWindowPosition,
  closeWindowState,
  createInitialXpWindows,
  focusWindowState,
  generateWavBytes,
  getKinescopeEmbedUrl,
  minimizeWindowState,
  openWindowState,
  searchCommands,
} from './osLogic';
import { PORTFOLIO_CASES, VIDEO_FOLDERS } from '../data/cases';
import { SITE_CONFIG } from '../data/config';
import { getResolvedDemoTracks } from '../data/tracks';

test('window manager starts with all windows closed and handles open, focus, minimize, close with monotonic z-index', () => {
  const initial = createInitialXpWindows();
  for (const win of Object.values(initial)) {
    assert.equal(win.isOpen, false, `Expected ${win.id} to start closed`);
  }

  const withAbout = openWindowState(initial, 'about');
  const withPortfolio = openWindowState(withAbout, 'portfolio');
  const opened = openWindowState(withPortfolio, 'my-computer');
  assert.equal(opened['my-computer'].isOpen, true);
  assert.equal(opened['my-computer'].isMinimized, false);
  assert.ok(opened['my-computer'].zIndex > opened.portfolio.zIndex);

  const focusedAbout = focusWindowState(opened, 'about');
  assert.ok(focusedAbout.about.zIndex > focusedAbout['my-computer'].zIndex);

  const minimized = minimizeWindowState(focusedAbout, 'about');
  assert.equal(minimized.about.isMinimized, true);
  assert.equal(minimized.about.isOpen, true);

  const closed = closeWindowState(minimized, 'about');
  assert.equal(closed.about.isOpen, false);
  assert.equal(closed.about.isMinimized, false);
});

test('clampWindowPosition keeps title bar reachable inside viewport bounds', () => {
  const bounds = { viewportWidth: 1440, viewportHeight: 900, topInset: 40, bottomInset: 48 };
  const clampedTopLeft = clampWindowPosition(-900, -100, 500, 400, bounds);
  assert.equal(clampedTopLeft.y, 40);
  assert.ok(clampedTopLeft.x >= -380);

  const clampedBottomRight = clampWindowPosition(2000, 1200, 500, 400, bounds);
  assert.ok(clampedBottomRight.x <= 1440 - 120);
  assert.ok(clampedBottomRight.y <= 900 - 48 - 48);
});

test('buildBriefText and buildTelegramUrl encode RU and EN briefs properly', () => {
  const ruBrief = buildBriefText('ru', ['ai-video', 'web-mvp'], 'Нужно к пятнице', '01_AI-ВИДЕО_КЛИПЫ.avi');
  assert.match(ruBrief, /AI-Видео и клипы/);
  assert.match(ruBrief, /Сайты и Web-MVP/);
  assert.match(ruBrief, /Нужно к пятнице/);

  assert.equal(SITE_CONFIG.telegramHandle, '@denis_aiterminator');
  const url = buildTelegramUrl(SITE_CONFIG.telegramHandle, ruBrief);
  assert.ok(url.startsWith('https://t.me/denis_aiterminator?text='));
  assert.ok(url.includes(encodeURIComponent('AI-Видео')));

  const enBrief = buildBriefText('en', ['ai-agents'], 'Need CRM bot');
  assert.match(enBrief, /AI Agents & Automation/);
  assert.match(enBrief, /Need CRM bot/);
});

test('searchCommands filters across windows, all 8 cases, and system actions', () => {
  assert.equal(PORTFOLIO_CASES.length, 8);
  const ndaResults = searchCommands('NDA', 'ru', PORTFOLIO_CASES, 'aios');
  assert.ok(ndaResults.some((item) => item.kind === 'case' && item.caseId === 'nda-classified'));
  assert.ok(ndaResults.some((item) => item.kind === 'window' && item.windowId === 'nda'));

  const downgradeResults = searchCommands('Windows XP', 'en', PORTFOLIO_CASES, 'aios');
  assert.ok(downgradeResults.some((item) => item.action === 'downgrade-xp'));
});

test('VIDEO_FOLDERS contains all 7 requested video subfolders with renamed Ролик для ТЦ and 15 real Kinescope videos', () => {
  assert.equal(VIDEO_FOLDERS.length, 7);
  const ruNames = VIDEO_FOLDERS.map((f) => f.folderName.ru);
  assert.deepEqual(ruNames, [
    'Корпоративный ролик',
    'Ролик для ТЦ',
    'Цифровые аватары',
    'Музыкальное видео',
    'Motion Design',
    'Рекламный ролик',
    'Видео для Marketplace',
  ]);
  const byId = Object.fromEntries(VIDEO_FOLDERS.map((f) => [f.id, f.items]));
  assert.equal(byId['corporate-video'].length, 2);
  assert.equal(byId['mall-billboard'].length, 3);
  assert.equal(byId['music-video'].length, 2);
  assert.equal(byId['commercial-video'].length, 6);
  assert.equal(byId['marketplace-video'].length, 2);

  const kinescopeCases = VIDEO_FOLDERS.flatMap((f) => f.items).filter((item) =>
    Boolean(getKinescopeEmbedUrl(item.videoUrl))
  );
  assert.equal(kinescopeCases.length, 15);
});

test('getKinescopeEmbedUrl converts watch and embed links cleanly and rejects non-Kinescope URLs', () => {
  assert.equal(
    getKinescopeEmbedUrl('https://kinescope.io/53NsdZZ1QVTq13EpTq2g2y'),
    'https://kinescope.io/embed/53NsdZZ1QVTq13EpTq2g2y'
  );
  assert.equal(
    getKinescopeEmbedUrl('https://kinescope.io/embed/dwpy413sJqBX9YFNYh5cBN?t=10'),
    'https://kinescope.io/embed/dwpy413sJqBX9YFNYh5cBN'
  );
  assert.equal(getKinescopeEmbedUrl('https://example.com/video.mp4'), null);
  assert.equal(getKinescopeEmbedUrl(''), null);
});

test('getResolvedDemoTracks returns exactly the 5 custom MP3 tracks', () => {
  const tracks = getResolvedDemoTracks();
  assert.equal(tracks.length, 5);
  for (const tr of tracks) {
    assert.ok(tr.url.startsWith('./assets/aistudio/') && tr.url.endsWith('.mp3'));
    assert.ok(tr.duration > 60);
    assert.ok(tr.title.length > 0);
  }
  assert.equal(tracks[0].title, 'Влюбляюсь на всех языках');
  assert.equal(tracks[4].title, 'Я твой ред флаг');
});

test('generateWavBytes creates a valid RIFF/WAVE PCM header and non-silent audio payload', () => {
  const bytes = generateWavBytes(
    {
      bpm: 120,
      durationSec: 1,
      rootHz: 65.41,
      chordSemitones: [0, 5],
      arpSemitones: [0, 7, 12],
      bassWave: 'saw',
    },
    11025
  );

  assert.equal(String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]), 'RIFF');
  assert.equal(String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]), 'WAVE');
  assert.equal(String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]), 'fmt ');
  assert.equal(String.fromCharCode(bytes[36], bytes[37], bytes[38], bytes[39]), 'data');
  assert.equal(bytes.length, 44 + 11025 * 2);

  // Verify non-zero audio energy exists
  let nonZeroCount = 0;
  for (let i = 44; i < bytes.length; i += 2) {
    if (bytes[i] !== 0 || bytes[i + 1] !== 0) {
      nonZeroCount++;
    }
  }
  assert.ok(nonZeroCount > 1000, 'Expected synthesized WAV to contain audible audio samples');
});
