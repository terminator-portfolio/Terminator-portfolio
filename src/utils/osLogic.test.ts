import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBriefText,
  buildDefaultNotepadText,
  buildTelegramUrl,
  clampWindowPosition,
  closeWindowState,
  computeLineCol,
  createInitialXpWindows,
  focusWindowState,
  generateWavBytes,
  getKinescopeEmbedUrl,
  minimizeWindowState,
  openCaseViewerWindowState,
  openWindowState,
  searchCommands,
  toggleMaximizeWindowState,
} from './osLogic';
import {
  computeContainedVideoBox,
  computeProgressPercent,
  computeTargetSeconds,
  getKinescopeUiConfig,
  getVideoAspectConfig,
  shouldUseMobileLayout,
} from './kinescopeApi';
import { floodFillPixels, hexToRgba, rgbaToHex, XP_PAINT_PALETTE_BOTTOM, XP_PAINT_PALETTE_TOP } from './paintUtils';
import { findVideoFolderForCase, PORTFOLIO_CASES, VIDEO_FOLDERS } from '../data/cases';
import { SITE_CONFIG } from '../data/config';
import { getResolvedDemoTracks } from '../data/tracks';

test('window manager starts with Notepad (about) and Video folder (portfolio) open and handles focus, minimize, close with monotonic z-index', () => {
  const initial = createInitialXpWindows();
  assert.equal(initial.about.isOpen, true, 'Expected Notepad (about) to start open');
  assert.equal(initial.portfolio.isOpen, true, 'Expected Video folder (portfolio) to start open');
  for (const win of Object.values(initial)) {
    if (win.id === 'about' || win.id === 'portfolio') continue;
    assert.equal(win.isOpen, false, `Expected ${win.id} to start closed`);
  }

  const opened = openWindowState(initial, 'my-computer');
  assert.equal(opened['my-computer'].isOpen, true);
  assert.equal(opened['my-computer'].isMinimized, false);
  assert.ok(opened['my-computer'].zIndex > opened.portfolio.zIndex);

  const focusedAbout = focusWindowState(opened, 'about');
  assert.ok(focusedAbout.about.zIndex > focusedAbout['my-computer'].zIndex);

  const maximized = toggleMaximizeWindowState(focusedAbout, 'about');
  assert.equal(maximized.about.isMaximized, true);
  assert.equal(maximized.about.isMinimized, false);
  assert.ok(maximized.about.zIndex > focusedAbout.about.zIndex);

  const restored = toggleMaximizeWindowState(maximized, 'about');
  assert.equal(restored.about.isMaximized, false);

  const minimized = minimizeWindowState(restored, 'about');
  assert.equal(minimized.about.isMinimized, true);
  assert.equal(minimized.about.isOpen, true);

  const closed = closeWindowState(toggleMaximizeWindowState(minimized, 'about'), 'about');
  assert.equal(closed.about.isOpen, false);
  assert.equal(closed.about.isMinimized, false);
  assert.equal(closed.about.isMaximized, false);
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

  assert.equal(SITE_CONFIG.telegramHandle, '@denis_omni');
  const url = buildTelegramUrl(SITE_CONFIG.telegramHandle, ruBrief);
  assert.ok(url.startsWith('https://t.me/denis_omni?text='));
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

test('VIDEO_FOLDERS contains all 8 video subfolders including Мультик and 26 real Kinescope videos', () => {
  assert.equal(VIDEO_FOLDERS.length, 8);
  const ruNames = VIDEO_FOLDERS.map((f) => f.folderName.ru);
  assert.deepEqual(ruNames, [
    'Корпоративный ролик',
    'Ролик для ТЦ',
    'Цифровые аватары',
    'Музыкальное видео',
    'Motion Design',
    'Рекламный ролик',
    'Видео для Marketplace',
    'Мультик',
  ]);
  const byId = Object.fromEntries(VIDEO_FOLDERS.map((f) => [f.id, f.items]));
  assert.equal(byId['corporate-video'].length, 2);
  assert.equal(byId['mall-billboard'].length, 3);
  assert.equal(byId['digital-avatars'].length, 5);
  assert.deepEqual(
    byId['digital-avatars'].map((item) => item.videoUrl),
    [
      'https://kinescope.io/hJ7tRDtSMPrrbbyy2ZkLfz',
      'https://kinescope.io/go8Tkg7HYAn1Fqw6UHymMx',
      'https://kinescope.io/8tfv6sq9yYjGD42pwxMAa7',
      'https://kinescope.io/0Ej2rXYdmDorhcUGdypEj8',
      'https://kinescope.io/dW1MoFLbjDB1nKWZLiSCxa',
    ]
  );
  assert.equal(byId['digital-avatars'][4].aspectRatio, '9:16');
  assert.equal(byId['music-video'].length, 4);
  assert.equal(byId['music-video'][2].videoUrl, 'https://kinescope.io/2ucCjBgKS63rWyQxcaWPno');
  assert.equal(byId['music-video'][3].videoUrl, 'https://kinescope.io/wBypVsQueeYvzqa234SrGE');
  assert.equal(byId['music-video'][3].aspectRatio, '9:16');
  assert.equal(byId['motion-design'].length, 2);
  assert.deepEqual(
    byId['motion-design'].map((item) => item.videoUrl),
    ['https://kinescope.io/f812RsYSQMsRMb6DrpfibU', 'https://kinescope.io/gNNUPV611GDXvHV5veABH8']
  );
  assert.equal(byId['commercial-video'].length, 6);
  assert.equal(byId['marketplace-video'].length, 2);
  assert.equal(byId['cartoons'].length, 2);
  assert.deepEqual(
    byId['cartoons'].map((item) => item.videoUrl),
    ['https://kinescope.io/teeH2oS2ovtHxHbqMuwggn', 'https://kinescope.io/ctR4FbJ6fiukkchF95NcBq']
  );
  assert.equal(byId['cartoons'][0].aspectRatio, '9:16');

  const kinescopeCases = VIDEO_FOLDERS.flatMap((f) => f.items).filter((item) =>
    Boolean(getKinescopeEmbedUrl(item.videoUrl))
  );
  assert.equal(kinescopeCases.length, 26);

  const portraitCases = kinescopeCases.filter(
    (item) => item.aspectRatio === '9:16' || item.aspectRatio === '3:4'
  );
  assert.equal(portraitCases.length, 12);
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

test('Notepad default text and line/column cursor calculation work accurately', () => {
  const ruText = buildDefaultNotepadText('ru');
  assert.match(ruText, /ИИ-КРЕАТОР \/\/ 2027/);
  assert.match(ruText, /Привет, я Денис/);
  assert.match(ruText, /моушн-дизайном/);
  assert.match(ruText, /команду разработки/);
  assert.match(ruText, /Герофарм/);
  assert.match(ruText, /Winline/);
  assert.match(ruText, /Музыка и сонграйтинг/);
  assert.match(ruText, /Индустрия AI меняется каждую неделю/);
  assert.match(ruText, /Suno, Udio, ElevenLabs/);
  assert.match(ruText, /ComfyUI/);
  assert.match(ruText, /@denis_omni/);

  const posStart = computeLineCol('abc\ndef\nghi', 0);
  assert.deepEqual(posStart, { line: 1, col: 1 });

  const posMid = computeLineCol('abc\ndef\nghi', 6);
  assert.deepEqual(posMid, { line: 2, col: 3 });

  const posEnd = computeLineCol('abc\ndef\n', 8);
  assert.deepEqual(posEnd, { line: 3, col: 1 });
});

test('Kinescope progress percentage and target seek seconds stay cleanly clamped', () => {
  assert.equal(computeProgressPercent(15, 60), 25);
  assert.equal(computeProgressPercent(-5, 60), 0);
  assert.equal(computeProgressPercent(120, 60), 100);
  assert.equal(computeProgressPercent(10, 0), 0);

  assert.equal(computeTargetSeconds(50, 80), 40);
  assert.equal(computeTargetSeconds(150, 80), 80);
  assert.equal(computeTargetSeconds(-10, 80), 0);
  assert.equal(computeTargetSeconds(50, 0), 0);

  // Mobile/touch must expose native iframe controls and never block direct taps into the iframe
  assert.deepEqual(getKinescopeUiConfig(true), {
    controls: true,
    mainPlayButton: true,
    useParentClickOverlay: false,
  });
  // Desktop preserves pure Windows Media Player immersion
  assert.deepEqual(getKinescopeUiConfig(false), {
    controls: false,
    mainPlayButton: false,
    useParentClickOverlay: true,
  });

  // Portrait (9:16 & 3:4) vs Landscape (16:9) aspect config
  assert.deepEqual(getVideoAspectConfig('9:16'), {
    aspectRatio: '9:16',
    isPortrait: true,
    ratioWidth: 9,
    ratioHeight: 16,
    label: '9:16',
  });
  assert.deepEqual(getVideoAspectConfig('3:4'), {
    aspectRatio: '3:4',
    isPortrait: true,
    ratioWidth: 3,
    ratioHeight: 4,
    label: '3:4',
  });
  assert.deepEqual(getVideoAspectConfig(undefined), {
    aspectRatio: '16:9',
    isPortrait: false,
    ratioWidth: 16,
    ratioHeight: 9,
    label: '16:9',
  });

  // Adaptive case-viewer window sizing fits cleanly inside desktop viewport without overflow
  const bounds = { viewportWidth: 1440, viewportHeight: 900, topInset: 0, bottomInset: 40 };
  const initial = createInitialXpWindows();
  const portraitOpen = openCaseViewerWindowState(initial, '9:16', bounds);
  assert.equal(portraitOpen['case-viewer'].isOpen, true);
  assert.equal(portraitOpen['case-viewer'].width, 540);
  assert.equal(portraitOpen['case-viewer'].height, 760);
  assert.ok(portraitOpen['case-viewer'].y + portraitOpen['case-viewer'].height <= 900 - 40);

  const landscapeOpen = openCaseViewerWindowState(portraitOpen, '16:9', bounds);
  assert.equal(landscapeOpen['case-viewer'].width, 740);
  assert.equal(landscapeOpen['case-viewer'].height, 640);

  // Small laptop viewport clamps portrait window height cleanly inside available vertical room
  const smallBounds = { viewportWidth: 1280, viewportHeight: 720, topInset: 0, bottomInset: 40 };
  const smallPortrait = openCaseViewerWindowState(initial, '9:16', smallBounds);
  assert.ok(smallPortrait['case-viewer'].height <= 720 - 40 - 24);

  // Pixel-exact fullscreen fitting for 9:16 & 3:4 across desktop, portrait phone, and rotated phone
  assert.deepEqual(computeContainedVideoBox(1440, 776, '9:16'), { width: 437, height: 776 });
  assert.deepEqual(computeContainedVideoBox(390, 700, '9:16'), { width: 390, height: 693 });
  assert.deepEqual(computeContainedVideoBox(360, 700, '9:16'), { width: 360, height: 640 });
  assert.deepEqual(computeContainedVideoBox(844, 280, '9:16'), { width: 158, height: 280 });
  assert.deepEqual(computeContainedVideoBox(390, 700, '3:4'), { width: 390, height: 520 });
  assert.deepEqual(computeContainedVideoBox(1440, 776, '16:9'), { width: 1440, height: 776 });

  // Phone rotated to landscape (844x390 with coarse pointer) stays in MobileOS without unmounting player
  assert.equal(shouldUseMobileLayout(390, 844, true), true);
  assert.equal(shouldUseMobileLayout(844, 390, true), true);
  assert.equal(shouldUseMobileLayout(1440, 900, false), false);
  assert.equal(shouldUseMobileLayout(1024, 800, true), false);

  // Parent folder lookup returns exact folder for Back-to-Folder navigation
  assert.equal(findVideoFolderForCase('video-motion-heinz-layers')?.id, 'motion-design');
  assert.equal(findVideoFolderForCase('video-music-white-dove')?.id, 'music-video');
  assert.equal(findVideoFolderForCase('video-mp-forall-textile')?.id, 'marketplace-video');
  assert.equal(findVideoFolderForCase('non-existent-case'), null);
});

test('XP Paint palette, color conversion, and scanline flood-fill work accurately', () => {
  assert.equal(XP_PAINT_PALETTE_TOP.length, 14);
  assert.equal(XP_PAINT_PALETTE_BOTTOM.length, 14);
  assert.deepEqual(hexToRgba('#ff8040'), [255, 128, 64, 255]);
  assert.deepEqual(hexToRgba('#0f0'), [0, 255, 0, 255]);
  assert.equal(rgbaToHex(0, 128, 255), '#0080ff');

  // Create a 4x4 white buffer with a black vertical barrier at x=2
  const width = 4;
  const height = 4;
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const isBarrier = x === 2;
      pixels[idx] = isBarrier ? 0 : 255;
      pixels[idx + 1] = isBarrier ? 0 : 255;
      pixels[idx + 2] = isBarrier ? 0 : 255;
      pixels[idx + 3] = 255;
    }
  }

  // Flood-fill left side (x=0, y=0) with red; should fill 2x4 = 8 pixels without crossing barrier
  const filled = floodFillPixels(pixels, width, height, 0, 0, [255, 0, 0, 255]);
  assert.equal(filled, 8);
  assert.equal(pixels[(0 * width + 1) * 4], 255);
  assert.equal(pixels[(0 * width + 1) * 4 + 1], 0);
  // Right side (x=3, y=0) must remain white
  assert.equal(pixels[(0 * width + 3) * 4], 255);
  assert.equal(pixels[(0 * width + 3) * 4 + 1], 255);
});


