import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CopyIcon, FileBoxIcon, ImageIcon, PlusIcon, TrashIcon } from '../../components/Icons';
import type {
  AppItem,
  AppVersion,
  MediaCategory,
  MediaFile,
  UserProfile,
  VersionDownloadMode,
  VersionPlatform,
  VersionStatus,
} from '../../types/models';
import {
  createMediaFile,
  createVersion,
  deleteMediaFile,
  deleteVersion,
  logActivity,
} from '../../lib/api';
import { isSafeUrl, VERSION_MODE_LABELS, VERSION_STATUS_LABELS } from '../../lib/utils';

export function VersionsManager({
  apps,
  versions,
  profile,
  onRefresh,
}: {
  apps: AppItem[];
  versions: AppVersion[];
  profile: UserProfile;
  onRefresh: () => Promise<void>;
}) {
  const canManage = profile.role === 'super_admin' || profile.role === 'admin';
  const [appId, setAppId] = useState(apps[0]?.id || '');
  const [platform, setPlatform] = useState<VersionPlatform>('android');
  const [versionNumber, setVersionNumber] = useState('');
  const [downloadMode, setDownloadMode] = useState<VersionDownloadMode>('unavailable');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [publishedDate, setPublishedDate] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [status, setStatus] = useState<VersionStatus>('draft');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const selectedApp = apps.find((a) => a.id === (appId || apps[0]?.id));
    if (!selectedApp) {
      setErrorMsg('يرجى إضافة تطبيق أولاً قبل إضافة إصدار.');
      return;
    }
    if (!versionNumber.trim()) {
      setErrorMsg('رقم الإصدار مطلوب.');
      return;
    }
    if (downloadUrl && !isSafeUrl(downloadUrl)) {
      setErrorMsg('يرجى إدخال رابط تحميل صالح يبدأ بـ https:// أو http://.');
      return;
    }
    setSaving(true);
    try {
      await createVersion({
        appId: selectedApp.id,
        appNameAr: selectedApp.nameAr,
        platform,
        versionNumber: versionNumber.trim(),
        downloadMode,
        downloadUrl: downloadUrl.trim(),
        fileSize: fileSize.trim(),
        releaseNotes: releaseNotes.trim(),
        publishedDate: publishedDate.trim(),
        status,
      });
      await logActivity(
        profile,
        'إضافة إصدار جديد',
        'إصدار',
        `${selectedApp.nameAr} ${versionNumber.trim()}`,
        `النظام: ${platform} · الحالة: ${VERSION_STATUS_LABELS[status]}`
      );
      setVersionNumber('');
      setDownloadUrl('');
      setFileSize('');
      setReleaseNotes('');
      await onRefresh();
    } catch {
      setErrorMsg('تعذر حفظ الإصدار.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ver: AppVersion) => {
    setErrorMsg('');
    try {
      await deleteVersion(ver.id);
      await logActivity(profile, 'حذف إصدار', 'إصدار', `${ver.appNameAr} ${ver.versionNumber}`, ver.platform);
      await onRefresh();
    } catch {
      setErrorMsg('تعذر حذف الإصدار. يرجى التحقق من الصلاحيات والمحاولة مجدداً.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-extrabold text-[#15366B]">إصدارات التطبيقات</h2>
        <p className="text-sm text-[#556B8A]">
          إدارة مستقلة للإصدارات والروابط لنظامي Android وiOS لكل تطبيق.
        </p>
      </div>

      {canManage && apps.length > 0 && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-[#DCE6F3] p-6 space-y-4"
        >
          <h3 className="font-display text-base font-bold text-[#15366B]">إضافة إصدار جديد</h3>
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {errorMsg}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <select
              value={appId || apps[0]?.id || ''}
              onChange={(e) => setAppId(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            >
              {apps.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nameAr}
                </option>
              ))}
            </select>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as VersionPlatform)}
              className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            >
              <option value="android">Android</option>
              <option value="ios">iOS</option>
            </select>
            <input
              required
              dir="ltr"
              value={versionNumber}
              onChange={(e) => setVersionNumber(e.target.value)}
              placeholder="رقم الإصدار (1.0.0)"
              className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            />
            <select
              value={downloadMode}
              onChange={(e) => setDownloadMode(e.target.value as VersionDownloadMode)}
              className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            >
              <option value="unavailable">غير متاح</option>
              <option value="apk">APK مباشر</option>
              <option value="play_store">Google Play</option>
              <option value="app_store">App Store</option>
              <option value="testflight">TestFlight</option>
            </select>
            <input
              dir="ltr"
              value={downloadUrl}
              onChange={(e) => setDownloadUrl(e.target.value)}
              placeholder="رابط التحميل الآمن (اختياري)"
              className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            />
            <input
              dir="ltr"
              value={fileSize}
              onChange={(e) => setFileSize(e.target.value)}
              placeholder="الحجم (18 MB)"
              className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as VersionStatus)}
              className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            >
              <option value="draft">مسودة</option>
              <option value="active">نشط (يظهر للعامة)</option>
              <option value="archived">مؤرشف</option>
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <input
              dir="ltr"
              value={publishedDate}
              onChange={(e) => setPublishedDate(e.target.value)}
              placeholder="تاريخ النشر (2026/05/01)"
              className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            />
            <input
              value={releaseNotes}
              onChange={(e) => setReleaseNotes(e.target.value)}
              placeholder="ملاحظات الإصدار (اختياري)"
              className="sm:col-span-2 px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer disabled:opacity-60"
            >
              <PlusIcon className="w-4 h-4" />
              {saving ? 'جارٍ الإضافة...' : 'حفظ الإصدار'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-[#DCE6F3] overflow-hidden">
        {versions.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#556B8A]">
            لا توجد إصدارات مسجلة حالياً.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#F5F8FC] border-b border-[#DCE6F3] text-[#4B607C]">
                <tr>
                  <th className="py-3 px-4 font-bold">التطبيق</th>
                  <th className="py-3 px-4 font-bold">النظام</th>
                  <th className="py-3 px-4 font-bold">الإصدار</th>
                  <th className="py-3 px-4 font-bold">طريقة التوزيع</th>
                  <th className="py-3 px-4 font-bold">الحجم</th>
                  <th className="py-3 px-4 font-bold">تاريخ النشر</th>
                  <th className="py-3 px-4 font-bold">الحالة</th>
                  {canManage && <th className="py-3 px-4 font-bold">حذف</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F9]">
                {versions.map((ver) => (
                  <tr key={ver.id}>
                    <td className="py-3 px-4 font-bold text-[#15366B]">{ver.appNameAr}</td>
                    <td className="py-3 px-4">{ver.platform === 'android' ? 'Android' : 'iOS'}</td>
                    <td className="py-3 px-4 tabular-nums">{ver.versionNumber}</td>
                    <td className="py-3 px-4">{VERSION_MODE_LABELS[ver.downloadMode]}</td>
                    <td className="py-3 px-4 tabular-nums">{ver.fileSize || '—'}</td>
                    <td className="py-3 px-4 tabular-nums">{ver.publishedDate || '—'}</td>
                    <td className="py-3 px-4 font-semibold">{VERSION_STATUS_LABELS[ver.status]}</td>
                    {canManage && (
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleDelete(ver)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="حذف الإصدار"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function MediaManager({
  mode,
  files,
  apps,
  profile,
  onRefresh,
}: {
  mode: 'files' | 'gallery';
  files: MediaFile[];
  apps: AppItem[];
  profile: UserProfile;
  onRefresh: () => Promise<void>;
}) {
  const canDelete = profile.role === 'super_admin' || profile.role === 'admin';
  const [name, setName] = useState('');
  const [category, setCategory] = useState<MediaCategory>(mode === 'gallery' ? 'gallery' : 'apk');
  const [url, setUrl] = useState('');
  const [sizeLabel, setSizeLabel] = useState('');
  const [appId, setAppId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setCategory(mode === 'gallery' ? 'gallery' : 'apk');
    setErrorMsg('');
  }, [mode]);

  const visibleFiles =
    mode === 'gallery'
      ? files.filter((f) => ['icon', 'cover', 'gallery'].includes(f.category))
      : files;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !isSafeUrl(url.trim())) {
      setErrorMsg('يرجى إدخال اسم الملف ورابط آمن يبدأ بـ https:// أو http:// أو /.');
      return;
    }
    try {
      await createMediaFile({
        name: name.trim(),
        category,
        url: url.trim(),
        sizeLabel: sizeLabel.trim(),
        mimeType: category === 'apk' ? 'application/vnd.android.package-archive' : 'image/*',
        appId,
        notes: '',
        uploadedBy: profile.uid,
      });
      await logActivity(profile, 'تسجيل ملف', 'ملف', name.trim(), `التصنيف: ${category}`);
      setName('');
      setUrl('');
      setSizeLabel('');
      await onRefresh();
    } catch {
      setErrorMsg('تعذر تسجيل الملف.');
    }
  };

  const handleCopy = async (id: string, val: string) => {
    setErrorMsg('');
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(val);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setErrorMsg('تعذر نسخ الرابط تلقائياً. يرجى نسخه يدوياً من المتصفح.');
    }
  };

  const handleDeleteFile = async (file: MediaFile) => {
    setErrorMsg('');
    try {
      await deleteMediaFile(file.id);
      await logActivity(profile, 'حذف ملف', 'ملف', file.name, file.category);
      await onRefresh();
    } catch {
      setErrorMsg('تعذر حذف الملف. يرجى التحقق من الصلاحيات والمحاولة مجدداً.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-extrabold text-[#15366B]">
          {mode === 'gallery' ? 'معرض الصور والأيقونات' : 'إدارة ملفات التحميل'}
        </h2>
        <p className="text-sm text-[#556B8A]">
          سجّل روابط الملفات المرفوعة على تخزين سحابي آمن (مثل Object Storage أو Firebase Storage) واستخدمها مباشرة داخل التطبيقات والإصدارات.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-[#DCE6F3] p-6 space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {errorMsg}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="اسم الملف"
            className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as MediaCategory)}
            className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
          >
            <option value="icon">أيقونة تطبيق</option>
            <option value="cover">صورة غلاف</option>
            <option value="gallery">لقطة شاشة</option>
            <option value="apk">ملف APK</option>
            <option value="other">ملف آخر</option>
          </select>
          <input
            required
            dir="ltr"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="lg:col-span-2 px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
          />
          <input
            dir="ltr"
            value={sizeLabel}
            onChange={(e) => setSizeLabel(e.target.value)}
            placeholder="الحجم (اختياري)"
            className="px-3 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
          >
            <option value="">ملف عام (غير مرتبط بتطبيق محدد)</option>
            {apps.map((a) => (
              <option key={a.id} value={a.id}>
                مرتبط بـ: {a.nameAr}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            تسجيل الملف
          </button>
        </div>
      </form>

      {visibleFiles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCE6F3] p-12 text-center text-sm text-[#556B8A]">
          لا توجد ملفات مسجلة في هذا القسم حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleFiles.map((file) => {
            const isImg = ['icon', 'cover', 'gallery'].includes(file.category);
            return (
              <div
                key={file.id}
                className="bg-white rounded-2xl border border-[#DCE6F3] overflow-hidden flex flex-col"
              >
                <div className="h-36 bg-[#F5F8FC] flex items-center justify-center overflow-hidden">
                  {isImg && isSafeUrl(file.url) ? (
                    <img
                      src={file.url}
                      alt={file.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FileBoxIcon className="w-10 h-10 text-[#2166C1]" />
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-[#5B708E] mb-1">
                    {isImg ? <ImageIcon className="w-3.5 h-3.5" /> : <FileBoxIcon className="w-3.5 h-3.5" />}
                    <span>{file.category}</span>
                    {file.sizeLabel && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">{file.sizeLabel}</span>
                      </>
                    )}
                  </div>
                  <div className="font-bold text-sm text-[#15366B] truncate">{file.name}</div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopy(file.id, file.url)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF3FD] text-[#15366B] text-xs font-bold hover:bg-[#DCEAF9] cursor-pointer"
                    >
                      <CopyIcon className="w-3.5 h-3.5" />
                      {copiedId === file.id ? 'تم النسخ' : 'نسخ الرابط'}
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteFile(file)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        title="حذف"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
