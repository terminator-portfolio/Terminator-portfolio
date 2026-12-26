import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { PortfolioCase, VIDEO_FOLDERS, VideoFolder } from '../data/cases';
import { getResolvedDemoTracks, ResolvedTrack } from '../data/tracks';
import {
  AudioDraftInput,
  FolderDraftInput,
  mergeMediaCatalog,
  RemoteMediaAudio,
  RemoteMediaFolder,
  RemoteMediaVideo,
  slugifyMediaId,
  validateAudioDraft,
  validateFolderDraft,
  validateVideoDraft,
  VideoDraftInput,
} from '../utils/mediaCatalog';

interface MediaCatalogContextValue {
  // Merged public catalog (built-in + Firestore)
  videoFolders: VideoFolder[];
  allVideoCases: PortfolioCase[];
  audioTracks: ResolvedTrack[];
  builtInFolderIds: Set<string>;
  // Raw Firestore records (for Admin Panel management)
  remoteFolders: RemoteMediaFolder[];
  remoteVideos: RemoteMediaVideo[];
  remoteAudio: RemoteMediaAudio[];
  loadingCatalog: boolean;
  // Auth / Admin state
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  // Admin CRUD actions
  createFolder: (input: FolderDraftInput) => Promise<string>;
  updateFolder: (folderId: string, input: FolderDraftInput) => Promise<void>;
  deleteFolder: (folderId: string) => Promise<void>;
  createVideo: (input: VideoDraftInput) => Promise<string>;
  updateVideo: (videoId: string, input: VideoDraftInput) => Promise<void>;
  deleteVideo: (videoId: string) => Promise<void>;
  createAudio: (input: AudioDraftInput) => Promise<string>;
  deleteAudio: (audioId: string) => Promise<void>;
}

const MediaCatalogContext = createContext<MediaCatalogContextValue | null>(null);

const BUILT_IN_FOLDER_IDS = new Set(VIDEO_FOLDERS.map((f) => f.id));

export function MediaCatalogProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [remoteFolders, setRemoteFolders] = useState<RemoteMediaFolder[]>([]);
  const [remoteVideos, setRemoteVideos] = useState<RemoteMediaVideo[]>([]);
  const [remoteAudio, setRemoteAudio] = useState<RemoteMediaAudio[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const baseTracks = useMemo(() => getResolvedDemoTracks(), []);

  // Auth listener + admin role verification
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified && nextUser.email === BOOTSTRAP_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdmin(adminDoc.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }

      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  // Subscribe to public portfolio Firestore collections (bounded with limit + isPublic filter)
  useEffect(() => {
    let settledCount = 0;
    const markSettled = () => {
      settledCount += 1;
      if (settledCount >= 3) setLoadingCatalog(false);
    };

    const foldersQuery = query(
      collection(db, 'media_folders'),
      where('isPublic', '==', true),
      limit(50)
    );
    const videosQuery = query(
      collection(db, 'media_videos'),
      where('isPublic', '==', true),
      limit(100)
    );
    const audioQuery = query(
      collection(db, 'media_audio'),
      where('isPublic', '==', true),
      limit(100)
    );

    const unsubFolders = onSnapshot(
      foldersQuery,
      (snap) => {
        const list: RemoteMediaFolder[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            nameRu: String(data.nameRu ?? ''),
            nameEn: String(data.nameEn ?? data.nameRu ?? ''),
            subtitleRu: String(data.subtitleRu ?? ''),
            subtitleEn: String(data.subtitleEn ?? ''),
            order: typeof data.order === 'number' ? data.order : 100,
            isPublic: Boolean(data.isPublic),
            createdBy: String(data.createdBy ?? ''),
          };
        });
        setRemoteFolders(list);
        markSettled();
      },
      (err) => {
        markSettled();
        try {
          handleFirestoreError(err, OperationType.LIST, 'media_folders');
        } catch {
          // Keep static portfolio functional if network is offline
        }
      }
    );

    const unsubVideos = onSnapshot(
      videosQuery,
      (snap) => {
        const list: RemoteMediaVideo[] = snap.docs.map((d) => {
          const data = d.data();
          const ar = data.aspectRatio === '9:16' || data.aspectRatio === '3:4' ? data.aspectRatio : '16:9';
          return {
            id: d.id,
            folderId: String(data.folderId ?? ''),
            titleRu: String(data.titleRu ?? ''),
            titleEn: String(data.titleEn ?? data.titleRu ?? ''),
            filename: String(data.filename ?? 'Video.mp4'),
            videoUrl: String(data.videoUrl ?? ''),
            previewImage: String(data.previewImage ?? ''),
            descriptionRu: String(data.descriptionRu ?? ''),
            descriptionEn: String(data.descriptionEn ?? ''),
            aspectRatio: ar,
            isPublic: Boolean(data.isPublic),
            createdBy: String(data.createdBy ?? ''),
          };
        });
        setRemoteVideos(list);
        markSettled();
      },
      (err) => {
        markSettled();
        try {
          handleFirestoreError(err, OperationType.LIST, 'media_videos');
        } catch {
          // Keep static portfolio functional if network is offline
        }
      }
    );

    const unsubAudio = onSnapshot(
      audioQuery,
      (snap) => {
        const list: RemoteMediaAudio[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ''),
            artist: String(data.artist ?? 'Denis AI'),
            url: String(data.url ?? ''),
            duration: typeof data.duration === 'number' ? data.duration : 180,
            isPublic: Boolean(data.isPublic),
            createdBy: String(data.createdBy ?? ''),
          };
        });
        setRemoteAudio(list);
        markSettled();
      },
      (err) => {
        markSettled();
        try {
          handleFirestoreError(err, OperationType.LIST, 'media_audio');
        } catch {
          // Keep static portfolio functional if network is offline
        }
      }
    );

    return () => {
      unsubFolders();
      unsubVideos();
      unsubAudio();
    };
  }, []);

  const signInAdmin = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const requireAdminUid = useCallback((): string => {
    if (!auth.currentUser || !isAdmin) {
      throw new Error('Требуется авторизация администратора');
    }
    return auth.currentUser.uid;
  }, [isAdmin]);

  const createFolder = useCallback(
    async (input: FolderDraftInput): Promise<string> => {
      const uid = requireAdminUid();
      const validated = validateFolderDraft(input);
      if (!validated.ok) throw new Error(validated.error);

      const folderId = slugifyMediaId(validated.data.nameRu, 'folder');
      const path = `media_folders/${folderId}`;
      try {
        await setDoc(doc(db, 'media_folders', folderId), {
          ...validated.data,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return folderId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [requireAdminUid]
  );

  const updateFolder = useCallback(
    async (folderId: string, input: FolderDraftInput): Promise<void> => {
      requireAdminUid();
      const validated = validateFolderDraft(input);
      if (!validated.ok) throw new Error(validated.error);

      const path = `media_folders/${folderId}`;
      try {
        await updateDoc(doc(db, 'media_folders', folderId), {
          ...validated.data,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [requireAdminUid]
  );

  const deleteFolder = useCallback(
    async (folderId: string): Promise<void> => {
      requireAdminUid();
      const path = `media_folders/${folderId}`;
      try {
        await deleteDoc(doc(db, 'media_folders', folderId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [requireAdminUid]
  );

  const createVideo = useCallback(
    async (input: VideoDraftInput): Promise<string> => {
      const uid = requireAdminUid();
      const validated = validateVideoDraft(input);
      if (!validated.ok) throw new Error(validated.error);

      const videoId = slugifyMediaId(validated.data.titleRu, 'video');
      const path = `media_videos/${videoId}`;
      try {
        await setDoc(doc(db, 'media_videos', videoId), {
          ...validated.data,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return videoId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [requireAdminUid]
  );

  const updateVideo = useCallback(
    async (videoId: string, input: VideoDraftInput): Promise<void> => {
      requireAdminUid();
      const validated = validateVideoDraft(input);
      if (!validated.ok) throw new Error(validated.error);

      const path = `media_videos/${videoId}`;
      try {
        await updateDoc(doc(db, 'media_videos', videoId), {
          ...validated.data,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [requireAdminUid]
  );

  const deleteVideo = useCallback(
    async (videoId: string): Promise<void> => {
      requireAdminUid();
      const path = `media_videos/${videoId}`;
      try {
        await deleteDoc(doc(db, 'media_videos', videoId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [requireAdminUid]
  );

  const createAudio = useCallback(
    async (input: AudioDraftInput): Promise<string> => {
      const uid = requireAdminUid();
      const validated = validateAudioDraft(input);
      if (!validated.ok) throw new Error(validated.error);

      const audioId = slugifyMediaId(validated.data.title, 'audio');
      const path = `media_audio/${audioId}`;
      try {
        await setDoc(doc(db, 'media_audio', audioId), {
          ...validated.data,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return audioId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [requireAdminUid]
  );

  const deleteAudio = useCallback(
    async (audioId: string): Promise<void> => {
      requireAdminUid();
      const path = `media_audio/${audioId}`;
      try {
        await deleteDoc(doc(db, 'media_audio', audioId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [requireAdminUid]
  );

  const merged = useMemo(
    () =>
      mergeMediaCatalog(VIDEO_FOLDERS, baseTracks, remoteFolders, remoteVideos, remoteAudio),
    [baseTracks, remoteFolders, remoteVideos, remoteAudio]
  );

  const value = useMemo<MediaCatalogContextValue>(
    () => ({
      videoFolders: merged.videoFolders,
      allVideoCases: merged.allVideoCases,
      audioTracks: merged.audioTracks,
      builtInFolderIds: BUILT_IN_FOLDER_IDS,
      remoteFolders,
      remoteVideos,
      remoteAudio,
      loadingCatalog,
      user,
      authReady,
      isAdmin,
      authError,
      signInAdmin,
      signOutAdmin,
      createFolder,
      updateFolder,
      deleteFolder,
      createVideo,
      updateVideo,
      deleteVideo,
      createAudio,
      deleteAudio,
    }),
    [
      merged,
      remoteFolders,
      remoteVideos,
      remoteAudio,
      loadingCatalog,
      user,
      authReady,
      isAdmin,
      authError,
      signInAdmin,
      signOutAdmin,
      createFolder,
      updateFolder,
      deleteFolder,
      createVideo,
      updateVideo,
      deleteVideo,
      createAudio,
      deleteAudio,
    ]
  );

  return <MediaCatalogContext.Provider value={value}>{children}</MediaCatalogContext.Provider>;
}

export function useMediaCatalog(): MediaCatalogContextValue {
  const ctx = useContext(MediaCatalogContext);
  if (!ctx) {
    throw new Error('useMediaCatalog must be used inside MediaCatalogProvider');
  }
  return ctx;
}
