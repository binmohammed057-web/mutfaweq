import { useEffect, useState } from 'react';
import {
  CalendarIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  CloseIcon,
  DownloadIcon,
  GitBranchIcon,
  HardDriveIcon,
  PlayIcon,
  SmartphoneIcon,
} from '../components/Icons';
import type { AppItem, AppVersion, FaqItem } from '../types/models';
import { ASSET_PATHS } from '../lib/defaults';
import { fetchActiveVersionsForApp, recordDownloadEvent } from '../lib/api';
import {
  ANDROID_MODE_LABELS,
  APP_STATUS_META,
  detectClientPlatform,
  hasActiveAndroidDownload,
  hasActiveIosDownload,
  IOS_MODE_LABELS,
  isSafeUrl,
  navigateTo,
  VERSION_MODE_LABELS,
} from '../lib/utils';
import { AppIconFrame } from '../components/AppIconFrame';
import { PhoneShowcase } from '../components/PhoneShowcase';

interface AppDetailPageProps {
  app: AppItem;
  faqs: FaqItem[];
}

export function AppDetailPage({ app, faqs }: AppDetailPageProps) {
  const [versions, setVersions] = useState<AppVersion[]>([]);
  const [videoOpen, setVideoOpen] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const appFaqs = faqs.filter((f) => f.scope === 'app' && (!f.appId || f.appId === app.id || f.appId === app.slug));
  const statusMeta = APP_STATUS_META[app.status];
  const androidReady = hasActiveAndroidDownload(app);
  const iosReady = hasActiveIosDownload(app);

  useEffect(() => {
    document.title = `${app.nameAr} | التفوق – ALTAFAWQ`;
    void recordDownloadEvent({
      appId: app.id,
      appSlug: app.slug,
      appNameAr: app.nameAr,
      eventType: 'page_view',
      platform: detectClientPlatform(),
      versionNumber: app.currentVersion || '',
    });
    fetchActiveVersionsForApp(app.id).then(setVersions);
  }, [app.id, app.slug, app.nameAr, app.currentVersion]);

  const handleAndroidClick = () => {
    void recordDownloadEvent({
      appId: app.id,
      appSlug: app.slug,
      appNameAr: app.nameAr,
      eventType: app.androidMode === 'apk' && androidReady ? 'apk_download_start' : 'android_click',
      platform: 'android',
      versionNumber: app.currentVersion || '',
    });
    if (androidReady && app.androidMode === 'play_store') {
      void recordDownloadEvent({
        appId: app.id,
        appSlug: app.slug,
        appNameAr: app.nameAr,
        eventType: 'store_visit',
        platform: 'android',
        versionNumber: app.currentVersion || '',
      });
    }
  };

  const handleIosClick = () => {
    void recordDownloadEvent({
      appId: app.id,
      appSlug: app.slug,
      appNameAr: app.nameAr,
      eventType: iosReady ? 'store_visit' : 'ios_click',
      platform: 'ios',
      versionNumber: app.currentVersion || '',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-[#556B8A] mb-8" aria-label="مسار التنقل">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="hover:text-[#15366B]"
        >
          الرئيسية
        </a>
        <ChevronLeftIcon className="w-3.5 h-3.5" />
        <a
          href="/apps"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/apps');
          }}
          className="hover:text-[#15366B]"
        >
          التطبيقات
        </a>
        <ChevronLeftIcon className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#15366B]">{app.nameAr}</span>
      </nav>

      {/* Main App Detail Hero Card */}
      <section className="bg-white rounded-[32px] border border-[#DCE6F3] p-6 sm:p-10 soft-panel-shadow">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* App Identity, Specs, & Platform Buttons */}
          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-right">
              <AppIconFrame src={app.iconUrl} alt={app.nameAr} size="xl" />
              <div className="flex-1">
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#15366B]">
                  {app.nameAr}
                </h1>
                {app.subtitleAr && (
                  <p className="text-base font-semibold text-[#2166C1] mt-1">
                    {app.subtitleAr}
                  </p>
                )}
                <p className="mt-3 text-sm sm:text-base text-[#3D5370] leading-relaxed">
                  {app.shortDescription}
                </p>

                {/* Unboxed Metadata Line */}
                <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#4B607C]">
                  <span>{app.category}</span>
                  {app.targetAudience && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{app.targetAudience}</span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className={`font-bold ${statusMeta.textClass}`}>{statusMeta.label}</span>
                </div>
              </div>
            </div>

            {/* 4 Clean Spec Tiles (Tabular Numerals) */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6] p-4 text-center">
                <SmartphoneIcon className="w-5 h-5 text-[#2166C1] mx-auto mb-1.5" />
                <div className="text-[11px] text-[#5B708E]">المنصات</div>
                <div className="text-xs sm:text-sm font-bold text-[#15366B] mt-0.5" dir="ltr">
                  {(app.platforms && app.platforms.length > 0 ? app.platforms : ['Android', 'iOS']).join(' · ')}
                </div>
              </div>
              <div className="rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6] p-4 text-center">
                <GitBranchIcon className="w-5 h-5 text-[#2166C1] mx-auto mb-1.5" />
                <div className="text-[11px] text-[#5B708E]">الإصدار</div>
                <div className="text-xs sm:text-sm font-bold text-[#15366B] mt-0.5 tabular-nums">
                  {app.currentVersion || 'قيد التحديد'}
                </div>
              </div>
              <div className="rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6] p-4 text-center">
                <HardDriveIcon className="w-5 h-5 text-[#2166C1] mx-auto mb-1.5" />
                <div className="text-[11px] text-[#5B708E]">الحجم</div>
                <div className="text-xs sm:text-sm font-bold text-[#15366B] mt-0.5 tabular-nums" dir="ltr">
                  {app.fileSize || '—'}
                </div>
              </div>
              <div className="rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6] p-4 text-center">
                <CalendarIcon className="w-5 h-5 text-[#2166C1] mx-auto mb-1.5" />
                <div className="text-[11px] text-[#5B708E]">آخر تحديث</div>
                <div className="text-xs sm:text-sm font-bold text-[#15366B] mt-0.5 tabular-nums">
                  {app.lastUpdatedDate || '—'}
                </div>
              </div>
            </div>

            {/* Platform Download Buttons (honest: never fake working links!) */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {androidReady ? (
                <a
                  href={app.androidUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleAndroidClick}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors shadow-sm"
                >
                  <DownloadIcon className="w-4 h-4" />
                  <span>
                    {app.androidMode === 'apk' ? 'تحميل للأندرويد (APK)' : 'متوفر على Google Play'}
                  </span>
                </a>
              ) : (
                <a
                  href={`/apps/${app.slug}/download`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleAndroidClick();
                    navigateTo(`/apps/${app.slug}/download`);
                  }}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors"
                >
                  <DownloadIcon className="w-4 h-4" />
                  <span>Android: {ANDROID_MODE_LABELS[app.androidMode]}</span>
                </a>
              )}

              {iosReady ? (
                <a
                  href={app.iosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleIosClick}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white text-[#15366B] border border-[#2166C1]/45 text-sm font-bold hover:bg-[#F0F7FE] transition-colors"
                >
                  <SmartphoneIcon className="w-4 h-4 text-[#2166C1]" />
                  <span>{IOS_MODE_LABELS[app.iosMode]}</span>
                </a>
              ) : (
                <a
                  href={`/apps/${app.slug}/download`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleIosClick();
                    navigateTo(`/apps/${app.slug}/download`);
                  }}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#F5F8FC] text-[#4B607C] border border-[#DCE6F3] text-sm font-bold hover:bg-[#EAF2FC] transition-colors"
                >
                  <SmartphoneIcon className="w-4 h-4" />
                  <span>iOS: غير متاح حالياً</span>
                </a>
              )}
            </div>

            {!iosReady && (
              <p className="mt-3 text-xs text-[#5B708E] text-center sm:text-right">
                نسخة iOS غير متاحة حالياً، وسيتم الإعلان عنها عند توفرها.
              </p>
            )}
          </div>

          {/* Opposite Phone Preview */}
          <div className="lg:col-span-5 flex justify-center">
            <PhoneShowcase
              title={app.nameAr}
              subtitle={app.subtitleAr || app.targetAudience || ''}
            />
          </div>
        </div>
      </section>

      {/* Features & Optional Video Row */}
      <section className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div
          className={`${
            isSafeUrl(app.videoUrl) ? 'lg:col-span-6' : 'lg:col-span-12'
          } bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow`}
        >
          <h2 className="font-display text-xl font-extrabold text-[#15366B] mb-5">
            مميزات التطبيق
          </h2>
          {app.features && app.features.length > 0 ? (
            <ul
              className={
                isSafeUrl(app.videoUrl)
                  ? 'space-y-3.5'
                  : 'grid grid-cols-1 sm:grid-cols-2 gap-3.5'
              }
            >
              {app.features.map((feat, idx) => (
                <li
                  key={`${idx}-${feat}`}
                  className="flex items-start gap-3 text-sm sm:text-base text-[#192B45]"
                >
                  <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#4B607C]">
              لا توجد مميزات مفصلة مضافة لهذا التطبيق حالياً.
            </p>
          )}
        </div>

        {isSafeUrl(app.videoUrl) && (
          <div className="lg:col-span-6 relative overflow-hidden rounded-3xl border border-[#DCE6F3] min-h-[240px] bg-[#15366B] group app-card-shadow">
            <img
              src={ASSET_PATHS.videoThumb}
              alt="فيديو تعريفي بالتطبيق"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2852]/90 via-[#15366B]/45 to-transparent" />
            <div className="relative z-10 h-full flex flex-col items-center justify-center p-8 text-center text-white">
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="w-16 h-16 rounded-full bg-white/95 text-[#15366B] flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
                aria-label="مشاهدة الفيديو التعريفي"
              >
                <PlayIcon className="w-7 h-7 fill-current mr-0.5" />
              </button>
              <h3 className="mt-4 font-display text-lg font-bold">شاهد الفيديو التعريفي</h3>
              <p className="mt-1 text-xs text-sky-100/90">اضغط لعرض الفيديو المضاف للتطبيق</p>
            </div>
          </div>
        )}
      </section>

      {/* About, Grades & Subjects */}
      <section className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow">
          <h2 className="font-display text-xl font-extrabold text-[#15366B] mb-4">
            عن {app.nameAr}
          </h2>
          <p className="text-sm sm:text-base text-[#3D5370] leading-relaxed whitespace-pre-line">
            {app.fullDescription || app.shortDescription}
          </p>

          {app.requirements && (
            <div className="mt-6 pt-5 border-t border-[#E6EEF7]">
              <h3 className="text-sm font-bold text-[#15366B] mb-2">متطلبات التشغيل</h3>
              <p className="text-sm text-[#4B607C] leading-relaxed">{app.requirements}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow space-y-6">
          {app.grades && app.grades.length > 0 && (
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#15366B] mb-3">
                الصفوف المستهدفة
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {app.grades.map((grade, idx) => (
                  <div
                    key={`${idx}-${grade}`}
                    className="px-4 py-3 rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6] text-sm font-semibold text-[#15366B]"
                  >
                    {grade}
                  </div>
                ))}
              </div>
            </div>
          )}

          {app.subjects && app.subjects.length > 0 && (
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#15366B] mb-3">
                المواد الدراسية
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                {app.subjects.map((subject, idx) => (
                  <div
                    key={`${idx}-${subject}`}
                    className="px-4 py-3 rounded-2xl bg-[#EEF6FE] border border-[#D9E9FB] text-sm font-bold text-[#15366B] text-center"
                  >
                    {subject}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Gallery (if valid URLs are provided) */}
      {app.galleryUrls && app.galleryUrls.filter(isSafeUrl).length > 0 && (
        <section className="mt-8 bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow">
          <h2 className="font-display text-xl font-extrabold text-[#15366B] mb-5">
            صور واجهات التطبيق
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {app.galleryUrls.filter(isSafeUrl).map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="rounded-2xl overflow-hidden border border-[#E3ECF6] bg-[#F5F8FC] aspect-[4/3]"
              >
                <img
                  src={url}
                  alt={`لقطة من ${app.nameAr} ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Active Releases Table */}
      <section className="mt-8 bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="font-display text-xl font-extrabold text-[#15366B]">الإصدارات المعتمدة</h2>
          <a
            href={`/apps/${app.slug}/download`}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(`/apps/${app.slug}/download`);
            }}
            className="text-sm font-bold text-[#2166C1] hover:text-[#15366B]"
          >
            فتح صفحة التحميل الكاملة
          </a>
        </div>

        {versions.length === 0 ? (
          <p className="text-sm text-[#4B607C] py-6 text-center bg-[#F5F8FC] rounded-2xl">
            لم تُنشر إصدارات رسمية مسجلة في جدول الإصدارات بعد.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead>
                <tr className="border-b border-[#E3ECF6] text-[#556B8A]">
                  <th className="py-3 px-3 font-semibold">النظام</th>
                  <th className="py-3 px-3 font-semibold">الإصدار</th>
                  <th className="py-3 px-3 font-semibold">طريقة التوزيع</th>
                  <th className="py-3 px-3 font-semibold">الحجم</th>
                  <th className="py-3 px-3 font-semibold">تاريخ النشر</th>
                  <th className="py-3 px-3 font-semibold">التحميل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F9]">
                {versions.map((ver) => (
                  <tr key={ver.id}>
                    <td className="py-3 px-3 font-semibold text-[#15366B]">
                      {ver.platform === 'android' ? 'Android' : 'iOS'}
                    </td>
                    <td className="py-3 px-3 tabular-nums">{ver.versionNumber}</td>
                    <td className="py-3 px-3">{VERSION_MODE_LABELS[ver.downloadMode]}</td>
                    <td className="py-3 px-3 tabular-nums">{ver.fileSize || '—'}</td>
                    <td className="py-3 px-3 tabular-nums">{ver.publishedDate || '—'}</td>
                    <td className="py-3 px-3">
                      {ver.downloadMode !== 'unavailable' && isSafeUrl(ver.downloadUrl) ? (
                        <a
                          href={ver.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#2166C1] hover:underline"
                        >
                          تحميل
                        </a>
                      ) : (
                        <span className="text-[#6B809D]">غير متاح</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* App-Specific FAQs */}
      {appFaqs.length > 0 && (
        <section className="mt-8 bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow">
          <h2 className="font-display text-xl font-extrabold text-[#15366B] mb-5">
            الأسئلة الشائعة حول {app.nameAr}
          </h2>
          <div className="divide-y divide-[#E6EEF7]">
            {appFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full flex items-center justify-between gap-4 text-right font-bold text-[#15366B] cursor-pointer"
                  >
                    <span>{faq.question}</span>
                    <ChevronDownIcon
                      className={`w-5 h-5 text-[#2166C1] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-[#4B607C] leading-relaxed">{faq.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Video Modal */}
      {videoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2852]/70 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#15366B]">
                الفيديو التعريفي — {app.nameAr}
              </h3>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                className="w-9 h-9 rounded-xl hover:bg-[#F5F8FC] flex items-center justify-center cursor-pointer"
                aria-label="إغلاق"
              >
                <CloseIcon className="w-5 h-5 text-[#4B607C]" />
              </button>
            </div>
            {isSafeUrl(app.videoUrl) && (
              <div className="space-y-4">
                <p className="text-sm text-[#3D5370]">
                  يمكنك فتح الفيديو التعريفي الرسمي عبر الرابط الآمن التالي:
                </p>
                <a
                  href={app.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1]"
                >
                  <PlayIcon className="w-4 h-4" />
                  فتح الفيديو
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
