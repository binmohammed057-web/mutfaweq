import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  HomeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SearchIcon,
  SendIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import type { FaqItem, SiteContent, SiteSettings } from '../types/models';
import { contactFormSchema } from '../types/models';
import { ASSET_PATHS } from '../lib/defaults';
import { submitContactMessage } from '../lib/api';
import { navigateTo } from '../lib/utils';

// ------------------------------------------------------------------
// About Page
// ------------------------------------------------------------------
export function AboutPage({ content }: { content: SiteContent }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-[32px] border border-[#DCE6F3] overflow-hidden soft-panel-shadow">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#15366B]">
              {content.aboutTitle}
            </h1>
            <p className="mt-5 text-sm sm:text-base text-[#3D5370] leading-relaxed whitespace-pre-line">
              {content.aboutBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="/apps"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/apps');
                }}
                className="px-6 py-3 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors"
              >
                استكشف تطبيقاتنا
              </a>
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/contact');
                }}
                className="px-6 py-3 rounded-xl border border-[#2166C1]/45 text-[#15366B] text-sm font-bold hover:bg-[#F0F7FE] transition-colors"
              >
                تواصل معنا
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] bg-[#E8F1FC]">
            <img
              src={ASSET_PATHS.aboutWorkspace}
              alt="مساحة تعلم علمية حديثة"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#DCE6F3] p-8 app-card-shadow">
          <h2 className="font-display text-xl font-extrabold text-[#15366B] mb-3">رؤيتنا</h2>
          <p className="text-sm sm:text-base text-[#3D5370] leading-relaxed">
            {content.aboutVision}
          </p>
        </div>
        <div className="bg-white rounded-3xl border border-[#DCE6F3] p-8 app-card-shadow">
          <h2 className="font-display text-xl font-extrabold text-[#15366B] mb-3">رسالتنا</h2>
          <p className="text-sm sm:text-base text-[#3D5370] leading-relaxed">
            {content.aboutMission}
          </p>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// FAQ Page
// ------------------------------------------------------------------
export function FaqPage({ faqs }: { faqs: FaqItem[] }) {
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  useEffect(() => {
    if (!openId && faqs.length > 0) {
      setOpenId(faqs[0].id);
    }
  }, [faqs, openId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  }, [faqs, search]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#15366B]">
          الأسئلة الشائعة
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4B607C]">
          إجابات واضحة حول منصة التفوق والتطبيقات وروابط التحميل
        </p>

        <div className="relative max-w-md mx-auto mt-6">
          <SearchIcon className="w-4 h-4 text-[#6B809D] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث في الأسئلة..."
            className="w-full pr-10 pl-4 py-3 rounded-2xl bg-white border border-[#DCE6F3] text-sm focus:outline-none focus:border-[#2166C1] focus:ring-2 focus:ring-[#2166C1]/15"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-[#DCE6F3] divide-y divide-[#E6EEF7] px-6 sm:px-8 soft-panel-shadow">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#4B607C]">
            لا توجد أسئلة مطابقة لبحثك حالياً.
          </div>
        ) : (
          filtered.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full flex items-center justify-between gap-4 text-right font-bold text-[#15366B] cursor-pointer"
                >
                  <span className="text-base">{faq.question}</span>
                  <ChevronDownIcon
                    className={`w-5 h-5 text-[#2166C1] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm sm:text-base text-[#3D5370] leading-relaxed">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Contact Page
// ------------------------------------------------------------------
export function ContactPage({ settings }: { settings: SiteSettings }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sent, setSent] = useState(false);
  const [lastSubmitAt, setLastSubmitAt] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Basic client-side cooldown guard
    if (Date.now() - lastSubmitAt < 10_000) {
      setErrorMsg('يرجى الانتظار قليلاً قبل إرسال رسالة جديدة.');
      return;
    }

    const parsed = contactFormSchema.safeParse({ name, email, subject, message });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'يرجى التحقق من البيانات المدخلة.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage(parsed.data);
      setLastSubmitAt(Date.now());
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setErrorMsg('تعذر إرسال الرسالة حالياً. يرجى المحاولة مرة أخرى لاحقاً.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#15366B]">
          تواصل معنا
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#4B607C]">
          نسعد باستفساراتكم وملاحظاتكم واقتراحاتكم حول منصة التفوق وتطبيقاتها
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE6F3] p-7 sm:p-9 soft-panel-shadow">
          {sent ? (
            <div className="py-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <CheckCircleIcon className="w-7 h-7" />
              </div>
              <h2 className="font-display text-xl font-bold text-[#15366B]">
                تم إرسال رسالتك بنجاح
              </h2>
              <p className="mt-2 text-sm text-[#4B607C]">
                شكراً لتواصلك معنا. سنقوم بمراجعة رسالتك والرد عليك في أقرب وقت ممكن.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-6 px-6 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer"
              >
                إرسال رسالة أخرى
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-[#15366B] mb-1.5">الاسم *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={120}
                  placeholder="الاسم الكامل"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F8FC] border border-[#DCE6F3] text-sm focus:outline-none focus:bg-white focus:border-[#2166C1]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#15366B] mb-1.5">
                  البريد الإلكتروني (اختياري)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={160}
                  dir="ltr"
                  placeholder="yourname@domain.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F8FC] border border-[#DCE6F3] text-sm focus:outline-none focus:bg-white focus:border-[#2166C1]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#15366B] mb-1.5">موضوع الرسالة *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  maxLength={180}
                  placeholder="مثال: استفسار عن تطبيق التفوق العلمي"
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F8FC] border border-[#DCE6F3] text-sm focus:outline-none focus:bg-white focus:border-[#2166C1]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#15366B] mb-1.5">نص الرسالة *</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={3000}
                  placeholder="اكتب رسالتك هنا..."
                  className="w-full px-4 py-3 rounded-xl bg-[#F5F8FC] border border-[#DCE6F3] text-sm focus:outline-none focus:bg-white focus:border-[#2166C1] resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors disabled:opacity-60 cursor-pointer"
              >
                <SendIcon className="w-4 h-4" />
                <span>{submitting ? 'جارٍ الإرسال...' : 'إرسال الرسالة'}</span>
              </button>
            </form>
          )}
        </div>

        {/* Contact Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl border border-[#DCE6F3] p-7 app-card-shadow space-y-5">
            <h2 className="font-display text-xl font-extrabold text-[#15366B]">بيانات التواصل</h2>
            {settings.contactEmail && (
              <div className="flex items-start gap-3">
                <MailIcon className="w-5 h-5 text-[#2166C1] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-[#5B708E]">البريد الإلكتروني</div>
                  <div className="text-sm font-semibold text-[#15366B]" dir="ltr">
                    {settings.contactEmail}
                  </div>
                </div>
              </div>
            )}
            {settings.contactPhone && (
              <div className="flex items-start gap-3">
                <PhoneIcon className="w-5 h-5 text-[#2166C1] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-[#5B708E]">الهاتف</div>
                  <div className="text-sm font-semibold text-[#15366B] tabular-nums" dir="ltr">
                    {settings.contactPhone}
                  </div>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3">
              <MapPinIcon className="w-5 h-5 text-[#2166C1] mt-0.5 shrink-0" />
              <div>
                <div className="text-xs text-[#5B708E]">الموقع</div>
                <div className="text-sm font-semibold text-[#15366B]">
                  {settings.contactAddress || 'الجمهورية اليمنية'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Legal Page (Privacy Policy / Terms of Use)
// ------------------------------------------------------------------
export function LegalPage({ title, body }: { title: string; body: string }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl border border-[#DCE6F3] p-8 sm:p-12 soft-panel-shadow">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-[#EEF6FE] text-[#2166C1] flex items-center justify-center">
            <ShieldCheckIcon className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#15366B]">
            {title}
          </h1>
        </div>
        <div className="text-sm sm:text-base text-[#3D5370] leading-[1.94] whitespace-pre-line">
          {body}
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// System Pages: Download Unavailable & 404
// ------------------------------------------------------------------
export function DownloadUnavailablePage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="bg-white rounded-3xl border border-[#DCE6F3] p-10 soft-panel-shadow">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-5">
          <AlertTriangleIcon className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#15366B]">
          رابط التحميل غير متاح حالياً
        </h1>
        <p className="mt-3 text-sm text-[#4B607C] leading-relaxed">
          قد يكون هذا الإصدار قيد التحديث أو أن صلاحية الرابط انتهت. يمكنك العودة إلى صفحة التطبيقات للاطلاع على الحالة الحالية.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo('/apps')}
            className="px-6 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer"
          >
            استعراض التطبيقات
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="px-6 py-2.5 rounded-xl border border-[#DCE6F3] text-[#15366B] text-sm font-bold hover:bg-[#F5F8FC] cursor-pointer"
          >
            الرئيسية
          </button>
        </div>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="bg-white rounded-3xl border border-[#DCE6F3] p-10 soft-panel-shadow">
        <div className="font-display text-6xl font-extrabold text-[#2166C1] tabular-nums mb-2">
          404
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#15366B]">
          الصفحة غير موجودة
        </h1>
        <p className="mt-3 text-sm text-[#4B607C] leading-relaxed">
          يبدو أن الرابط الذي حاولت الوصول إليه غير صحيح أو تم نقل الصفحة.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] cursor-pointer"
          >
            <HomeIcon className="w-4 h-4" />
            العودة إلى الرئيسية
          </button>
          <button
            type="button"
            onClick={() => navigateTo('/apps')}
            className="px-6 py-2.5 rounded-xl border border-[#DCE6F3] text-[#15366B] text-sm font-bold hover:bg-[#F5F8FC] cursor-pointer"
          >
            تطبيقاتنا
          </button>
        </div>
      </div>
    </div>
  );
}
