import type {
  AndroidMode,
  AppStatus,
  IosMode,
  MessageStatus,
  UserRole,
  VersionDownloadMode,
  VersionStatus,
} from '../types/models';

export const APP_STATUS_META: Record<AppStatus, { label: string; dotClass: string; textClass: string; bgClass: string }> = {
  available: {
    label: 'متاح',
    dotClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
    bgClass: 'bg-emerald-50',
  },
  beta: {
    label: 'تجريبي',
    dotClass: 'bg-amber-500',
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50',
  },
  coming_soon: {
    label: 'قريباً',
    dotClass: 'bg-sky-500',
    textClass: 'text-sky-800',
    bgClass: 'bg-sky-50',
  },
  paused: {
    label: 'متوقف مؤقتاً',
    dotClass: 'bg-slate-400',
    textClass: 'text-slate-700',
    bgClass: 'bg-slate-100',
  },
};

export const ANDROID_MODE_LABELS: Record<AndroidMode, string> = {
  apk: 'تحميل مباشر (APK)',
  play_store: 'متجر Google Play',
  unavailable: 'غير متاح حالياً',
};

export const IOS_MODE_LABELS: Record<IosMode, string> = {
  app_store: 'متجر App Store',
  testflight: 'نسخة TestFlight التجريبية',
  unavailable: 'غير متاح حالياً',
};

export const VERSION_MODE_LABELS: Record<VersionDownloadMode, string> = {
  apk: 'APK مباشر',
  play_store: 'Google Play',
  app_store: 'App Store',
  testflight: 'TestFlight',
  unavailable: 'غير متاح',
};

export const VERSION_STATUS_LABELS: Record<VersionStatus, string> = {
  active: 'نشط',
  archived: 'مؤرشف',
  draft: 'مسودة',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'مدير النظام',
  admin: 'مشرف تطبيقات',
  editor: 'محرر محتوى',
  viewer: 'مستخدم عادي',
};

export const MESSAGE_STATUS_LABELS: Record<MessageStatus, string> = {
  new: 'جديدة',
  read: 'مقروءة',
  replied: 'تم الرد',
  archived: 'مؤرشفة',
};

export function isSafeUrl(url: string | undefined | null): boolean {
  if (!url || url.length > 2000) return false;
  return /^https?:\/\/\S+$/i.test(url) || /^\/[^\s]*$/.test(url);
}

export function isSafeRasterDataUrl(val: string | undefined | null): boolean {
  if (!val || val.length > 450000) return false;
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val);
}

export function isSafeImageSrc(src: string | undefined | null): boolean {
  return isSafeUrl(src) || isSafeRasterDataUrl(src);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export function formatFirestoreDate(val: unknown): string {
  if (!val) return '—';
  let date: Date | null = null;
  if (typeof val === 'string') {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  } else if (typeof val === 'object' && val !== null) {
    if ('toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
      date = (val as { toDate: () => Date }).toDate();
    } else if ('seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
      date = new Date((val as { seconds: number }).seconds * 1000);
    }
  }
  if (!date) return '—';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}/${m}/${d}`;
}

export function formatFirestoreDateTime(val: unknown): string {
  if (!val) return '—';
  let date: Date | null = null;
  if (typeof val === 'string') {
    const parsed = new Date(val);
    if (!Number.isNaN(parsed.getTime())) date = parsed;
  } else if (typeof val === 'object' && val !== null) {
    if ('toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
      date = (val as { toDate: () => Date }).toDate();
    } else if ('seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
      date = new Date((val as { seconds: number }).seconds * 1000);
    }
  }
  if (!date) return '—';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}/${m}/${d} · ${hh}:${mm}`;
}

export function getTimestampMs(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'string') {
    const t = Date.parse(val);
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof val === 'object' && val !== null) {
    if ('toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
      return (val as { toMillis: () => number }).toMillis();
    }
    if ('seconds' in val && typeof (val as { seconds: number }).seconds === 'number') {
      return (val as { seconds: number }).seconds * 1000;
    }
  }
  return 0;
}

export function detectClientPlatform(): 'android' | 'ios' | 'web' | 'unknown' {
  if (typeof navigator === 'undefined') return 'unknown';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('android')) return 'android';
  if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) return 'ios';
  return 'web';
}

export function navigateTo(path: string): void {
  if (window.location.pathname === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function hasActiveAndroidDownload(app: { androidMode: AndroidMode; androidUrl?: string }): boolean {
  return app.androidMode !== 'unavailable' && isSafeUrl(app.androidUrl);
}

export function hasActiveIosDownload(app: { iosMode: IosMode; iosUrl?: string }): boolean {
  return app.iosMode !== 'unavailable' && isSafeUrl(app.iosUrl);
}
