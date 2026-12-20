import { z } from 'zod';

export type UserRole = 'super_admin' | 'admin' | 'editor' | 'viewer';
export type AppStatus = 'available' | 'beta' | 'coming_soon' | 'paused';
export type AndroidMode = 'apk' | 'play_store' | 'unavailable';
export type IosMode = 'app_store' | 'testflight' | 'unavailable';
export type VersionPlatform = 'android' | 'ios';
export type VersionDownloadMode = 'apk' | 'play_store' | 'app_store' | 'testflight' | 'unavailable';
export type VersionStatus = 'active' | 'archived' | 'draft';
export type MediaCategory = 'icon' | 'cover' | 'gallery' | 'apk' | 'other';
export type FaqScope = 'platform' | 'app';
export type MessageStatus = 'new' | 'read' | 'replied' | 'archived';
export type DownloadEventType =
  | 'page_view'
  | 'android_click'
  | 'ios_click'
  | 'apk_download_start'
  | 'store_visit';

export interface UserProfile {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppItem {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  subtitleAr?: string;
  shortDescription?: string;
  fullDescription?: string;
  category: string;
  targetAudience?: string;
  iconUrl?: string;
  coverUrl?: string;
  videoUrl?: string;
  requirements?: string;
  currentVersion?: string;
  fileSize?: string;
  lastUpdatedDate?: string;
  status: AppStatus;
  isPublished: boolean;
  isFeatured: boolean;
  isDeleted: boolean;
  sortOrder: number;
  androidMode: AndroidMode;
  androidUrl?: string;
  androidFileName?: string;
  iosMode: IosMode;
  iosUrl?: string;
  grades?: string[];
  subjects?: string[];
  features?: string[];
  platforms?: string[];
  galleryUrls?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AppVersion {
  id: string;
  appId: string;
  appNameAr: string;
  platform: VersionPlatform;
  versionNumber: string;
  downloadMode: VersionDownloadMode;
  downloadUrl?: string;
  fileSize?: string;
  releaseNotes?: string;
  publishedDate?: string;
  status: VersionStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaFile {
  id: string;
  name: string;
  category: MediaCategory;
  url: string;
  sizeLabel?: string;
  mimeType?: string;
  appId?: string;
  notes?: string;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  scope: FaqScope;
  appId?: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email?: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: unknown;
}

export interface DownloadEvent {
  id: string;
  appId: string;
  appSlug: string;
  appNameAr: string;
  eventType: DownloadEventType;
  platform: 'android' | 'ios' | 'web' | 'unknown';
  versionNumber?: string;
  createdAt?: unknown;
}

export interface SiteSettings {
  siteName: string;
  siteNameEn: string;
  tagline: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  footerAbout: string;
  seoTitle: string;
  seoDescription: string;
  facebookUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  instagramUrl: string;
  updatedAt?: unknown;
}

export interface SiteContent {
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroPhoneImageUrl?: string;
  heroPhoneTitle?: string;
  heroPhoneSubtitle?: string;
  appsSectionTitle: string;
  appsSectionSubtitle: string;
  featuresTitle: string;
  feature1Title: string;
  feature1Desc: string;
  feature2Title: string;
  feature2Desc: string;
  feature3Title: string;
  feature3Desc: string;
  feature4Title: string;
  feature4Desc: string;
  ctaTitle: string;
  ctaSubtitle: string;
  aboutTitle: string;
  aboutBody: string;
  aboutVision: string;
  aboutMission: string;
  privacyTitle: string;
  privacyBody: string;
  termsTitle: string;
  termsBody: string;
  updatedAt?: unknown;
}

export interface PhoneScreenMedia {
  dataUrl: string;
  fileName: string;
  mimeType: '' | 'image/jpeg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  updatedAt?: unknown;
}

export interface ActivityLog {
  id: string;
  actorUid: string;
  actorName: string;
  actorEmail?: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityName?: string;
  details?: string;
  createdAt?: unknown;
}

export const SLUG_REGEX = /^[a-z0-9-]+$/;

export const safeUrlSchema = z
  .string()
  .max(2000)
  .refine(
    (v) => v === '' || /^https?:\/\/\S+$/i.test(v) || /^\/[^\s]*$/.test(v),
    'يجب إدخال رابط يبدأ بـ https:// أو http:// أو مسار محلي يبدأ بـ /'
  );

export const appFormSchema = z.object({
  slug: z.string().min(2).max(80).regex(SLUG_REGEX),
  nameAr: z.string().min(2).max(120),
  nameEn: z.string().max(120),
  subtitleAr: z.string().max(180),
  shortDescription: z.string().max(360),
  fullDescription: z.string().max(4000),
  category: z.string().min(2).max(60),
  targetAudience: z.string().max(180),
  iconUrl: safeUrlSchema,
  coverUrl: safeUrlSchema,
  videoUrl: safeUrlSchema,
  requirements: z.string().max(800),
  currentVersion: z.string().max(40),
  fileSize: z.string().max(40),
  lastUpdatedDate: z.string().max(40),
  status: z.enum(['available', 'beta', 'coming_soon', 'paused']),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  androidMode: z.enum(['apk', 'play_store', 'unavailable']),
  androidUrl: safeUrlSchema,
  androidFileName: z.string().max(160),
  iosMode: z.enum(['app_store', 'testflight', 'unavailable']),
  iosUrl: safeUrlSchema,
  grades: z.array(z.string().max(100)).max(10),
  subjects: z.array(z.string().max(100)).max(12),
  features: z.array(z.string().max(240)).max(20),
  platforms: z.array(z.string().max(40)).max(4),
  galleryUrls: z.array(safeUrlSchema).max(12),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'يرجى كتابة الاسم').max(120),
  email: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === '' || z.string().email().safeParse(v).success, 'البريد الإلكتروني غير صحيح'),
  subject: z.string().trim().min(2, 'يرجى كتابة الموضوع').max(180),
  message: z.string().trim().min(5, 'يرجى كتابة رسالة واضحة (5 أحرف على الأقل)').max(3000),
});
