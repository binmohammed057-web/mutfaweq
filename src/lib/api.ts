import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAP_SUPER_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  DEFAULT_CONTENT,
  DEFAULT_SETTINGS,
  INITIAL_APP_SEED,
  INITIAL_FAQS_SEED,
} from './defaults';
import type {
  ActivityLog,
  AppItem,
  AppVersion,
  ContactMessage,
  DownloadEvent,
  DownloadEventType,
  FaqItem,
  MediaFile,
  MessageStatus,
  PhoneScreenMedia,
  SiteContent,
  SiteSettings,
  UserProfile,
  UserRole,
} from '../types/models';
import type { User } from 'firebase/auth';

function sortByOrder<T extends { sortOrder?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

// ------------------------------------------------------------------
// Site Config (Public Read / Staff Write)
// ------------------------------------------------------------------
export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'settings'));
    if (!snap.exists()) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<SiteSettings>) };
  } catch (error) {
    console.warn('Using default settings:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function fetchSiteContent(): Promise<SiteContent> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'content'));
    if (!snap.exists()) return DEFAULT_CONTENT;
    return { ...DEFAULT_CONTENT, ...(snap.data() as Partial<SiteContent>) };
  } catch (error) {
    console.warn('Using default content:', error);
    return DEFAULT_CONTENT;
  }
}

export async function saveSiteSettings(data: Omit<SiteSettings, 'updatedAt'>): Promise<void> {
  const path = 'siteConfig/settings';
  try {
    await setDoc(doc(db, 'siteConfig', 'settings'), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSiteContent(data: Omit<SiteContent, 'updatedAt'>): Promise<void> {
  const path = 'siteConfig/content';
  try {
    await setDoc(doc(db, 'siteConfig', 'content'), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPhoneScreenMedia(): Promise<PhoneScreenMedia | null> {
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'phoneScreen'));
    if (!snap.exists()) return null;
    const data = snap.data() as PhoneScreenMedia;
    if (!data.dataUrl) return null;
    return data;
  } catch (error) {
    console.warn('No custom uploaded phone screen loaded:', error);
    return null;
  }
}

export async function savePhoneScreenMedia(
  data: Omit<PhoneScreenMedia, 'updatedAt'>
): Promise<void> {
  const path = 'siteConfig/phoneScreen';
  try {
    await setDoc(doc(db, 'siteConfig', 'phoneScreen'), {
      dataUrl: data.dataUrl,
      fileName: (data.fileName || '').slice(0, 160),
      mimeType: data.mimeType,
      sizeBytes: Math.max(0, Math.round(data.sizeBytes || 0)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ------------------------------------------------------------------
// Apps (Public Read Published / Admin CRUD)
// ------------------------------------------------------------------
export async function fetchPublishedApps(): Promise<AppItem[]> {
  const path = 'apps';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      where('isDeleted', '==', false),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppItem, 'id'>) }));
    return sortByOrder(rows);
  } catch (error) {
    console.warn('Failed to fetch published apps:', error);
    return [];
  }
}

export async function fetchAllAppsAdmin(): Promise<AppItem[]> {
  const path = 'apps';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AppItem, 'id'>) }))
      .filter((a) => !a.isDeleted);
    return sortByOrder(rows);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createApp(
  idSlug: string,
  payload: Omit<AppItem, 'id' | 'isDeleted' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const cleanId = idSlug.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  const path = `apps/${cleanId}`;
  try {
    const ref = doc(db, 'apps', cleanId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      throw new Error('يوجد تطبيق بنفس الرابط المختصر (Slug) مسبقاً.');
    }
    await setDoc(ref, {
      ...payload,
      slug: payload.slug,
      isDeleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return cleanId;
  } catch (error) {
    if (error instanceof Error && error.message.includes('بنفس الرابط المختصر')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateApp(
  appId: string,
  payload: Partial<Omit<AppItem, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `apps/${appId}`;
  try {
    await updateDoc(doc(db, 'apps', appId), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function softDeleteApp(appId: string): Promise<void> {
  const path = `apps/${appId}`;
  try {
    await updateDoc(doc(db, 'apps', appId), {
      isDeleted: true,
      isPublished: false,
      isFeatured: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ------------------------------------------------------------------
// App Versions
// ------------------------------------------------------------------
export async function fetchActiveVersionsForApp(appId: string): Promise<AppVersion[]> {
  const path = 'appVersions';
  try {
    const q = query(
      collection(db, path),
      where('appId', '==', appId),
      where('status', '==', 'active'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppVersion, 'id'>) }));
  } catch (error) {
    console.warn('Failed to fetch versions:', error);
    return [];
  }
}

export async function fetchAllVersionsAdmin(): Promise<AppVersion[]> {
  const path = 'appVersions';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AppVersion, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createVersion(
  payload: Omit<AppVersion, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const path = 'appVersions';
  try {
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateVersion(
  id: string,
  payload: Partial<Omit<AppVersion, 'id' | 'appId' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `appVersions/${id}`;
  try {
    await updateDoc(doc(db, 'appVersions', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVersion(id: string): Promise<void> {
  const path = `appVersions/${id}`;
  try {
    await deleteDoc(doc(db, 'appVersions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Media Files Registry
// ------------------------------------------------------------------
export async function fetchMediaFilesAdmin(): Promise<MediaFile[]> {
  const path = 'mediaFiles';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaFile, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createMediaFile(
  payload: Omit<MediaFile, 'id' | 'createdAt'>
): Promise<string> {
  const path = 'mediaFiles';
  try {
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMediaFile(id: string): Promise<void> {
  const path = `mediaFiles/${id}`;
  try {
    await deleteDoc(doc(db, 'mediaFiles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// FAQs
// ------------------------------------------------------------------
export async function fetchPublishedFaqs(): Promise<FaqItem[]> {
  const path = 'faqs';
  try {
    const q = query(collection(db, path), where('isPublished', '==', true), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }));
    return sortByOrder(rows);
  } catch (error) {
    console.warn('Failed to fetch FAQs:', error);
    return [];
  }
}

export async function fetchAllFaqsAdmin(): Promise<FaqItem[]> {
  const path = 'faqs';
  try {
    const q = query(collection(db, path), limit(150));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }));
    return sortByOrder(rows);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFaq(
  payload: Omit<FaqItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const path = 'faqs';
  try {
    const ref = await addDoc(collection(db, path), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFaq(
  id: string,
  payload: Partial<Omit<FaqItem, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `faqs/${id}`;
  try {
    await updateDoc(doc(db, 'faqs', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFaq(id: string): Promise<void> {
  const path = `faqs/${id}`;
  try {
    await deleteDoc(doc(db, 'faqs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Contact Messages
// ------------------------------------------------------------------
export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const path = 'contactMessages';
  try {
    await addDoc(collection(db, path), {
      name: payload.name,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchContactMessagesAdmin(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactMessageStatus(id: string, status: MessageStatus): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await updateDoc(doc(db, 'contactMessages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(id: string): Promise<void> {
  const path = `contactMessages/${id}`;
  try {
    await deleteDoc(doc(db, 'contactMessages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ------------------------------------------------------------------
// Download & View Telemetry Events
// ------------------------------------------------------------------
export async function recordDownloadEvent(payload: {
  appId: string;
  appSlug: string;
  appNameAr: string;
  eventType: DownloadEventType;
  platform: 'android' | 'ios' | 'web' | 'unknown';
  versionNumber?: string;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'downloadEvents'), {
      appId: payload.appId,
      appSlug: payload.appSlug,
      appNameAr: payload.appNameAr,
      eventType: payload.eventType,
      platform: payload.platform,
      versionNumber: payload.versionNumber || '',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Analytics event skipped:', error);
  }
}

export async function fetchDownloadEventsAdmin(): Promise<DownloadEvent[]> {
  const path = 'downloadEvents';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<DownloadEvent, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ------------------------------------------------------------------
// Users & RBAC
// ------------------------------------------------------------------
export async function syncUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    const isBootstrap =
      user.emailVerified && user.email?.toLowerCase() === BOOTSTRAP_SUPER_ADMIN_EMAIL.toLowerCase();

    if (!snap.exists()) {
      const role: UserRole = isBootstrap ? 'super_admin' : 'viewer';
      await setDoc(ref, {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || user.email?.split('@')[0] || 'مستخدم',
        photoURL: user.photoURL || '',
        role,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const created = await getDoc(ref);
      return { id: created.id, ...(created.data() as Omit<UserProfile, 'id'>) };
    }

    const existing = snap.data() as Omit<UserProfile, 'id'>;
    if (existing.displayName !== (user.displayName || existing.displayName) || existing.photoURL !== (user.photoURL || existing.photoURL)) {
      await updateDoc(ref, {
        displayName: user.displayName || existing.displayName,
        photoURL: user.photoURL || existing.photoURL || '',
        updatedAt: serverTimestamp(),
      });
    }
    return {
      id: snap.id,
      ...existing,
      role: isBootstrap ? 'super_admin' : existing.role,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUsersAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserProfile, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserRoleAdmin(
  uid: string,
  role: UserRole,
  active: boolean
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ------------------------------------------------------------------
// Activity Audit Logs
// ------------------------------------------------------------------
export async function logActivity(
  profile: UserProfile,
  action: string,
  entityType: string,
  entityName: string,
  details: string
): Promise<void> {
  try {
    await addDoc(collection(db, 'activityLogs'), {
      actorUid: profile.uid,
      actorName: profile.displayName,
      actorEmail: profile.email || '',
      actorRole: profile.role,
      action,
      entityType,
      entityName: entityName.slice(0, 160),
      details: details.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Activity log skipped:', error);
  }
}

export async function fetchActivityLogsAdmin(): Promise<ActivityLog[]> {
  const path = 'activityLogs';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ------------------------------------------------------------------
// Explicit Admin-Triggered Idempotent Seed (Single Initial App Only)
// ------------------------------------------------------------------
export async function seedInitialDatabase(profile: UserProfile): Promise<{ seededApp: boolean; seededFaqs: number }> {
  let seededApp = false;
  let seededFaqs = 0;

  const appRef = doc(db, 'apps', 'altafawq-science');
  const appSnap = await getDoc(appRef);
  if (!appSnap.exists()) {
    await setDoc(appRef, {
      ...INITIAL_APP_SEED,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    seededApp = true;
  }

  const contentRef = doc(db, 'siteConfig', 'content');
  const contentSnap = await getDoc(contentRef);
  if (!contentSnap.exists()) {
    await setDoc(contentRef, {
      ...DEFAULT_CONTENT,
      updatedAt: serverTimestamp(),
    });
  }

  const settingsRef = doc(db, 'siteConfig', 'settings');
  const settingsSnap = await getDoc(settingsRef);
  if (!settingsSnap.exists() && profile.role === 'super_admin') {
    await setDoc(settingsRef, {
      ...DEFAULT_SETTINGS,
      updatedAt: serverTimestamp(),
    });
  }

  const existingFaqs = await getDocs(query(collection(db, 'faqs'), limit(1)));
  if (existingFaqs.empty) {
    for (const faq of INITIAL_FAQS_SEED) {
      await addDoc(collection(db, 'faqs'), {
        ...faq,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      seededFaqs += 1;
    }
  }

  await logActivity(
    profile,
    'تهيئة البيانات الأولية',
    'النظام',
    'altafawq-science',
    `تطبيق مضاف: ${seededApp ? 'نعم' : 'موجود مسبقاً'} · أسئلة مضافة: ${seededFaqs}`
  );

  return { seededApp, seededFaqs };
}

// ------------------------------------------------------------------
// Super Admin Production Reset (Clear selected collections in batches)
// ------------------------------------------------------------------
export interface ResetDataOptions {
  downloadEvents: boolean;
  contactMessages: boolean;
  appVersions: boolean;
  mediaFiles: boolean;
  faqs: boolean;
  apps: boolean;
}

const MAX_DELETE_ROUNDS = 5;
const BATCH_CHUNK_SIZE = 400;

async function deleteCollectionBatched(collectionName: string): Promise<number> {
  let deleted = 0;
  for (let round = 0; round < MAX_DELETE_ROUNDS; round += 1) {
    const snap = await getDocs(query(collection(db, collectionName), limit(BATCH_CHUNK_SIZE)));
    if (snap.empty) break;
    const batch = writeBatch(db);
    snap.docs.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
    deleted += snap.docs.length;
    if (snap.docs.length < BATCH_CHUNK_SIZE) break;
  }
  return deleted;
}

export async function resetDashboardData(
  options: ResetDataOptions,
  profile: UserProfile
): Promise<Record<keyof ResetDataOptions, number>> {
  const counts: Record<keyof ResetDataOptions, number> = {
    downloadEvents: 0,
    contactMessages: 0,
    appVersions: 0,
    mediaFiles: 0,
    faqs: 0,
    apps: 0,
  };

  const keys: (keyof ResetDataOptions)[] = [
    'downloadEvents',
    'contactMessages',
    'appVersions',
    'mediaFiles',
    'faqs',
    'apps',
  ];

  for (const key of keys) {
    if (!options[key]) continue;
    try {
      counts[key] = await deleteCollectionBatched(key);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, key);
    }
  }

  const summaryParts = keys
    .filter((k) => options[k])
    .map((k) => `${k}: ${counts[k]}`);

  if (summaryParts.length > 0) {
    await logActivity(
      profile,
      'تصفير بيانات لوحة التحكم',
      'النظام',
      'جاهزية الإطلاق',
      summaryParts.join(' · ')
    );
  }

  return counts;
}

