import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CloseIcon,
  EditIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  StarIcon,
  TrashIcon,
} from '../../components/Icons';
import type { AndroidMode, AppItem, AppStatus, IosMode, UserProfile } from '../../types/models';
import { appFormSchema } from '../../types/models';
import { createApp, logActivity, softDeleteApp, updateApp } from '../../lib/api';
import { APP_STATUS_META, slugify } from '../../lib/utils';
import { AppIconFrame } from '../../components/AppIconFrame';

interface AppsManagerProps {
  apps: AppItem[];
  profile: UserProfile;
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  slug: '',
  nameAr: '',
  nameEn: '',
  subtitleAr: '',
  shortDescription: '',
  fullDescription: '',
  category: 'تعليمي',
  targetAudience: '',
  iconUrl: '',
  coverUrl: '',
  videoUrl: '',
  requirements: '',
  currentVersion: '',
  fileSize: '',
  lastUpdatedDate: '',
  status: 'beta' as AppStatus,
  isPublished: true,
  isFeatured: false,
  sortOrder: 1,
  androidMode: 'unavailable' as AndroidMode,
  androidUrl: '',
  androidFileName: '',
  iosMode: 'unavailable' as IosMode,
  iosUrl: '',
  gradesText: '',
  subjectsText: '',
  featuresText: '',
  platformsText: 'Android, iOS',
  galleryText: '',
};

const splitLines = (text: string) =>
  text
    .split(/\n|,|،/)
    .map((s) => s.trim())
    .filter(Boolean);

export function AppsManager({ apps, profile, onRefresh }: AppsManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<AppItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [actionError, setActionError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AppItem | null>(null);

  const canFullManage = profile.role === 'super_admin' || profile.role === 'admin';

  const openCreate = () => {
    setEditingApp(null);
    setForm({ ...EMPTY_FORM, sortOrder: apps.length + 1 });
    setErrorMsg('');
    setModalOpen(true);
  };

  const openEdit = (app: AppItem) => {
    setEditingApp(app);
    setForm({
      slug: app.slug,
      nameAr: app.nameAr,
      nameEn: app.nameEn || '',
      subtitleAr: app.subtitleAr || '',
      shortDescription: app.shortDescription || '',
      fullDescription: app.fullDescription || '',
      category: app.category,
      targetAudience: app.targetAudience || '',
      iconUrl: app.iconUrl || '',
      coverUrl: app.coverUrl || '',
      videoUrl: app.videoUrl || '',
      requirements: app.requirements || '',
      currentVersion: app.currentVersion || '',
      fileSize: app.fileSize || '',
      lastUpdatedDate: app.lastUpdatedDate || '',
      status: app.status,
      isPublished: app.isPublished,
      isFeatured: app.isFeatured,
      sortOrder: app.sortOrder ?? 1,
      androidMode: app.androidMode,
      androidUrl: app.androidUrl || '',
      androidFileName: app.androidFileName || '',
      iosMode: app.iosMode,
      iosUrl: app.iosUrl || '',
      gradesText: (app.grades || []).join('\n'),
      subjectsText: (app.subjects || []).join('\n'),
      featuresText: (app.features || []).join('\n'),
      platformsText: (app.platforms || ['Android', 'iOS']).join(', '),
      galleryText: (app.galleryUrls || []).join('\n'),
    });
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const payloadCandidate = {
      slug: form.slug.trim().toLowerCase(),
      nameAr: form.nameAr.trim(),
      nameEn: form.nameEn.trim(),
      subtitleAr: form.subtitleAr.trim(),
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      category: form.category.trim(),
      targetAudience: form.targetAudience.trim(),
      iconUrl: form.iconUrl.trim(),
      coverUrl: form.coverUrl.trim(),
      videoUrl: form.videoUrl.trim(),
      requirements: form.requirements.trim(),
      currentVersion: form.currentVersion.trim(),
      fileSize: form.fileSize.trim(),
      lastUpdatedDate: form.lastUpdatedDate.trim(),
      status: form.status,
      isPublished: form.isPublished,
      isFeatured: form.isFeatured,
      sortOrder: Number(form.sortOrder) || 0,
      androidMode: form.androidMode,
      androidUrl: form.androidUrl.trim(),
      androidFileName: form.androidFileName.trim(),
      iosMode: form.iosMode,
      iosUrl: form.iosUrl.trim(),
      grades: splitLines(form.gradesText).slice(0, 10),
      subjects: splitLines(form.subjectsText).slice(0, 12),
      features: form.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20),
      platforms: splitLines(form.platformsText).slice(0, 4),
      galleryUrls: form.galleryText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12),
    };

    const parsed = appFormSchema.safeParse(payloadCandidate);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'يرجى مراجعة الحقول والروابط المدخلة.');
      return;
    }

    setSaving(true);
    try {
      if (editingApp) {
        const updateData = canFullManage
          ? parsed.data
          : {
              subtitleAr: parsed.data.subtitleAr,
              shortDescription: parsed.data.shortDescription,
              fullDescription: parsed.data.fullDescription,
              iconUrl: parsed.data.iconUrl,
              coverUrl: parsed.data.coverUrl,
              videoUrl: parsed.data.videoUrl,
              features: parsed.data.features,
              galleryUrls: parsed.data.galleryUrls,
              requirements: parsed.data.requirements,
            };
        await updateApp(editingApp.id, updateData);
        await logActivity(
          profile,
          'تعديل تطبيق',
          'تطبيق',
          parsed.data.nameAr,
          `تحديث بيانات التطبيق (${editingApp.slug})`
        );
      } else {
        await createApp(parsed.data.slug, parsed.data);
        await logActivity(
          profile,
          'إضافة تطبيق',
          'تطبيق',
          parsed.data.nameAr,
          `إنشاء تطبيق جديد برابط /apps/${parsed.data.slug}`
        );
      }
      setModalOpen(false);
      setActionError('');
      await onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Missing or insufficient permissions')) {
        setErrorMsg('تعذر حفظ التطبيق بسبب رفض الصلاحيات. يرجى التأكد من تسجيل الدخول بحساب الإدارة المصرّح له.');
      } else if (msg && !msg.trim().startsWith('{')) {
        setErrorMsg(msg);
      } else {
        setErrorMsg('تعذر حفظ التطبيق. يرجى التحقق من البيانات والروابط والمحاولة مجدداً.');
      }
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (app: AppItem) => {
    if (!canFullManage) return;
    setActionError('');
    try {
      await updateApp(app.id, { isPublished: !app.isPublished });
      await logActivity(
        profile,
        app.isPublished ? 'إخفاء تطبيق' : 'نشر تطبيق',
        'تطبيق',
        app.nameAr,
        app.isPublished ? 'تم تحويل التطبيق إلى غير منشور' : 'تم نشر التطبيق على الواجهة العامة'
      );
      await onRefresh();
    } catch {
      setActionError('تعذر تحديث حالة نشر التطبيق. يرجى التحقق من الصلاحيات والمحاولة مجدداً.');
    }
  };

  const toggleFeatured = async (app: AppItem) => {
    if (!canFullManage) return;
    setActionError('');
    try {
      await updateApp(app.id, { isFeatured: !app.isFeatured });
      await logActivity(
        profile,
        app.isFeatured ? 'إلغاء تمييز تطبيق' : 'تمييز تطبيق',
        'تطبيق',
        app.nameAr,
        'تحديث حالة التمييز في الصفحة الرئيسية'
      );
      await onRefresh();
    } catch {
      setActionError('تعذر تحديث حالة تمييز التطبيق. يرجى المحاولة مجدداً.');
    }
  };

  const moveOrder = async (app: AppItem, delta: number) => {
    if (!canFullManage) return;
    setActionError('');
    try {
      const nextOrder = Math.max(0, (app.sortOrder ?? 1) + delta);
      await updateApp(app.id, { sortOrder: nextOrder });
      await onRefresh();
    } catch {
      setActionError('تعذر إعادة ترتيب التطبيق. يرجى المحاولة مجدداً.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !canFullManage) return;
    setActionError('');
    try {
      await softDeleteApp(deleteTarget.id);
      await logActivity(
        profile,
        'حذف تطبيق (آمن)',
        'تطبيق',
        deleteTarget.nameAr,
        'تم الحذف الآمن وإلغاء النشر دون حذف ملفات مشتركة'
      );
      setDeleteTarget(null);
      await onRefresh();
    } catch {
      setActionError('تعذر حذف التطبيق. يرجى المحاولة مجدداً.');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#15366B]">إدارة التطبيقات</h2>
          <p className="text-sm text-[#556B8A]">
            أي تطبيق تضيفه وتنشره هنا يظهر تلقائياً في الصفحة الرئيسية وقائمة التطبيقات وبصفحة مستقلة.
          </p>
        </div>
        {canFullManage && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            إضافة تطبيق جديد
          </button>
        )}
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {actionError}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#DCE6F3] overflow-hidden">
        {apps.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#556B8A]">
            لا توجد تطبيقات مسجلة حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#F5F8FC] border-b border-[#DCE6F3] text-[#4B607C]">
                <tr>
                  <th className="py-3.5 px-4 font-bold">التطبيق</th>
                  <th className="py-3.5 px-4 font-bold">الرابط</th>
                  <th className="py-3.5 px-4 font-bold">الحالة</th>
                  <th className="py-3.5 px-4 font-bold">النشر</th>
                  <th className="py-3.5 px-4 font-bold">الترتيب</th>
                  <th className="py-3.5 px-4 font-bold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F9]">
                {apps.map((app) => {
                  const meta = APP_STATUS_META[app.status];
                  return (
                    <tr key={app.id} className="hover:bg-[#FAFBFD]">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <AppIconFrame src={app.iconUrl} alt={app.nameAr} size="sm" />
                          <div>
                            <div className="font-bold text-[#15366B] flex items-center gap-1.5">
                              <span>{app.nameAr}</span>
                              {app.isFeatured && (
                                <StarIcon className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                              )}
                            </div>
                            <div className="text-xs text-[#5B708E]">{app.category}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4B607C]" dir="ltr">
                        /apps/{app.slug}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-xs font-bold ${meta.textClass}`}>{meta.label}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        {app.isPublished ? (
                          <span className="text-emerald-700">منشور</span>
                        ) : (
                          <span className="text-[#6B809D]">مسودة / مخفي</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="inline-flex items-center gap-1 tabular-nums">
                          <span className="w-6 text-center font-semibold">{app.sortOrder}</span>
                          {canFullManage && (
                            <>
                              <button
                                type="button"
                                onClick={() => moveOrder(app, -1)}
                                className="p-1 rounded hover:bg-[#EAF2FC] text-[#4B607C] cursor-pointer"
                                title="تحريك لأعلى"
                              >
                                <ArrowUpIcon className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveOrder(app, 1)}
                                className="p-1 rounded hover:bg-[#EAF2FC] text-[#4B607C] cursor-pointer"
                                title="تحريك لأسفل"
                              >
                                <ArrowDownIcon className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(app)}
                            className="p-2 rounded-lg border border-[#DCE6F3] text-[#15366B] hover:bg-[#EAF3FD] cursor-pointer"
                            title="تعديل"
                          >
                            <EditIcon className="w-4 h-4" />
                          </button>
                          {canFullManage && (
                            <>
                              <button
                                type="button"
                                onClick={() => togglePublish(app)}
                                className="p-2 rounded-lg border border-[#DCE6F3] text-[#15366B] hover:bg-[#EAF3FD] cursor-pointer"
                                title={app.isPublished ? 'إخفاء' : 'نشر'}
                              >
                                {app.isPublished ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleFeatured(app)}
                                className="p-2 rounded-lg border border-[#DCE6F3] text-amber-600 hover:bg-amber-50 cursor-pointer"
                                title="تمييز"
                              >
                                <StarIcon className={`w-4 h-4 ${app.isFeatured ? 'fill-amber-400' : ''}`} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(app)}
                                className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                                title="حذف آمن"
                              >
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F2852]/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E3ECF6] mb-6">
              <h3 className="font-display text-xl font-extrabold text-[#15366B]">
                {editingApp ? `تعديل: ${editingApp.nameAr}` : 'إضافة تطبيق جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-xl hover:bg-[#F5F8FC] flex items-center justify-center cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">اسم التطبيق بالعربية *</label>
                  <input
                    required
                    disabled={!canFullManage && !!editingApp}
                    value={form.nameAr}
                    onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">الاسم الإنجليزي (اختياري)</label>
                  <input
                    disabled={!canFullManage && !!editingApp}
                    value={form.nameEn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        nameEn: val,
                        slug: editingApp ? prev.slug : prev.slug || slugify(val),
                      }));
                    }}
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">الرابط المختصر Slug *</label>
                  <input
                    required
                    disabled={!!editingApp}
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
                    dir="ltr"
                    placeholder="altafawq-science"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">التصنيف *</label>
                  <input
                    required
                    disabled={!canFullManage && !!editingApp}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">العنوان الفرعي</label>
                  <input
                    value={form.subtitleAr}
                    onChange={(e) => setForm({ ...form, subtitleAr: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">الجمهور المستهدف</label>
                  <input
                    disabled={!canFullManage && !!editingApp}
                    value={form.targetAudience}
                    onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#15366B] mb-1">وصف مختصر</label>
                <textarea
                  rows={2}
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#15366B] mb-1">وصف تفصيلي</label>
                <textarea
                  rows={4}
                  value={form.fullDescription}
                  onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">رابط أيقونة التطبيق</label>
                  <input
                    dir="ltr"
                    value={form.iconUrl}
                    onChange={(e) => setForm({ ...form, iconUrl: e.target.value })}
                    placeholder="https://... أو /src/assets/..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">رابط صورة الغلاف</label>
                  <input
                    dir="ltr"
                    value={form.coverUrl}
                    onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">رابط فيديو تعريفي</label>
                  <input
                    dir="ltr"
                    value={form.videoUrl}
                    onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
              </div>

              {canFullManage && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-3 border-t border-[#E6EEF7]">
                    <div>
                      <label className="block text-xs font-bold text-[#15366B] mb-1">الحالة</label>
                      <select
                        value={form.status}
                        onChange={(e) => setForm({ ...form, status: e.target.value as AppStatus })}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                      >
                        <option value="available">متاح</option>
                        <option value="beta">تجريبي</option>
                        <option value="coming_soon">قريباً</option>
                        <option value="paused">متوقف مؤقتاً</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#15366B] mb-1">رقم الإصدار</label>
                      <input
                        dir="ltr"
                        value={form.currentVersion}
                        onChange={(e) => setForm({ ...form, currentVersion: e.target.value })}
                        placeholder="1.0.0"
                        className="w-full px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#15366B] mb-1">حجم الملف</label>
                      <input
                        dir="ltr"
                        value={form.fileSize}
                        onChange={(e) => setForm({ ...form, fileSize: e.target.value })}
                        placeholder="18 MB"
                        className="w-full px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#15366B] mb-1">آخر تحديث</label>
                      <input
                        dir="ltr"
                        value={form.lastUpdatedDate}
                        onChange={(e) => setForm({ ...form, lastUpdatedDate: e.target.value })}
                        placeholder="2026/05/01"
                        className="w-full px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                      />
                    </div>
                  </div>

                  {/* Android & iOS Distribution */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E6EEF7]">
                    <div className="space-y-3 p-4 rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6]">
                      <div className="text-xs font-extrabold text-[#15366B]">توزيع Android</div>
                      <select
                        value={form.androidMode}
                        onChange={(e) => setForm({ ...form, androidMode: e.target.value as AndroidMode })}
                        className="w-full px-3 py-2 rounded-xl border border-[#DCE6F3] bg-white text-sm"
                      >
                        <option value="unavailable">غير متاح حالياً</option>
                        <option value="apk">تحميل مباشر (APK)</option>
                        <option value="play_store">رابط Google Play</option>
                      </select>
                      <input
                        dir="ltr"
                        value={form.androidUrl}
                        onChange={(e) => setForm({ ...form, androidUrl: e.target.value })}
                        placeholder="https://... (اتركه فارغاً إن لم يتوفر)"
                        className="w-full px-3 py-2 rounded-xl border border-[#DCE6F3] bg-white text-sm"
                      />
                      <input
                        value={form.androidFileName}
                        onChange={(e) => setForm({ ...form, androidFileName: e.target.value })}
                        placeholder="اسم ملف APK (اختياري)"
                        className="w-full px-3 py-2 rounded-xl border border-[#DCE6F3] bg-white text-sm"
                      />
                    </div>

                    <div className="space-y-3 p-4 rounded-2xl bg-[#F5F8FC] border border-[#E3ECF6]">
                      <div className="text-xs font-extrabold text-[#15366B]">توزيع iOS</div>
                      <select
                        value={form.iosMode}
                        onChange={(e) => setForm({ ...form, iosMode: e.target.value as IosMode })}
                        className="w-full px-3 py-2 rounded-xl border border-[#DCE6F3] bg-white text-sm"
                      >
                        <option value="unavailable">غير متاح حالياً</option>
                        <option value="app_store">رابط App Store</option>
                        <option value="testflight">رابط TestFlight</option>
                      </select>
                      <input
                        dir="ltr"
                        value={form.iosUrl}
                        onChange={(e) => setForm({ ...form, iosUrl: e.target.value })}
                        placeholder="https://apps.apple.com/... (اتركه فارغاً إن لم يتوفر)"
                        className="w-full px-3 py-2 rounded-xl border border-[#DCE6F3] bg-white text-sm"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">الصفوف المستهدفة (سطر لكل صف)</label>
                  <textarea
                    rows={3}
                    value={form.gradesText}
                    onChange={(e) => setForm({ ...form, gradesText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">المواد الدراسية (سطر لكل مادة)</label>
                  <textarea
                    rows={3}
                    value={form.subjectsText}
                    onChange={(e) => setForm({ ...form, subjectsText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">المميزات (ميزة في كل سطر)</label>
                  <textarea
                    rows={3}
                    value={form.featuresText}
                    onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#15366B] mb-1">روابط صور المعرض (رابط في كل سطر)</label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={form.galleryText}
                    onChange={(e) => setForm({ ...form, galleryText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#15366B] mb-1">متطلبات التشغيل</label>
                <input
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                />
              </div>

              {canFullManage && (
                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#15366B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                      className="w-4 h-4 accent-[#15366B]"
                    />
                    نشر التطبيق على الواجهة العامة
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#15366B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      className="w-4 h-4 accent-[#15366B]"
                    />
                    تطبيق مميز في الرئيسية
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E3ECF6]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#DCE6F3] text-sm font-semibold text-[#4B607C] hover:bg-[#F5F8FC] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'جارٍ الحفظ...' : editingApp ? 'حفظ التغييرات' : 'إضافة التطبيق'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-[#0F2852]/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[#15366B]">تأكيد حذف التطبيق</h3>
            <p className="mt-2 text-sm text-[#4B607C] leading-relaxed">
              هل أنت متأكد من إزالة تطبيق <strong>{deleteTarget.nameAr}</strong>؟ سيُجرى حذف آمن (Soft Delete) لإخفائه دون إتلاف الملفات المشتركة أو سجلات الإحصائيات.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#DCE6F3] text-sm font-semibold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-5 py-2 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 cursor-pointer"
              >
                تأكيد الحذف الآمن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
