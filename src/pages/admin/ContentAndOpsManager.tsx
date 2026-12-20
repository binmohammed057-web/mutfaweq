import { useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangleIcon,
  CheckIcon,
  CloseIcon,
  ImagePlusIcon,
  LinkIcon,
  PlusIcon,
  RotateCcwIcon,
  SaveIcon,
  TrashIcon,
  UploadIcon,
} from '../../components/Icons';
import { PhoneShowcase } from '../../components/PhoneShowcase';
import type {
  ActivityLog,
  AppItem,
  ContactMessage,
  DownloadEvent,
  FaqItem,
  FaqScope,
  MessageStatus,
  PhoneScreenMedia,
  SiteContent,
  SiteSettings,
  UserProfile,
  UserRole,
} from '../../types/models';
import {
  createFaq,
  deleteContactMessage,
  deleteFaq,
  logActivity,
  resetDashboardData,
  savePhoneScreenMedia,
  saveSiteContent,
  saveSiteSettings,
  updateContactMessageStatus,
  updateFaq,
  updateUserRoleAdmin,
} from '../../lib/api';
import type { ResetDataOptions } from '../../lib/api';
import { compressPhoneScreenImage } from '../../lib/imageUpload';
import {
  formatBytes,
  formatFirestoreDateTime,
  getTimestampMs,
  isSafeUrl,
  MESSAGE_STATUS_LABELS,
  ROLE_LABELS,
} from '../../lib/utils';

// ------------------------------------------------------------------
// 1. CMS Pages Manager
// ------------------------------------------------------------------
export function CmsPagesManager({
  content,
  phoneScreen,
  profile,
  onSaved,
}: {
  content: SiteContent;
  phoneScreen?: PhoneScreenMedia | null;
  profile: UserProfile;
  onSaved: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteContent>({
    ...content,
    heroPhoneImageUrl: content.heroPhoneImageUrl || '',
    heroPhoneTitle: content.heroPhoneTitle || '',
    heroPhoneSubtitle: content.heroPhoneSubtitle || '',
  });
  const [uploadedImage, setUploadedImage] = useState<PhoneScreenMedia | null>(
    phoneScreen?.dataUrl ? phoneScreen : null
  );
  const [imageSourceMode, setImageSourceMode] = useState<'upload' | 'url' | 'none'>(() => {
    if (phoneScreen?.dataUrl) return 'upload';
    if (content.heroPhoneImageUrl) return 'url';
    return 'none';
  });
  const [uploadDirty, setUploadDirty] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const activePreviewImage =
    imageSourceMode === 'upload'
      ? uploadedImage?.dataUrl || ''
      : imageSourceMode === 'url'
      ? (form.heroPhoneImageUrl || '').trim()
      : '';

  const processSelectedFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError('');
    setSavedNotice(false);
    setProcessingImage(true);
    try {
      const compressed = await compressPhoneScreenImage(file);
      setUploadedImage(compressed);
      setImageSourceMode('upload');
      setUploadDirty(true);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'تعذر معالجة الصورة المختارة. حاول بصورة أخرى.'
      );
    } finally {
      setProcessingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClearPhoneImage = () => {
    setUploadedImage(null);
    setForm((prev) => ({ ...prev, heroPhoneImageUrl: '' }));
    setImageSourceMode('none');
    setUploadDirty(Boolean(phoneScreen?.dataUrl));
    setUploadError('');
    setSavedNotice(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    setErrorMsg('');

    const phoneImgUrl =
      imageSourceMode === 'url' ? (form.heroPhoneImageUrl || '').trim() : '';
    if (imageSourceMode === 'url' && phoneImgUrl && !isSafeUrl(phoneImgUrl)) {
      setErrorMsg('رابط صورة شاشة الجوال غير صالح. يجب أن يبدأ بـ https:// أو http:// أو /.');
      return;
    }

    setSaving(true);
    try {
      // Save or clear the separate uploaded image document cleanly
      if (imageSourceMode === 'upload' && uploadedImage?.dataUrl) {
        if (uploadDirty) {
          await savePhoneScreenMedia({
            dataUrl: uploadedImage.dataUrl,
            fileName: uploadedImage.fileName,
            mimeType: uploadedImage.mimeType,
            sizeBytes: uploadedImage.sizeBytes,
          });
        }
      } else if (phoneScreen?.dataUrl || uploadDirty) {
        await savePhoneScreenMedia({
          dataUrl: '',
          fileName: '',
          mimeType: '',
          sizeBytes: 0,
        });
      }

      const { updatedAt: _omit, ...rest } = form;
      void _omit;
      await saveSiteContent({
        ...rest,
        heroPhoneImageUrl: phoneImgUrl,
        heroPhoneTitle: (rest.heroPhoneTitle || '').trim(),
        heroPhoneSubtitle: (rest.heroPhoneSubtitle || '').trim(),
      });
      await logActivity(
        profile,
        'تحديث محتوى الصفحات',
        'CMS',
        'siteConfig/content',
        imageSourceMode === 'upload'
          ? 'تعديل نصوص الواجهة الرئيسية ورفع صورة شاشة الجوال'
          : 'تعديل نصوص الواجهة الرئيسية وشاشة عرض الجوال والصفحات التعريفية'
      );
      setUploadDirty(false);
      await onSaved();
      setSavedNotice(true);
    } catch {
      setErrorMsg('تعذر حفظ التغييرات. يرجى التأكد من الصلاحيات وصحة الصورة أو الرابط المدخل.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#15366B]">إدارة صفحات الموقع (CMS)</h2>
          <p className="text-sm text-[#556B8A]">عدّل نصوص الواجهة الرئيسية، المميزات، من نحن، سياسة الخصوصية، وشروط الاستخدام.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer disabled:opacity-60"
        >
          <SaveIcon className="w-4 h-4" />
          {saving ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
        </button>
      </div>

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckIcon className="w-4 h-4" />
          تم حفظ وتحديث محتوى الصفحات بنجاح.
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#15366B]">الواجهة الرئيسية (Hero & CTA)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} placeholder="عنوان الواجهة" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.appsSectionTitle} onChange={(e) => setForm({ ...form, appsSectionTitle: e.target.value })} placeholder="عنوان قسم التطبيقات" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.heroPrimaryCta} onChange={(e) => setForm({ ...form, heroPrimaryCta: e.target.value })} placeholder="الزر الأساسي" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.heroSecondaryCta} onChange={(e) => setForm({ ...form, heroSecondaryCta: e.target.value })} placeholder="الزر الثانوي" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
        </div>
        <textarea rows={2} value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} placeholder="وصف الواجهة الرئيسية" className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input value={form.ctaTitle} onChange={(e) => setForm({ ...form, ctaTitle: e.target.value })} placeholder="عنوان الدعوة للتحميل" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.ctaSubtitle} onChange={(e) => setForm({ ...form, ctaSubtitle: e.target.value })} placeholder="وصف الدعوة للتحميل" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
        </div>
      </div>

      {/* Homepage Hero Phone Screen Customizer + Live Preview */}
      <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-base font-bold text-[#15366B]">
                  شاشة عرض الجوال في الصفحة الرئيسية
                </h3>
                <p className="text-xs text-[#556B8A] mt-1 leading-relaxed">
                  ارفع صورة لقطة شاشة مباشرة من جهازك (JPG / PNG / WebP) أو أضف رابط صورة خارجي. سيتم ضغط الصورة تلقائياً لتعمل بسرعة داخل الموقع، مع معاينة مباشرة قبل الحفظ.
                </p>
              </div>
              {activePreviewImage && (
                <button
                  type="button"
                  onClick={handleClearPhoneImage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/70 text-red-700 text-xs font-bold hover:bg-red-100 transition-colors cursor-pointer shrink-0"
                >
                  <CloseIcon className="w-3.5 h-3.5" />
                  <span>إزالة الصورة</span>
                </button>
              )}
            </div>

            {/* 1. Direct File Upload Area */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15366B]">
                  <ImagePlusIcon className="w-4 h-4 text-[#2166C1]" />
                  <span>رفع صورة من الجهاز</span>
                </label>
                {imageSourceMode === 'upload' && uploadedImage?.dataUrl && (
                  <span className="text-[11px] font-bold text-emerald-700">
                    نشطة الآن{uploadDirty ? ' (غير محفوظة)' : ''}
                  </span>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void processSelectedFile(e.target.files?.[0])}
                className="hidden"
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  void processSelectedFile(e.dataTransfer.files?.[0]);
                }}
                className={`rounded-2xl border-2 border-dashed p-4 transition-colors ${
                  dragActive
                    ? 'border-[#2166C1] bg-[#EAF3FD]'
                    : imageSourceMode === 'upload' && uploadedImage?.dataUrl
                    ? 'border-[#2166C1]/45 bg-[#F4F9FE]'
                    : 'border-[#CFDCEB] bg-[#F5F8FC] hover:border-[#2166C1]/60'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 text-center sm:text-right">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#DCE6F3] text-[#2166C1] flex items-center justify-center shrink-0">
                      <UploadIcon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      {processingImage ? (
                        <div className="text-xs font-bold text-[#15366B]">
                          جارٍ تجهيز وضغط الصورة...
                        </div>
                      ) : uploadedImage?.dataUrl ? (
                        <>
                          <div className="text-xs font-bold text-[#15366B] truncate max-w-[240px]">
                            {uploadedImage.fileName || 'صورة مرفوعة'}
                          </div>
                          <div className="text-[11px] text-[#556B8A] tabular-nums">
                            الحجم بعد الضغط: {formatBytes(uploadedImage.sizeBytes)}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="text-xs font-bold text-[#15366B]">
                            اسحب صورة هنا أو اخترها من جهازك
                          </div>
                          <div className="text-[11px] text-[#556B8A]">
                            يدعم JPG وPNG وWebP (يُفضّل مقاس طولي مناسب للهاتف)
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {uploadedImage?.dataUrl && imageSourceMode !== 'upload' && (
                      <button
                        type="button"
                        onClick={() => setImageSourceMode('upload')}
                        className="px-3 py-2 rounded-xl border border-[#2166C1]/40 bg-white text-[#15366B] text-xs font-bold hover:bg-[#EAF3FD] cursor-pointer"
                      >
                        تفعيل المرفوعة
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={processingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2166C1] text-white text-xs font-bold hover:bg-[#15366B] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <ImagePlusIcon className="w-3.5 h-3.5" />
                      <span>{uploadedImage?.dataUrl ? 'تغيير الصورة' : 'اختيار صورة'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {uploadError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {uploadError}
                </div>
              )}
              {uploadDirty && imageSourceMode === 'upload' && (
                <p className="text-[11px] font-semibold text-amber-700">
                  تم تجهيز الصورة الجديدة في المعاينة — اضغط «حفظ التغييرات» لتطبيقها في الصفحة الرئيسية.
                </p>
              )}
            </div>

            {/* Subtle Divider */}
            <div className="flex items-center gap-3 text-[11px] font-bold text-[#6E829E]">
              <span className="flex-1 h-px bg-[#E3ECF6]" />
              <span>أو عبر رابط صورة</span>
              <span className="flex-1 h-px bg-[#E3ECF6]" />
            </div>

            {/* 2. External / Local URL Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15366B]">
                  <LinkIcon className="w-4 h-4 text-[#2166C1]" />
                  <span>رابط صورة شاشة الجوال (اختياري)</span>
                </label>
                {imageSourceMode === 'url' && (form.heroPhoneImageUrl || '').trim() && (
                  <span className="text-[11px] font-bold text-emerald-700">الرابط نشط الآن</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  dir="ltr"
                  value={form.heroPhoneImageUrl || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, heroPhoneImageUrl: val });
                    setUploadError('');
                    if (val.trim()) {
                      setImageSourceMode('url');
                    } else if (uploadedImage?.dataUrl) {
                      setImageSourceMode('upload');
                    } else {
                      setImageSourceMode('none');
                    }
                  }}
                  placeholder="https://... أو /images/screen.png"
                  className={`flex-1 px-3.5 py-2.5 rounded-xl border text-sm ${
                    imageSourceMode === 'url' && (form.heroPhoneImageUrl || '').trim()
                      ? 'border-[#2166C1]/50 bg-[#F4F9FE]'
                      : 'border-[#DCE6F3] bg-[#F5F8FC]'
                  }`}
                />
                {form.heroPhoneImageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setForm({ ...form, heroPhoneImageUrl: '' });
                      setImageSourceMode(uploadedImage?.dataUrl ? 'upload' : 'none');
                    }}
                    className="p-2.5 rounded-xl border border-[#DCE6F3] text-[#4B607C] hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                    title="مسح الرابط"
                  >
                    <CloseIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-[#15366B] mb-1.5">
                  عنوان الشاشة الافتراضية (اختياري)
                </label>
                <input
                  value={form.heroPhoneTitle || ''}
                  onChange={(e) => setForm({ ...form, heroPhoneTitle: e.target.value })}
                  placeholder="التفوق العلمي"
                  maxLength={100}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#15366B] mb-1.5">
                  الوصف الفرعي للشاشة (اختياري)
                </label>
                <input
                  value={form.heroPhoneSubtitle || ''}
                  onChange={(e) => setForm({ ...form, heroPhoneSubtitle: e.target.value })}
                  placeholder="الثانوية العامة اليمنية"
                  maxLength={140}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center gap-3 py-5 rounded-2xl bg-[#F5F8FC] border border-[#E6EEF7]">
            <PhoneShowcase
              title={form.heroPhoneTitle || 'التفوق العلمي'}
              subtitle={form.heroPhoneSubtitle || 'الثانوية العامة اليمنية'}
              screenImageUrl={activePreviewImage}
              compact
            />
            <span className="text-[11px] font-semibold text-[#556B8A]">
              {activePreviewImage
                ? imageSourceMode === 'upload'
                  ? 'معاينة الصورة المرفوعة'
                  : 'معاينة صورة الرابط'
                : 'معاينة الشاشة الافتراضية'}
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#15366B]">مميزات المنصة الأربع</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input value={form.feature1Title} onChange={(e) => setForm({ ...form, feature1Title: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.feature1Desc} onChange={(e) => setForm({ ...form, feature1Desc: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.feature2Title} onChange={(e) => setForm({ ...form, feature2Title: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.feature2Desc} onChange={(e) => setForm({ ...form, feature2Desc: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.feature3Title} onChange={(e) => setForm({ ...form, feature3Title: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.feature3Desc} onChange={(e) => setForm({ ...form, feature3Desc: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.feature4Title} onChange={(e) => setForm({ ...form, feature4Title: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <input value={form.feature4Desc} onChange={(e) => setForm({ ...form, feature4Desc: e.target.value })} className="px-3.5 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#15366B]">صفحة من نحن والصفحات القانونية</h3>
        <input value={form.aboutTitle} onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
        <textarea rows={4} value={form.aboutBody} onChange={(e) => setForm({ ...form, aboutBody: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <textarea rows={2} value={form.aboutVision} onChange={(e) => setForm({ ...form, aboutVision: e.target.value })} placeholder="الرؤية" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          <textarea rows={2} value={form.aboutMission} onChange={(e) => setForm({ ...form, aboutMission: e.target.value })} placeholder="الرسالة" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#15366B]">سياسة الخصوصية</label>
            <textarea rows={6} value={form.privacyBody} onChange={(e) => setForm({ ...form, privacyBody: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#15366B]">شروط الاستخدام</label>
            <textarea rows={6} value={form.termsBody} onChange={(e) => setForm({ ...form, termsBody: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm" />
          </div>
        </div>
      </div>
    </form>
  );
}

// ------------------------------------------------------------------
// 2. FAQs Manager
// ------------------------------------------------------------------
export function FaqsManager({
  faqs,
  apps,
  profile,
  onRefresh,
}: {
  faqs: FaqItem[];
  apps: AppItem[];
  profile: UserProfile;
  onRefresh: () => Promise<void>;
}) {
  const canDelete = profile.role === 'super_admin' || profile.role === 'admin';
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [scope, setScope] = useState<FaqScope>('platform');
  const [appId, setAppId] = useState('');
  const [sortOrder, setSortOrder] = useState(faqs.length + 1);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setErrorMsg('');
    try {
      await createFaq({
        question: question.trim(),
        answer: answer.trim(),
        scope,
        appId: scope === 'app' ? appId : '',
        sortOrder: Number(sortOrder) || 0,
        isPublished: true,
      });
      await logActivity(profile, 'إضافة سؤال شائع', 'سؤال', question.trim(), scope);
      setQuestion('');
      setAnswer('');
      setSortOrder(faqs.length + 2);
      await onRefresh();
    } catch {
      setErrorMsg('تعذر إضافة السؤال. يرجى التحقق من الصلاحيات والمحاولة مجدداً.');
    }
  };

  const handleToggleFaq = async (faq: FaqItem) => {
    setErrorMsg('');
    try {
      await updateFaq(faq.id, { isPublished: !faq.isPublished });
      await onRefresh();
    } catch {
      setErrorMsg('تعذر تحديث حالة السؤال. يرجى المحاولة مجدداً.');
    }
  };

  const handleDeleteFaq = async (faq: FaqItem) => {
    setErrorMsg('');
    try {
      await deleteFaq(faq.id);
      await logActivity(profile, 'حذف سؤال شائع', 'سؤال', faq.question, '');
      await onRefresh();
    } catch {
      setErrorMsg('تعذر حذف السؤال. يرجى المحاولة مجدداً.');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#15366B]">إدارة الأسئلة الشائعة</h2>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-[#DCE6F3] p-6 space-y-4">
        <input
          required
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="نص السؤال"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
        />
        <textarea
          required
          rows={3}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="نص الإجابة"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <select value={scope} onChange={(e) => setScope(e.target.value as FaqScope)} className="px-3 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm">
            <option value="platform">عام للمنصة</option>
            <option value="app">خاص بتطبيق</option>
          </select>
          {scope === 'app' && (
            <select value={appId} onChange={(e) => setAppId(e.target.value)} className="px-3 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm">
              <option value="">كل التطبيقات</option>
              {apps.map((a) => (
                <option key={a.id} value={a.slug}>{a.nameAr}</option>
              ))}
            </select>
          )}
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="w-24 px-3 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm tabular-nums"
          />
          <button type="submit" className="mr-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer">
            <PlusIcon className="w-4 h-4" />
            إضافة سؤال
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-[#DCE6F3] divide-y divide-[#EDF2F9]">
        {faqs.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#556B8A]">لا توجد أسئلة مضافة بعد.</div>
        ) : (
          faqs.map((faq) => (
            <div key={faq.id} className="p-5 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-[#5B708E]">
                  {faq.scope === 'app' ? 'خاص بتطبيق' : 'عام للمنصة'} · الترتيب {faq.sortOrder} ·{' '}
                  {faq.isPublished ? 'منشور' : 'مخفي'}
                </div>
                <div className="font-bold text-[#15366B]">{faq.question}</div>
                <p className="text-sm text-[#4B607C]">{faq.answer}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleToggleFaq(faq)}
                  className="px-3 py-1.5 rounded-lg border border-[#DCE6F3] text-xs font-semibold hover:bg-[#F5F8FC] cursor-pointer"
                >
                  {faq.isPublished ? 'إخفاء' : 'نشر'}
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteFaq(faq)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// 3. Contact Messages Inbox
// ------------------------------------------------------------------
export function MessagesManager({
  messages,
  profile,
  onRefresh,
}: {
  messages: ContactMessage[];
  profile: UserProfile;
  onRefresh: () => Promise<void>;
}) {
  const canDelete = profile.role === 'super_admin' || profile.role === 'admin';
  const [errorMsg, setErrorMsg] = useState('');

  const handleStatusChange = async (msg: ContactMessage, next: MessageStatus) => {
    setErrorMsg('');
    try {
      await updateContactMessageStatus(msg.id, next);
      await logActivity(profile, 'تحديث حالة رسالة', 'رسالة', msg.subject, MESSAGE_STATUS_LABELS[next]);
      await onRefresh();
    } catch {
      setErrorMsg('تعذر تحديث حالة الرسالة. يرجى المحاولة مجدداً.');
    }
  };

  const handleDeleteMsg = async (id: string) => {
    setErrorMsg('');
    try {
      await deleteContactMessage(id);
      await onRefresh();
    } catch {
      setErrorMsg('تعذر حذف الرسالة. يرجى المحاولة مجدداً.');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#15366B]">رسائل التواصل</h2>
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}
      <div className="bg-white rounded-2xl border border-[#DCE6F3] divide-y divide-[#EDF2F9]">
        {messages.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#556B8A]">لا توجد رسائل تواصل حالياً.</div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-[#15366B]">{msg.subject}</div>
                  <div className="text-xs text-[#5B708E]">
                    {msg.name}
                    {msg.email ? ` · ${msg.email}` : ''} · {formatFirestoreDateTime(msg.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={msg.status}
                    onChange={(e) => void handleStatusChange(msg, e.target.value as MessageStatus)}
                    className="px-3 py-1.5 rounded-lg border border-[#DCE6F3] bg-[#F5F8FC] text-xs font-semibold"
                  >
                    <option value="new">جديدة</option>
                    <option value="read">مقروءة</option>
                    <option value="replied">تم الرد</option>
                    <option value="archived">مؤرشفة</option>
                  </select>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteMsg(msg.id)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-[#3D5370] leading-relaxed whitespace-pre-line">{msg.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// 4. Download Analytics Manager
// ------------------------------------------------------------------
export function AnalyticsManager({
  events,
  apps,
}: {
  events: DownloadEvent[];
  apps: AppItem[];
}) {
  const [range, setRange] = useState<'today' | '7d' | '30d' | 'all' | 'custom'>('30d');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [appFilter, setAppFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');

  const filtered = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return events.filter((ev) => {
      if (appFilter !== 'all' && ev.appId !== appFilter && ev.appSlug !== appFilter) return false;
      if (platformFilter !== 'all' && ev.platform !== platformFilter) return false;

      const ts = getTimestampMs(ev.createdAt);
      if (!ts && range !== 'all') return false;
      if (range === 'today') return ts >= startOfToday.getTime();
      if (range === '7d') return ts >= now - 7 * 86400_000;
      if (range === '30d') return ts >= now - 30 * 86400_000;
      if (range === 'custom') {
        if (customStart && ts < Date.parse(customStart)) return false;
        if (customEnd && ts > Date.parse(customEnd) + 86400_000) return false;
      }
      return true;
    });
  }, [events, range, customStart, customEnd, appFilter, platformFilter]);

  const counts = useMemo(() => {
    return {
      pageViews: filtered.filter((e) => e.eventType === 'page_view').length,
      androidClicks: filtered.filter((e) => e.eventType === 'android_click' || (e.platform === 'android' && e.eventType !== 'page_view')).length,
      iosClicks: filtered.filter((e) => e.eventType === 'ios_click' || (e.platform === 'ios' && e.eventType !== 'page_view')).length,
      apkStarts: filtered.filter((e) => e.eventType === 'apk_download_start').length,
      storeVisits: filtered.filter((e) => e.eventType === 'store_visit').length,
    };
  }, [filtered]);

  const chartData = [
    { name: 'زيارات الصفحة', value: counts.pageViews },
    { name: 'نقرات Android', value: counts.androidClicks },
    { name: 'نقرات iOS', value: counts.iosClicks },
    { name: 'بدء تنزيل APK', value: counts.apkStarts },
    { name: 'زيارات المتاجر', value: counts.storeVisits },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-extrabold text-[#15366B]">إحصائيات التحميل والزيارات</h2>
        <p className="text-xs text-[#556B8A] mt-1">
          تميّز المنصة بدقة بين زيارة الصفحة، نقرة التحميل، بدء تنزيل الملف، وزيارة المتجر. لا تدّعي الإحصائيات معرفة عدد التثبيتات الفعلية داخل الأجهزة.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#DCE6F3] p-4 flex flex-wrap items-center gap-3">
        <select value={range} onChange={(e) => setRange(e.target.value as typeof range)} className="px-3 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm">
          <option value="today">اليوم</option>
          <option value="7d">آخر 7 أيام</option>
          <option value="30d">آخر 30 يوماً</option>
          <option value="all">الكل</option>
          <option value="custom">نطاق مخصص</option>
        </select>
        {range === 'custom' && (
          <>
            <input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="px-3 py-2 rounded-xl border border-[#DCE6F3] text-sm" />
            <input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="px-3 py-2 rounded-xl border border-[#DCE6F3] text-sm" />
          </>
        )}
        <select value={appFilter} onChange={(e) => setAppFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm">
          <option value="all">جميع التطبيقات</option>
          {apps.map((a) => (
            <option key={a.id} value={a.id}>{a.nameAr}</option>
          ))}
        </select>
        <select value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm">
          <option value="all">جميع الأنظمة</option>
          <option value="android">Android</option>
          <option value="ios">iOS</option>
          <option value="web">Web</option>
        </select>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {chartData.map((item) => (
          <div key={item.name} className="bg-white rounded-2xl border border-[#DCE6F3] p-4">
            <div className="text-xs text-[#5B708E]">{item.name}</div>
            <div className="mt-1 font-display text-2xl font-extrabold text-[#15366B] tabular-nums">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Recharts Bar Chart */}
      <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6">
        <h3 className="font-display text-base font-bold text-[#15366B] mb-4">ملخص الأحداث المسجلة</h3>
        <div className="h-64 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6EEF7" />
              <XAxis dataKey="name" tick={{ fill: '#4B607C', fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fill: '#4B607C', fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#2166C1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// 5. Users RBAC Manager
// ------------------------------------------------------------------
export function UsersManager({
  users,
  profile,
  onRefresh,
}: {
  users: UserProfile[];
  profile: UserProfile;
  onRefresh: () => Promise<void>;
}) {
  const isSuper = profile.role === 'super_admin';
  const [errorMsg, setErrorMsg] = useState('');

  const handleRoleChange = async (u: UserProfile, nextRole: UserRole) => {
    setErrorMsg('');
    try {
      await updateUserRoleAdmin(u.uid, nextRole, u.active);
      await logActivity(profile, 'تغيير صلاحية مستخدم', 'مستخدم', u.email, ROLE_LABELS[nextRole]);
      await onRefresh();
    } catch {
      setErrorMsg('تعذر تحديث صلاحية المستخدم. يرجى المحاولة مجدداً.');
    }
  };

  const handleToggleActive = async (u: UserProfile) => {
    setErrorMsg('');
    try {
      await updateUserRoleAdmin(u.uid, u.role, !u.active);
      await onRefresh();
    } catch {
      setErrorMsg('تعذر تحديث حالة الحساب. يرجى المحاولة مجدداً.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-extrabold text-[#15366B]">إدارة المستخدمين والصلاحيات</h2>
        <p className="text-sm text-[#556B8A]">
          الصلاحيات محمية على مستوى قاعدة البيانات (Firestore Rules): Super Admin تحكم كامل، Admin إدارة التطبيقات والمحتوى، Editor تحرير المحتوى والصور فقط.
        </p>
      </div>
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}
      <div className="bg-white rounded-2xl border border-[#DCE6F3] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-[#F5F8FC] border-b border-[#DCE6F3] text-[#4B607C]">
              <tr>
                <th className="py-3 px-4 font-bold">الاسم</th>
                <th className="py-3 px-4 font-bold">البريد الإلكتروني</th>
                <th className="py-3 px-4 font-bold">الدور</th>
                <th className="py-3 px-4 font-bold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF2F9]">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-bold text-[#15366B]">{u.displayName}</td>
                  <td className="py-3 px-4 text-xs text-[#4B607C]" dir="ltr">{u.email}</td>
                  <td className="py-3 px-4">
                    {isSuper && u.uid !== profile.uid ? (
                      <select
                        value={u.role}
                        onChange={(e) => void handleRoleChange(u, e.target.value as UserRole)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#DCE6F3] bg-[#F5F8FC] text-xs font-semibold"
                      >
                        <option value="viewer">مستخدم عادي</option>
                        <option value="editor">محرر محتوى</option>
                        <option value="admin">مشرف تطبيقات</option>
                        <option value="super_admin">مدير النظام</option>
                      </select>
                    ) : (
                      <span className="font-semibold text-xs text-[#15366B]">{ROLE_LABELS[u.role]}</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {isSuper && u.uid !== profile.uid ? (
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(u)}
                        className="text-xs font-bold text-[#2166C1] hover:underline cursor-pointer"
                      >
                        {u.active ? 'نشط (اضغط للتعطيل)' : 'معطّل (اضغط للتفعيل)'}
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-700">{u.active ? 'نشط' : 'معطّل'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// 6. Activity Logs
// ------------------------------------------------------------------
export function ActivityLogsManager({ logs }: { logs: ActivityLog[] }) {
  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl font-extrabold text-[#15366B]">سجل النشاطات</h2>
      <div className="bg-white rounded-2xl border border-[#DCE6F3] overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#556B8A]">لا توجد عمليات مسجلة بعد.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-[#F5F8FC] border-b border-[#DCE6F3] text-[#4B607C]">
                <tr>
                  <th className="py-3 px-4 font-bold">العملية</th>
                  <th className="py-3 px-4 font-bold">الكيان</th>
                  <th className="py-3 px-4 font-bold">المستخدم</th>
                  <th className="py-3 px-4 font-bold">التفاصيل</th>
                  <th className="py-3 px-4 font-bold">الوقت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F9]">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 font-bold text-[#15366B]">{log.action}</td>
                    <td className="py-3 px-4 text-xs">{log.entityType}: {log.entityName || '—'}</td>
                    <td className="py-3 px-4 text-xs">{log.actorName}</td>
                    <td className="py-3 px-4 text-xs text-[#4B607C]">{log.details || '—'}</td>
                    <td className="py-3 px-4 text-xs tabular-nums whitespace-nowrap">{formatFirestoreDateTime(log.createdAt)}</td>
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

// ------------------------------------------------------------------
// 7. Site Settings Manager
// ------------------------------------------------------------------
export function SettingsManager({
  settings,
  profile,
  dataCounts,
  onSaved,
}: {
  settings: SiteSettings;
  profile: UserProfile;
  dataCounts?: Record<keyof ResetDataOptions, number>;
  onSaved: () => Promise<void>;
}) {
  const isSuper = profile.role === 'super_admin';
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Production Data Reset State (Super Admin Only)
  const [resetOptions, setResetOptions] = useState<ResetDataOptions>({
    downloadEvents: true,
    contactMessages: true,
    appVersions: false,
    mediaFiles: false,
    faqs: false,
    apps: false,
  });
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState('');
  const [resetting, setResetting] = useState(false);
  const [resetResultMsg, setResetResultMsg] = useState('');
  const [resetErrorMsg, setResetErrorMsg] = useState('');

  const handleConfirmReset = async () => {
    if (!isSuper || confirmWord.trim() !== 'تصفير') return;
    setResetting(true);
    setResetErrorMsg('');
    setResetResultMsg('');
    try {
      const deleted = await resetDashboardData(resetOptions, profile);
      const totalDeleted = Object.values(deleted).reduce((sum, n) => sum + n, 0);
      setResetModalOpen(false);
      setConfirmWord('');
      setResetResultMsg(
        totalDeleted === 0
          ? 'البيانات المحددة مصفّرة بالفعل (0 سجلات).'
          : `تم التصفير بنجاح وحذف ${totalDeleted} سجلاً. أصبحت العدادات الآن صفراً وستُسجَّل البيانات الحقيقية تلقائياً.`
      );
      await onSaved();
    } catch {
      setResetErrorMsg('تعذر إتمام عملية التصفير. يرجى التأكد من الصلاحيات والمحاولة مجدداً.');
    } finally {
      setResetting(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isSuper) return;
    setSuccessMsg('');
    setErrorMsg('');
    const urlFields: (keyof SiteSettings)[] = [
      'facebookUrl',
      'twitterUrl',
      'youtubeUrl',
      'telegramUrl',
      'instagramUrl',
    ];
    for (const k of urlFields) {
      const val = String(form[k] || '').trim();
      if (val && !isSafeUrl(val)) {
        setErrorMsg('تحقق من أن روابط الشبكات الاجتماعية تبدأ بـ https:// أو http://.');
        return;
      }
    }
    setSaving(true);
    try {
      const { updatedAt: _omit, ...rest } = form;
      void _omit;
      await saveSiteSettings(rest);
      await logActivity(profile, 'تحديث إعدادات الموقع', 'إعدادات', form.siteName, 'حفظ الإعدادات العامة وSEO وروابط التواصل');
      await onSaved();
      setSuccessMsg('تم حفظ الإعدادات بنجاح.');
    } catch {
      setErrorMsg('تعذر حفظ الإعدادات. يرجى التأكد من الصلاحيات والمحاولة مجدداً.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-[#15366B]">إعدادات الموقع</h2>
          {!isSuper && (
            <p className="text-xs text-amber-700 mt-1">
              تعديل الإعدادات الحساسة متاح لمدير النظام (Super Admin) فقط.
            </p>
          )}
        </div>
        {isSuper && (
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer disabled:opacity-60">
            <SaveIcon className="w-4 h-4" />
            {saving ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}
          </button>
        )}
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckIcon className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#DCE6F3] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input disabled={!isSuper} value={form.siteName} onChange={(e) => setForm({ ...form, siteName: e.target.value })} placeholder="اسم الموقع" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.siteNameEn} onChange={(e) => setForm({ ...form, siteNameEn: e.target.value })} placeholder="ALTAFAWQ" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="الشعار النصي" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} placeholder="البريد الإلكتروني الرسمي" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} placeholder="رقم الهاتف" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} value={form.contactAddress} onChange={(e) => setForm({ ...form, contactAddress: e.target.value })} placeholder="العنوان" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <textarea disabled={!isSuper} rows={2} value={form.footerAbout} onChange={(e) => setForm({ ...form, footerAbout: e.target.value })} placeholder="وصف التذييل" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} placeholder="عنوان SEO" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} placeholder="وصف SEO" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.facebookUrl} onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })} placeholder="Facebook URL" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.instagramUrl} onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })} placeholder="Instagram URL" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.telegramUrl} onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })} placeholder="Telegram URL" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.youtubeUrl} onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })} placeholder="YouTube URL" className="px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
        <input disabled={!isSuper} dir="ltr" value={form.twitterUrl} onChange={(e) => setForm({ ...form, twitterUrl: e.target.value })} placeholder="X / Twitter URL" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm disabled:opacity-60" />
      </div>

      {/* Super Admin Production Reset Panel */}
      {isSuper && (
        <div className="bg-white rounded-2xl border border-red-200 p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangleIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-[#15366B]">
                تصفير بيانات لوحة التحكم (جاهزية الإطلاق)
              </h3>
              <p className="mt-1 text-xs text-[#4B607C] leading-relaxed">
                احذف البيانات التجريبية لتبدأ الإحصائيات والعدادات من الصفر وتعرض بيانات الزوار الحقيقية بعد رفع الموقع. يبقى سجل النشاطات الأمني محفوظاً وغير قابل للحذف للحفاظ على النزاهة.
              </p>
            </div>
          </div>

          {resetResultMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              {resetResultMsg}
            </div>
          )}
          {resetErrorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {resetErrorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                { key: 'downloadEvents', label: 'إحصائيات التحميل والزيارات', hint: 'يصفر جميع عدادات الرئيسية والتحليلات' },
                { key: 'contactMessages', label: 'رسائل التواصل', hint: 'حذف الرسائل التجريبية' },
                { key: 'appVersions', label: 'إصدارات التطبيقات', hint: 'حذف سجلات الإصدارات السابقة' },
                { key: 'mediaFiles', label: 'ملفات التحميل ومعرض الصور', hint: 'حذف الروابط المسجلة فقط' },
                { key: 'faqs', label: 'الأسئلة الشائعة', hint: 'حذف جميع الأسئلة الحالية' },
                { key: 'apps', label: 'التطبيقات', hint: 'تحذير: يحذف جميع التطبيقات المسجلة' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] hover:bg-[#EEF4FB] transition-colors cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={resetOptions[item.key]}
                  onChange={(e) =>
                    setResetOptions((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="mt-1 w-4 h-4 accent-red-600 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#15366B] flex items-center justify-between gap-2">
                    <span className="truncate">{item.label}</span>
                    {dataCounts && (
                      <span className="text-xs font-extrabold text-[#2166C1] tabular-nums shrink-0">
                        {dataCounts[item.key]}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#5B708E] mt-0.5">{item.hint}</div>
                </div>
              </label>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!Object.values(resetOptions).some(Boolean)}
              onClick={() => {
                setConfirmWord('');
                setResetErrorMsg('');
                setResetModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <RotateCcwIcon className="w-4 h-4" />
              <span>تصفير البيانات المحددة</span>
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0F2852]/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-lg font-extrabold text-[#15366B]">
              تأكيد تصفير البيانات
            </h3>
            <p className="text-sm text-[#4B607C] leading-relaxed">
              هذا الإجراء سيحذف السجلات المحددة نهائياً من قاعدة البيانات ولا يمكن التراجع عنه. للتأكيد اكتب كلمة{' '}
              <strong className="text-red-600">تصفير</strong> أدناه.
            </p>
            <input
              type="text"
              value={confirmWord}
              onChange={(e) => setConfirmWord(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (!resetting && confirmWord.trim() === 'تصفير') {
                    void handleConfirmReset();
                  }
                }
              }}
              placeholder="اكتب: تصفير"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE6F3] bg-[#F5F8FC] text-sm focus:outline-none focus:border-red-500"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                disabled={resetting}
                className="px-4 py-2 rounded-xl border border-[#DCE6F3] text-sm font-semibold text-[#4B607C] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                disabled={resetting || confirmWord.trim() !== 'تصفير'}
                className="px-5 py-2 rounded-xl bg-red-600 text-white text-sm font-bold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {resetting ? 'جارٍ التصفير...' : 'تأكيد التصفير'}
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
