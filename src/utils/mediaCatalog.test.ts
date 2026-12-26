import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  buildSafeVideoFilename,
  detectAspectRatioFromDimensions,
  findFolderForCaseInList,
  mergeMediaCatalog,
  parseAudioDuration,
  RemoteMediaAudio,
  RemoteMediaFolder,
  RemoteMediaVideo,
  slugifyMediaId,
  validateAudioDraft,
  validateFolderDraft,
  validateVideoDraft,
} from './mediaCatalog';
import { VIDEO_FOLDERS } from '../data/cases';
import { getResolvedDemoTracks } from '../data/tracks';

test('slugifyMediaId transliterates Cyrillic and matches Firestore blueprint ID regex', () => {
  const id = slugifyMediaId('Мультики и 3D-графика 2027!');
  assert.ok(BLUEPRINT_LIMITS.idPattern.test(id), `Expected ${id} to match blueprint ID pattern`);
  assert.ok(id.length <= BLUEPRINT_LIMITS.idMax);
  assert.ok(id.startsWith('multiki-i-3d-grafika-2027-'));

  const fallback = slugifyMediaId('!!!', 'folder');
  assert.ok(fallback.startsWith('folder-'));
  assert.ok(BLUEPRINT_LIMITS.idPattern.test(fallback));
});

test('buildSafeVideoFilename normalizes titles and strips unsafe path chars', () => {
  assert.equal(buildSafeVideoFilename('Новый клип: Тест / 2027'), 'Новый_клип_Тест_2027.mp4');
  assert.equal(buildSafeVideoFilename('Spike.mp4'), 'Spike.mp4');
  assert.equal(buildSafeVideoFilename('   '), 'Video.mp4');
});

test('parseAudioDuration handles mm:ss, numeric seconds, and clamping', () => {
  assert.equal(parseAudioDuration('3:45'), 225);
  assert.equal(parseAudioDuration('02:05'), 125);
  assert.equal(parseAudioDuration(240), 240);
  assert.equal(parseAudioDuration(99999), BLUEPRINT_LIMITS.audioDurationMax);
  assert.equal(parseAudioDuration('invalid'), 180);
});

test('detectAspectRatioFromDimensions classifies 9:16, 3:4, and 16:9 accurately', () => {
  assert.equal(detectAspectRatioFromDimensions(1080, 1920), '9:16');
  assert.equal(detectAspectRatioFromDimensions(900, 1200), '3:4');
  assert.equal(detectAspectRatioFromDimensions(1920, 1080), '16:9');
  assert.equal(detectAspectRatioFromDimensions(0, 0), '16:9');
});

test('validateFolderDraft, validateVideoDraft, and validateAudioDraft enforce blueprint bounds', () => {
  const badFolder = validateFolderDraft({ nameRu: '   ' });
  assert.equal(badFolder.ok, false);

  const okFolder = validateFolderDraft({
    nameRu: 'Тестовая папка',
    subtitleRu: 'Подборка новых роликов',
    order: 25,
  });
  assert.equal(okFolder.ok, true);
  if (okFolder.ok) {
    assert.equal(okFolder.data.nameEn, 'Тестовая папка');
    assert.equal(okFolder.data.isPublic, true);
    assert.equal(okFolder.data.order, 25);
  }

  const badVideoUrl = validateVideoDraft({
    folderId: 'motion-design',
    titleRu: 'Ролик',
    videoUrl: 'http://insecure.example.com/v.mp4',
  });
  assert.equal(badVideoUrl.ok, false);

  const okVideo = validateVideoDraft({
    folderId: 'motion-design',
    titleRu: 'Новый Motion Ролик',
    videoUrl: 'https://kinescope.io/abc123XYZ999',
    aspectRatio: '9:16',
  });
  assert.equal(okVideo.ok, true);
  if (okVideo.ok) {
    assert.equal(okVideo.data.filename, 'Новый_Motion_Ролик.mp4');
    assert.equal(okVideo.data.aspectRatio, '9:16');
    assert.equal(okVideo.data.isPublic, true);
  }

  const badAudio = validateAudioDraft({
    title: 'Трек',
    url: 'ftp://bad.host/track.mp3',
  });
  assert.equal(badAudio.ok, false);

  const okAudio = validateAudioDraft({
    title: 'Киберпанк Тема',
    artist: 'Denis AI',
    url: 'https://cdn.example.com/cyber.mp3',
    duration: '03:15',
  });
  assert.equal(okAudio.ok, true);
  if (okAudio.ok) {
    assert.equal(okAudio.data.duration, 195);
    assert.equal(okAudio.data.isPublic, true);
  }
});

test('mergeMediaCatalog appends custom folders, merges remote videos into built-in & custom folders, and deduplicates URLs', () => {
  const baseTracks = getResolvedDemoTracks();

  const remoteFolders: RemoteMediaFolder[] = [
    {
      id: 'reels-2027',
      nameRu: 'Reels 2027',
      nameEn: 'Reels 2027',
      subtitleRu: 'Новые вертикальные ролики',
      subtitleEn: 'New vertical reels',
      order: 10,
      isPublic: true,
      createdBy: 'uid-admin',
    },
  ];

  const remoteVideos: RemoteMediaVideo[] = [
    {
      id: 'v1',
      folderId: 'marketplace-video',
      titleRu: 'Новый товар WB',
      titleEn: 'New WB Product',
      filename: 'New_WB_Product.mp4',
      videoUrl: 'https://kinescope.io/newMarketplaceItem1',
      previewImage: 'https://kinescope.io/poster1.jpg',
      descriptionRu: 'Карточка товара',
      descriptionEn: 'Product card',
      aspectRatio: '9:16',
      isPublic: true,
      createdBy: 'uid-admin',
    },
    {
      // Duplicate of an existing built-in URL should be skipped
      id: 'v-dup',
      folderId: 'cartoons',
      titleRu: 'Дубликат Spike',
      titleEn: 'Duplicate Spike',
      filename: 'Spike_dup.mp4',
      videoUrl: 'https://kinescope.io/teeH2oS2ovtHxHbqMuwggn',
      previewImage: '',
      descriptionRu: '',
      descriptionEn: '',
      aspectRatio: '9:16',
      isPublic: true,
      createdBy: 'uid-admin',
    },
    {
      id: 'v2',
      folderId: 'reels-2027',
      titleRu: 'Вертикальный AI-рилс',
      titleEn: 'Vertical AI Reel',
      filename: 'Vertical_AI_Reel.mp4',
      videoUrl: 'https://kinescope.io/newReel2027',
      previewImage: '',
      descriptionRu: '',
      descriptionEn: '',
      aspectRatio: '9:16',
      isPublic: true,
      createdBy: 'uid-admin',
    },
  ];

  const remoteAudio: RemoteMediaAudio[] = [
    {
      id: 'a1',
      title: 'Новый AI Синт',
      artist: 'Denis AI',
      url: 'https://cdn.example.com/new-synth.mp3',
      duration: 210,
      isPublic: true,
      createdBy: 'uid-admin',
    },
  ];

  const merged = mergeMediaCatalog(VIDEO_FOLDERS, baseTracks, remoteFolders, remoteVideos, remoteAudio);

  assert.equal(merged.videoFolders.length, VIDEO_FOLDERS.length + 1);
  const mpFolder = merged.videoFolders.find((f) => f.id === 'marketplace-video');
  assert.ok(mpFolder);
  assert.equal(mpFolder.items.length, 3);
  assert.equal(mpFolder.items[2].id, 'remote-video-v1');

  const cartoonsFolder = merged.videoFolders.find((f) => f.id === 'cartoons');
  assert.ok(cartoonsFolder);
  assert.equal(cartoonsFolder.items.length, 2, 'Duplicate video URL must not be added twice');

  const customFolder = merged.videoFolders.find((f) => f.id === 'reels-2027');
  assert.ok(customFolder);
  assert.equal(customFolder.items.length, 1);
  assert.equal(customFolder.items[0].aspectRatio, '9:16');

  assert.equal(merged.audioTracks.length, baseTracks.length + 1);
  assert.equal(merged.audioTracks[merged.audioTracks.length - 1].title, 'Новый AI Синт');

  assert.equal(findFolderForCaseInList(merged.videoFolders, 'remote-video-v2')?.id, 'reels-2027');
  assert.equal(findFolderForCaseInList(merged.videoFolders, 'remote-video-v1')?.id, 'marketplace-video');
});
