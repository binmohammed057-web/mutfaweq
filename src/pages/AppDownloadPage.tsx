import { useEffect, useState } from 'react';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  DownloadIcon,
  ExternalLinkIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
} from '../components/Icons';
import type { AppItem, AppVersion } from '../types/models';
import { fetchActiveVersionsForApp, recordDownloadEvent } from '../lib/api';
import {
  ANDROID_MODE_LABELS,
  hasActiveAndroidDownload,
  hasActiveIosDownload,
  IOS_MODE_LABELS,
  isSafeUrl,
  navigateTo,
} from '../lib/utils';
import { AppIconFrame } from '../components/AppIconFrame';

interface AppDownloadPageProps {
  app: AppItem;
}

export function AppDownloadPage({ app }: AppDownloadPageProps) {
  const [versions, setVersions] = useState<AppVersion[]>([]);

  const androidReady = hasActiveAndroidDownload(app);
  const iosReady = hasActiveIosDownload(app);

  useEffect(() => {
    document.title = `تحميل ${app.nameAr} | التفوق`;
    fetchActiveVersionsForApp(app.id).then(setVersions);
  }, [app.id, app.nameAr]);

  const handleAndroidDownload = () => {
    if (!androidReady) return;
    void recordDownloadEvent({
      appId: app.id,
      appSlug: app.slug,
      appNameAr: app.nameAr,
      eventType: app.androidMode === 'apk' ? 'apk_download_start' : 'store_visit',
      platform: 'android',
      versionNumber: app.currentVersion || '',
    });
  };

  const handleIosDownload = () => {
    if (!iosReady) return;
    void recordDownloadEvent({
      appId: app.id,
      appSlug: app.slug,
      appNameAr: app.nameAr,
      eventType: 'store_visit',
      platform: 'ios',
      versionNumber: app.currentVersion || '',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-[#556B8A] mb-8">
        <a href="/" onClick={(e) => { e.preventDefault(); navigateTo('/'); }} className="hover:text-[#15366B]">
          الرئيسية
        </a>
        <ChevronLeftIcon className="w-3.5 h-3.5" />
        <a href="/apps" onClick={(e) => { e.preventDefault(); navigateTo('/apps'); }} className="hover:text-[#15366B]">
          التطبيقات
        </a>
        <ChevronLeftIcon className="w-3.5 h-3.5" />
        <a
          href={`/apps/${app.slug}`}
          onClick={(e) => { e.preventDefault(); navigateTo(`/apps/${app.slug}`); }}
          className="hover:text-[#15366B]"
        >
          {app.nameAr}
        </a>
        <ChevronLeftIcon className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#15366B]">التحميل</span>
      </nav>

      {/* Header Summary */}
      <div className="bg-white rounded-[32px] border border-[#DCE6F3] p-6 sm:p-10 soft-panel-shadow mb-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-right">
          <AppIconFrame src={app.iconUrl} alt={app.nameAr} size="lg" />
          <div className="flex-1">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#15366B]">
              تحميل {app.nameAr}
            </h1>
            <p className="mt-1.5 text-sm text-[#4B607C]">
              {app.subtitleAr || app.shortDescription}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs sm:text-sm text-[#4B607C]">
              <span>
                الإصدار الحالي:{' '}
                <strong className="text-[#15366B] tabular-nums">{app.currentVersion || 'لم يُحدد بعد'}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                الحجم:{' '}
                <strong className="text-[#15366B] tabular-nums">{app.fileSize || '—'}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                آخر تحديث:{' '}
                <strong className="text-[#15366B] tabular-nums">{app.lastUpdatedDate || '—'}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Platform Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Android Card */}
        <section className="bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#E8F6EE] text-emerald-700 flex items-center justify-center">
                <DownloadIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#15366B]">Android</h2>
                <p className="text-xs text-[#4B607C]">{ANDROID_MODE_LABELS[app.androidMode]}</p>
              </div>
            </div>
            {androidReady ? (
              <CheckCircleIcon className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircleIcon className="w-5 h-5 text-amber-500" />
            )}
          </div>

          {androidReady ? (
            <div className="space-y-4 flex-1 flex flex-col">
              <p className="text-sm text-[#3D5370] leading-relaxed">
                {app.androidMode === 'apk'
                  ? `ملف APK مباشر جاهز للتنزيل${app.androidFileName ? ` (${app.androidFileName})` : ''}.`
                  : 'يمكنك تثبيت التطبيق وتحديثه مباشرة عبر متجر Google Play الرسمي.'}
              </p>
              <a
                href={app.androidUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleAndroidDownload}
                className="mt-auto w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors"
              >
                {app.androidMode === 'apk' ? (
                  <DownloadIcon className="w-4 h-4" />
                ) : (
                  <ExternalLinkIcon className="w-4 h-4" />
                )}
                <span>{app.androidMode === 'apk' ? 'بدء تحميل ملف APK' : 'الانتقال إلى Google Play'}</span>
              </a>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6] p-5 text-sm text-[#4B607C] leading-relaxed flex-1">
              نسخة Android غير متاحة للتحميل حالياً، وسيتم تفعيل زر التحميل فور توفر النسخة الرسمية المعتمدة.
            </div>
          )}
        </section>

        {/* iOS Card */}
        <section className="bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#EEF6FE] text-[#2166C1] flex items-center justify-center">
                <SmartphoneIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#15366B]">iOS</h2>
                <p className="text-xs text-[#4B607C]">{IOS_MODE_LABELS[app.iosMode]}</p>
              </div>
            </div>
            {iosReady ? (
              <CheckCircleIcon className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircleIcon className="w-5 h-5 text-amber-500" />
            )}
          </div>

          {iosReady ? (
            <div className="space-y-4 flex-1 flex flex-col">
              <p className="text-sm text-[#3D5370] leading-relaxed">
                {app.iosMode === 'app_store'
                  ? 'يمكنك تثبيت التطبيق رسمياً من متجر App Store.'
                  : 'تتوفر نسخة تجريبية عبر منصة TestFlight من Apple.'}
              </p>
              <a
                href={app.iosUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleIosDownload}
                className="mt-auto w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#2166C1] text-white text-sm font-bold hover:bg-[#15366B] transition-colors"
              >
                <ExternalLinkIcon className="w-4 h-4" />
                <span>
                  {app.iosMode === 'app_store' ? 'الانتقال إلى App Store' : 'الانضمام عبر TestFlight'}
                </span>
              </a>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6] p-5 text-sm text-[#4B607C] leading-relaxed flex-1">
              نسخة iOS غير متاحة حالياً، وسيتم الإعلان عنها عند توفرها على App Store أو TestFlight.
            </div>
          )}
        </section>
      </div>

      {/* Security Verification Note */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white border border-[#DCE6F3] p-5 text-xs sm:text-sm text-[#4B607C]">
        <ShieldCheckIcon className="w-5 h-5 text-[#2166C1] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          تحقق دائماً من أنك تحمّل التطبيقات من الصفحات الرسمية لمنصة التفوق لضمان حصولك على النسخ المعتمدة والآمنة.
        </p>
      </div>

      {/* Active Versions List */}
      {versions.filter((v) => v.downloadMode !== 'unavailable' && isSafeUrl(v.downloadUrl)).length > 0 && (
        <section className="mt-8 bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow">
          <h2 className="font-display text-lg font-extrabold text-[#15366B] mb-4">
            إصدارات متاحة إضافية
          </h2>
          <div className="divide-y divide-[#EDF2F9]">
            {versions
              .filter((v) => v.downloadMode !== 'unavailable' && isSafeUrl(v.downloadUrl))
              .map((ver) => (
                <div key={ver.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div>
                    <span className="font-bold text-[#15366B] tabular-nums">{ver.versionNumber}</span>
                    <span className="mx-2 text-[#B0C1D8]">·</span>
                    <span className="text-[#4B607C]">
                      {ver.platform === 'android' ? 'Android' : 'iOS'}
                    </span>
                    {ver.fileSize && (
                      <>
                        <span className="mx-2 text-[#B0C1D8]">·</span>
                        <span className="text-[#4B607C] tabular-nums">{ver.fileSize}</span>
                      </>
                    )}
                  </div>
                  <a
                    href={ver.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#2166C1] hover:underline"
                  >
                    تحميل الإصدار
                  </a>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
