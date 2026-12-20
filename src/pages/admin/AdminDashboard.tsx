import { useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  ActivityIcon,
  AppWindowIcon,
  BarChartIcon,
  CheckCircleIcon,
  CloseIcon,
  DatabaseIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  FolderDownIcon,
  GitBranchIcon,
  HelpCircleIcon,
  HomeIcon,
  ImageIcon,
  LayoutGridIcon,
  LogOutIcon,
  MailIcon,
  MenuIcon,
  SettingsIcon,
  ShieldAlertIcon,
  UsersIcon,
} from '../../components/Icons';
import type { AppIconComponent } from '../../components/Icons';
import { auth, googleProvider } from '../../lib/firebase';
import {
  fetchActivityLogsAdmin,
  fetchAllAppsAdmin,
  fetchAllFaqsAdmin,
  fetchAllVersionsAdmin,
  fetchContactMessagesAdmin,
  fetchDownloadEventsAdmin,
  fetchMediaFilesAdmin,
  fetchUsersAdmin,
  seedInitialDatabase,
  syncUserProfile,
} from '../../lib/api';
import type {
  ActivityLog,
  AppItem,
  AppVersion,
  ContactMessage,
  DownloadEvent,
  FaqItem,
  MediaFile,
  PhoneScreenMedia,
  SiteContent,
  SiteSettings,
  UserProfile,
} from '../../types/models';
import {
  APP_STATUS_META,
  formatFirestoreDate,
  formatFirestoreDateTime,
  navigateTo,
  ROLE_LABELS,
} from '../../lib/utils';
import { AltafawqLogo } from '../../components/AltafawqLogo';
import { AppIconFrame } from '../../components/AppIconFrame';
import { AppsManager } from './AppsManager';
import { MediaManager, VersionsManager } from './VersionsAndMediaManager';
import {
  ActivityLogsManager,
  AnalyticsManager,
  CmsPagesManager,
  FaqsManager,
  MessagesManager,
  SettingsManager,
  UsersManager,
} from './ContentAndOpsManager';

type AdminTab =
  | 'overview'
  | 'apps'
  | 'versions'
  | 'files'
  | 'gallery'
  | 'pages'
  | 'faqs'
  | 'messages'
  | 'analytics'
  | 'users'
  | 'logs'
  | 'settings';

const SIDEBAR_ITEMS: { key: AdminTab; label: string; icon: AppIconComponent }[] = [
  { key: 'overview', label: 'الرئيسية', icon: HomeIcon },
  { key: 'apps', label: 'إدارة التطبيقات', icon: AppWindowIcon },
  { key: 'versions', label: 'إصدارات التطبيقات', icon: GitBranchIcon },
  { key: 'files', label: 'ملفات التحميل', icon: FolderDownIcon },
  { key: 'gallery', label: 'معرض الصور', icon: ImageIcon },
  { key: 'pages', label: 'إدارة صفحات الموقع', icon: FileTextIcon },
  { key: 'faqs', label: 'الأسئلة الشائعة', icon: HelpCircleIcon },
  { key: 'messages', label: 'رسائل التواصل', icon: MailIcon },
  { key: 'analytics', label: 'إحصائيات التحميل', icon: BarChartIcon },
  { key: 'users', label: 'إدارة المستخدمين', icon: UsersIcon },
  { key: 'logs', label: 'سجل النشاطات', icon: ActivityIcon },
  { key: 'settings', label: 'إعدادات الموقع', icon: SettingsIcon },
];

interface AdminDashboardProps {
  authUser: User | null;
  authReady: boolean;
  settings: SiteSettings;
  content: SiteContent;
  phoneScreen?: PhoneScreenMedia | null;
  onPublicDataChanged: () => Promise<void>;
}

export function AdminDashboard({
  authUser,
  authReady,
  settings,
  content,
  phoneScreen,
  onPublicDataChanged,
}: AdminDashboardProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [apps, setApps] = useState<AppItem[]>([]);
  const [versions, setVersions] = useState<AppVersion[]>([]);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [events, setEvents] = useState<DownloadEvent[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState('');

  const isStaff =
    profile && profile.active && ['super_admin', 'admin', 'editor'].includes(profile.role);

  const loadAdminData = useCallback(async (userProf: UserProfile) => {
    const canListUsers = ['super_admin', 'admin'].includes(userProf.role);
    const [a, v, m, f, msg, ev, lg] = await Promise.all([
      fetchAllAppsAdmin(),
      fetchAllVersionsAdmin(),
      fetchMediaFilesAdmin(),
      fetchAllFaqsAdmin(),
      fetchContactMessagesAdmin(),
      fetchDownloadEventsAdmin(),
      fetchActivityLogsAdmin(),
    ]);
    setApps(a);
    setVersions(v);
    setMediaFiles(m);
    setFaqs(f);
    setMessages(msg);
    setEvents(ev);
    setLogs(lg);
    if (canListUsers) {
      const u = await fetchUsersAdmin();
      setUsers(u);
    }
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!authUser) {
      setProfile(null);
      return;
    }
    setProfileLoading(true);
    syncUserProfile(authUser)
      .then(async (prof) => {
        setProfile(prof);
        if (prof.active && ['super_admin', 'admin', 'editor'].includes(prof.role)) {
          await loadAdminData(prof);
        }
      })
      .catch((err) => {
        console.error(err);
        setAuthError('تعذر التحقق من صلاحيات الحساب.');
      })
      .finally(() => setProfileLoading(false));
  }, [authReady, authUser, loadAdminData]);

  const handleRefresh = async () => {
    if (profile && isStaff) {
      await loadAdminData(profile);
    }
    await onPublicDataChanged();
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('تعذر إتمام تسجيل الدخول. تأكد من السماح بالنوافذ المنبثقة وحاول مرة أخرى.');
    }
  };

  const handleSeed = async () => {
    if (!profile) return;
    setSeeding(true);
    setSeedNotice('');
    try {
      const res = await seedInitialDatabase(profile);
      setSeedNotice(
        `تمت التهيئة بنجاح: تطبيق التفوق العلمي (${res.seededApp ? 'أُضيف' : 'موجود مسبقاً'}) · أسئلة شائعة مضافة: ${res.seededFaqs}`
      );
      await handleRefresh();
    } catch {
      setSeedNotice('تعذر تنفيذ التهيئة الأولية. تحقق من الصلاحيات.');
    } finally {
      setSeeding(false);
    }
  };

  // Loading State
  if (!authReady || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] text-[#15366B] font-semibold">
        جارٍ التحقق من جلسة الإدارة...
      </div>
    );
  }

  // Unauthenticated Login Gate
  if (!authUser || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] p-6" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE6F3] p-8 sm:p-10 soft-panel-shadow text-center">
          <div className="flex justify-center mb-6">
            <AltafawqLogo showTagline />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#15366B]">
            لوحة التحكم الإدارية
          </h1>
          <p className="mt-2 text-sm text-[#4B607C] leading-relaxed">
            سجّل الدخول بحساب Google المصرّح له للوصول إلى إدارة التطبيقات والإصدارات والمحتوى والإحصائيات.
          </p>

          {authError && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-7 w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors shadow-md cursor-pointer"
          >
            تسجيل الدخول باستخدام Google
          </button>

          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="mt-4 w-full px-5 py-2.5 rounded-xl border border-[#DCE6F3] text-sm font-semibold text-[#4B607C] hover:bg-[#F5F8FC] cursor-pointer"
          >
            العودة إلى الموقع العام
          </button>
        </div>
      </div>
    );
  }

  // Unauthorized Viewer Gate
  if (!isStaff) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] p-6" dir="rtl">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE6F3] p-8 text-center soft-panel-shadow">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlertIcon className="w-7 h-7" />
          </div>
          <h1 className="font-display text-xl font-extrabold text-[#15366B]">
            لا تملك صلاحية الدخول للإدارة
          </h1>
          <p className="mt-2 text-sm text-[#4B607C] leading-relaxed">
            تم تسجيل دخولك بالحساب <span dir="ltr" className="font-semibold">{profile.email}</span>، ولكن دورك الحالي هو «{ROLE_LABELS[profile.role]}». يرجى التواصل مع مدير النظام لمنحك صلاحية الإدارة.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => navigateTo('/')}
              className="w-full px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold cursor-pointer"
            >
              العودة إلى الموقع العام
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="w-full px-5 py-2.5 rounded-xl border border-[#DCE6F3] text-sm font-semibold text-[#4B607C] cursor-pointer"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  const publishedAppsCount = apps.filter((a) => a.isPublished).length;
  const betaAppsCount = apps.filter((a) => a.status === 'beta').length;
  const comingSoonCount = apps.filter((a) => a.status === 'coming_soon').length;
  const downloadClicks = events.filter((e) =>
    ['android_click', 'ios_click', 'apk_download_start', 'store_visit'].includes(e.eventType)
  );
  const androidClicksCount = events.filter(
    (e) => e.platform === 'android' && e.eventType !== 'page_view'
  ).length;
  const iosClicksCount = events.filter(
    (e) => e.platform === 'ios' && e.eventType !== 'page_view'
  ).length;

  const currentTabMeta = SIDEBAR_ITEMS.find((i) => i.key === activeTab) || SIDEBAR_ITEMS[0];
  const CurrentIcon = currentTabMeta.icon;

  return (
    <div className="min-h-screen flex bg-[#F5F8FC] text-[#192B45]" dir="rtl">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F2852]/45 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Deep Navy Admin Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 right-0 z-50 h-screen w-64 shrink-0 bg-[#15366B] text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        {/* User Profile Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-white/25 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#2166C1] flex items-center justify-center font-bold text-sm shrink-0">
                {profile.displayName.slice(0, 1)}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{profile.displayName}</div>
              <div className="text-[11px] text-sky-200/85 truncate">{ROLE_LABELS[profile.role]}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer text-right ${
                  active
                    ? 'bg-[#2166C1] text-white shadow-sm'
                    : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-white/10 space-y-1">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-sky-100/90 hover:bg-white/10 cursor-pointer"
          >
            <ExternalLinkIcon className="w-4 h-4" />
            <span>عرض الموقع</span>
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-sky-100/90 hover:bg-red-500/20 cursor-pointer"
          >
            <LogOutIcon className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header Bar */}
        <header className="h-[68px] bg-white border-b border-[#E3ECF6] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl bg-[#15366B] text-white flex items-center justify-center cursor-pointer"
              aria-label="القائمة"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <CurrentIcon className="w-5 h-5 text-[#2166C1]" />
              <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#15366B] whitespace-nowrap">
                {activeTab === 'overview' ? 'لوحة التحكم الرئيسية' : currentTabMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {apps.length === 0 && ['super_admin', 'admin'].includes(profile.role) && (
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2166C1] text-white text-xs sm:text-sm font-bold hover:bg-[#15366B] cursor-pointer disabled:opacity-60"
              >
                <DatabaseIcon className="w-4 h-4" />
                <span>{seeding ? 'جارٍ التهيئة...' : 'تهيئة التطبيق الأول'}</span>
              </button>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-6xl w-full mx-auto space-y-6">
          {seedNotice && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              {seedNotice}
            </div>
          )}

          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 3 Primary Pastel KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div className="rounded-2xl bg-[#E7F4FE] border border-[#CFE6FA] p-6 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#15366B]">إجمالي التطبيقات</div>
                    <div className="mt-2 font-display text-4xl font-extrabold text-[#15366B] tabular-nums">
                      {apps.length}
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#38BDF8]/25 text-[#0284C7] flex items-center justify-center">
                    <LayoutGridIcon className="w-6 h-6" />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#E8F8F0] border border-[#CBEEDB] p-6 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#15366B]">التطبيقات المنشورة</div>
                    <div className="mt-2 font-display text-4xl font-extrabold text-[#15366B] tabular-nums">
                      {publishedAppsCount}
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#22C55E]/20 text-emerald-600 flex items-center justify-center">
                    <CheckCircleIcon className="w-6 h-6" />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F2ECFE] border border-[#E1D4FC] p-6 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-[#15366B]">إجمالي نقرات التحميل</div>
                    <div className="mt-2 font-display text-4xl font-extrabold text-[#6D28D9] tabular-nums">
                      {downloadClicks.length}
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#8B5CF6]/20 text-violet-600 flex items-center justify-center">
                    <DownloadIcon className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Secondary Real Counters Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-[#DCE6F3] p-4">
                  <div className="text-xs text-[#5B708E]">التطبيقات التجريبية</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#15366B] tabular-nums">{betaAppsCount}</div>
                </div>
                <div className="bg-white rounded-2xl border border-[#DCE6F3] p-4">
                  <div className="text-xs text-[#5B708E]">التطبيقات القادمة</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#15366B] tabular-nums">{comingSoonCount}</div>
                </div>
                <div className="bg-white rounded-2xl border border-[#DCE6F3] p-4">
                  <div className="text-xs text-[#5B708E]">تحميلات Android</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#15366B] tabular-nums">{androidClicksCount}</div>
                </div>
                <div className="bg-white rounded-2xl border border-[#DCE6F3] p-4">
                  <div className="text-xs text-[#5B708E]">زيارات روابط iOS</div>
                  <div className="mt-1 text-2xl font-extrabold text-[#15366B] tabular-nums">{iosClicksCount}</div>
                </div>
              </div>

              {/* Bottom Split: Latest Added Apps & Latest Download Events */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-base font-extrabold text-[#15366B]">
                      أحدث التطبيقات المضافة
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('apps')}
                      className="text-xs font-bold text-[#2166C1] hover:underline cursor-pointer"
                    >
                      إدارة الكل
                    </button>
                  </div>

                  {apps.length === 0 ? (
                    <div className="py-10 text-center space-y-3">
                      <p className="text-sm text-[#5B708E]">لا توجد بيانات حالياً</p>
                      {['super_admin', 'admin'].includes(profile.role) && (
                        <button
                          type="button"
                          onClick={handleSeed}
                          disabled={seeding}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#15366B] text-white text-xs font-bold hover:bg-[#2166C1] cursor-pointer"
                        >
                          <DatabaseIcon className="w-3.5 h-3.5" />
                          إضافة البيانات الأولية (التفوق العلمي)
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="divide-y divide-[#EDF2F9]">
                      {apps.slice(0, 5).map((app) => (
                        <div key={app.id} className="py-3 flex items-center gap-3.5">
                          <AppIconFrame src={app.iconUrl} alt={app.nameAr} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sm text-[#15366B] truncate">{app.nameAr}</div>
                            <div className="text-xs text-[#5B708E]">
                              {APP_STATUS_META[app.status].label} ·{' '}
                              <span className="tabular-nums">
                                {app.lastUpdatedDate || formatFirestoreDate(app.updatedAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-base font-extrabold text-[#15366B]">
                      أحدث عمليات التنزيل
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('analytics')}
                      className="text-xs font-bold text-[#2166C1] hover:underline cursor-pointer"
                    >
                      عرض الإحصائيات
                    </button>
                  </div>

                  {downloadClicks.length === 0 ? (
                    <div className="py-12 text-center text-sm text-[#5B708E]">
                      لا توجد بيانات حالياً
                    </div>
                  ) : (
                    <div className="divide-y divide-[#EDF2F9]">
                      {downloadClicks.slice(0, 6).map((ev) => (
                        <div key={ev.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="font-bold text-[#15366B]">{ev.appNameAr}</div>
                            <div className="text-[#5B708E]">{ev.platform} · {ev.eventType}</div>
                          </div>
                          <span className="text-[#5B708E] tabular-nums whitespace-nowrap">
                            {formatFirestoreDateTime(ev.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'apps' && (
            <AppsManager apps={apps} profile={profile} onRefresh={handleRefresh} />
          )}

          {activeTab === 'versions' && (
            <VersionsManager apps={apps} versions={versions} profile={profile} onRefresh={handleRefresh} />
          )}

          {activeTab === 'files' && (
            <MediaManager key="files" mode="files" files={mediaFiles} apps={apps} profile={profile} onRefresh={handleRefresh} />
          )}

          {activeTab === 'gallery' && (
            <MediaManager key="gallery" mode="gallery" files={mediaFiles} apps={apps} profile={profile} onRefresh={handleRefresh} />
          )}

          {activeTab === 'pages' && (
            <CmsPagesManager
              content={content}
              phoneScreen={phoneScreen}
              profile={profile}
              onSaved={handleRefresh}
            />
          )}

          {activeTab === 'faqs' && (
            <FaqsManager faqs={faqs} apps={apps} profile={profile} onRefresh={handleRefresh} />
          )}

          {activeTab === 'messages' && (
            <MessagesManager messages={messages} profile={profile} onRefresh={handleRefresh} />
          )}

          {activeTab === 'analytics' && <AnalyticsManager events={events} apps={apps} />}

          {activeTab === 'users' && (
            <UsersManager users={users} profile={profile} onRefresh={handleRefresh} />
          )}

          {activeTab === 'logs' && <ActivityLogsManager logs={logs} />}

          {activeTab === 'settings' && (
            <SettingsManager
              settings={settings}
              profile={profile}
              dataCounts={{
                downloadEvents: events.length,
                contactMessages: messages.length,
                appVersions: versions.length,
                mediaFiles: mediaFiles.length,
                faqs: faqs.length,
                apps: apps.length,
              }}
              onSaved={handleRefresh}
            />
          )}
        </main>
      </div>
    </div>
  );
}
