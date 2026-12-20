import { useMemo, useState } from 'react';
import { BookOpenIcon, DownloadIcon, GraduationCapIcon, SearchIcon } from '../components/Icons';
import type { AppItem, AppStatus } from '../types/models';
import { ASSET_PATHS } from '../lib/defaults';
import { APP_STATUS_META, hasActiveAndroidDownload, hasActiveIosDownload, navigateTo } from '../lib/utils';
import { AppIconFrame } from '../components/AppIconFrame';

interface AppsPageProps {
  apps: AppItem[];
  loading: boolean;
}

export function AppsPage({ apps, loading }: AppsPageProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | AppStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((app) => {
      if (statusFilter !== 'all' && app.status !== statusFilter) return false;
      if (!q) return true;
      return (
        app.nameAr.toLowerCase().includes(q) ||
        (app.nameEn || '').toLowerCase().includes(q) ||
        (app.shortDescription || '').toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q)
      );
    });
  }, [apps, statusFilter, searchQuery]);

  const tabs: { key: 'all' | AppStatus; label: string }[] = [
    { key: 'all', label: 'الكل' },
    { key: 'available', label: 'متاح' },
    { key: 'beta', label: 'تجريبي' },
    { key: 'coming_soon', label: 'قريباً' },
  ];

  return (
    <div className="pb-8">
      {/* Banner Header */}
      <section className="relative overflow-hidden border-b border-[#DCE6F3] bg-[#EAF3FD]">
        <img
          src={ASSET_PATHS.appsBanner}
          alt="كتب علمية لمنصة التفوق"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-left opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#F5F8FC] via-[#F5F8FC]/92 to-[#EAF3FD]/30" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 text-center">
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#15366B]">
            جميع تطبيقات التفوق
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#3D5370] max-w-xl mx-auto">
            مجموعة من التطبيقات المصممة لتطوير تجربتك التعليمية
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {/* Interactive Filter Toolbar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-white border border-[#DCE6F3]">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === tab.key
                    ? 'bg-[#15366B] text-white'
                    : 'text-[#4B607C] hover:text-[#15366B] hover:bg-[#F5F8FC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <SearchIcon className="w-4 h-4 text-[#6B809D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن تطبيق..."
              className="w-full pr-10 pl-4 py-2.5 rounded-2xl bg-white border border-[#DCE6F3] text-sm text-[#192B45] placeholder:text-[#7B8FA9] focus:outline-none focus:border-[#2166C1] focus:ring-2 focus:ring-[#2166C1]/15"
            />
          </div>
        </div>

        {/* Apps List */}
        {loading ? (
          <div className="space-y-5">
            <div className="h-52 rounded-3xl bg-white border border-[#DCE6F3] animate-pulse" />
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#DCE6F3] p-12 text-center app-card-shadow">
            <h2 className="font-display text-lg font-bold text-[#15366B]">
              {apps.length === 0 ? 'لا توجد تطبيقات منشورة حالياً' : 'لا توجد تطبيقات مطابقة لبحثك'}
            </h2>
            <p className="mt-2 text-sm text-[#4B607C]">
              {apps.length === 0
                ? 'سيتم عرض التطبيقات الرسمية هنا فور نشرها من إدارة المنصة.'
                : 'جرّب تغيير حالة التصفية أو مسح عبارة البحث.'}
            </p>
            {(statusFilter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-semibold hover:bg-[#2166C1] transition-colors cursor-pointer"
              >
                عرض الكل
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredApps.map((app) => {
              const statusMeta = APP_STATUS_META[app.status];
              const canDownload = hasActiveAndroidDownload(app) || hasActiveIosDownload(app);

              return (
                <article
                  key={app.id}
                  className="bg-white rounded-[28px] border border-[#DCE6F3] overflow-hidden app-card-shadow hover:border-[#2166C1]/40 transition-colors"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    {/* Right Primary Info (RTL) */}
                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
                      <AppIconFrame src={app.iconUrl} alt={app.nameAr} size="xl" />

                      <div className="flex-1 text-center sm:text-right flex flex-col h-full">
                        <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-[#556B8A] mb-1">
                          <span>{app.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-bold ${statusMeta.textClass}`}>
                            {statusMeta.label}
                          </span>
                        </div>

                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#15366B]">
                          {app.nameAr}
                        </h2>

                        {app.subtitleAr && (
                          <p className="text-sm font-semibold text-[#2166C1] mt-1">
                            {app.subtitleAr}
                          </p>
                        )}

                        <p className="mt-2.5 text-sm text-[#3D5370] leading-relaxed">
                          {app.shortDescription}
                        </p>

                        <div className="mt-auto pt-5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                          <a
                            href={`/apps/${app.slug}`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(`/apps/${app.slug}`);
                            }}
                            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl border border-[#2166C1]/50 text-[#15366B] text-sm font-bold hover:bg-[#F0F7FE] transition-colors whitespace-nowrap"
                          >
                            تفاصيل التطبيق
                          </a>
                          <a
                            href={`/apps/${app.slug}/download`}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(`/apps/${app.slug}/download`);
                            }}
                            className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                              canDownload
                                ? 'bg-[#15366B] text-white hover:bg-[#2166C1]'
                                : 'bg-[#EAF2FC] text-[#15366B] hover:bg-[#DCE9FA]'
                            }`}
                          >
                            <DownloadIcon className="w-4 h-4" />
                            <span>{canDownload ? 'تحميل التطبيق' : 'خيارات التحميل'}</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Left Target Audience / Subjects Panel */}
                    <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-r border-[#E6EEF7] bg-[#FAFBFD] p-6 sm:p-8 flex flex-col justify-center gap-6">
                      {app.grades && app.grades.length > 0 && (
                        <div className="flex items-start gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-[#EAF3FD] text-[#2166C1] flex items-center justify-center shrink-0">
                            <GraduationCapIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-[#15366B]">الصفوف المستهدفة</h3>
                            <p className="mt-1 text-sm text-[#4B607C]">
                              {app.grades.join(' - ')}
                            </p>
                          </div>
                        </div>
                      )}

                      {app.subjects && app.subjects.length > 0 && (
                        <div className="flex items-start gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-[#EAF3FD] text-[#2166C1] flex items-center justify-center shrink-0">
                            <BookOpenIcon className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-[#15366B]">المواد الدراسية</h3>
                            <p className="mt-1 text-sm text-[#4B607C]">
                              {app.subjects.join(' - ')}
                            </p>
                          </div>
                        </div>
                      )}

                      {(!app.grades || app.grades.length === 0) &&
                        (!app.subjects || app.subjects.length === 0) && (
                          <div className="text-sm text-[#4B607C]">
                            <strong className="block text-[#15366B] mb-1">الجمهور المستهدف</strong>
                            {app.targetAudience || 'الطلاب والمعلمون'}
                          </div>
                        )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
