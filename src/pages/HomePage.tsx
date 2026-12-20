import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftIcon,
  BookOpenIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DownloadIcon,
  MousePointerClickIcon,
  PlayIcon,
  RocketIcon,
  ShieldCheckIcon,
} from '../components/Icons';
import type { AppItem, SiteContent } from '../types/models';
import {
  APP_STATUS_META,
  hasActiveAndroidDownload,
  hasActiveIosDownload,
  navigateTo,
} from '../lib/utils';
import { PhoneShowcase } from '../components/PhoneShowcase';
import { AppIconFrame } from '../components/AppIconFrame';
import { ScrollReveal } from '../components/ScrollReveal';

interface HomePageProps {
  content: SiteContent;
  phoneScreenImageUrl?: string;
  apps: AppItem[];
  loading: boolean;
}

interface SlideDef {
  id: string;
  label: string;
}

export function HomePage({ content, phoneScreenImageUrl, apps, loading }: HomePageProps) {
  const effectivePhoneImage = phoneScreenImageUrl || content.heroPhoneImageUrl || '';
  const featuredApp = apps.find((a) => a.isFeatured) || apps[0];
  const featuredHref = featuredApp ? `/apps/${featuredApp.slug}` : '/apps';

  const slides = useMemo<SlideDef[]>(() => {
    const list: SlideDef[] = [
      { id: 'slide-hero', label: 'الرئيسية' },
      { id: 'slide-features', label: 'المميزات' },
      { id: 'slide-apps', label: 'تطبيقاتنا' },
    ];
    if (featuredApp) {
      list.push({ id: 'slide-featured', label: 'التطبيق المميز' });
    }
    list.push({ id: 'slide-cta', label: 'ابدأ الآن' });
    return list;
  }, [featuredApp]);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Enable gentle proximity scroll-snap only while viewing HomePage
  useEffect(() => {
    if (reducedMotion) return;
    const html = document.documentElement;
    const prev = html.style.scrollSnapType;
    html.style.scrollSnapType = 'y proximity';
    return () => {
      html.style.scrollSnapType = prev;
    };
  }, [reducedMotion]);

  // Track active slide as the user scrolls down
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const idx = slides.findIndex((s) => s.id === visible[0].target.id);
          if (idx !== -1) {
            setActiveSlideIndex(idx);
          }
        }
      },
      {
        threshold: [0.2, 0.4, 0.6, 0.8],
        rootMargin: '-72px 0px -10% 0px',
      }
    );

    slides.forEach((slide) => {
      const el = sectionRefs.current[slide.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [slides]);

  // Track smooth top scroll progress bar
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
        setScrollProgress(pct);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToSlide = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, index));
      const target = sectionRefs.current[slides[clamped].id];
      if (!target) return;
      setActiveSlideIndex(clamped);
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion, slides]
  );

  const registerRef = (id: string) => (el: HTMLElement | null) => {
    sectionRefs.current[id] = el;
  };

  const platformFeatures = [
    {
      title: content.feature1Title,
      desc: content.feature1Desc,
      icon: ShieldCheckIcon,
    },
    {
      title: content.feature2Title,
      desc: content.feature2Desc,
      icon: MousePointerClickIcon,
    },
    {
      title: content.feature3Title,
      desc: content.feature3Desc,
      icon: BookOpenIcon,
    },
    {
      title: content.feature4Title,
      desc: content.feature4Desc,
      icon: RocketIcon,
    },
  ];

  const currentLabel = String(activeSlideIndex + 1).padStart(2, '0');
  const totalLabel = String(slides.length).padStart(2, '0');

  return (
    <div className="relative">
      {/* Thin Top Scroll-Progress Hairline below Sticky Header */}
      <div
        className="fixed top-[72px] inset-x-0 z-30 h-[2.5px] bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-l from-[#15366B] via-[#2166C1] to-[#47B5E8] origin-right transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Side Vertical Scroll-Slideshow Navigator (Desktop: Circular orb -> expands smoothly on hover) */}
      <nav
        aria-label="التنقل بين شرائح الصفحة"
        className="hidden xl:flex fixed left-5 top-1/2 -translate-y-1/2 z-30 group/nav items-center justify-center w-12 h-12"
      >
        {/* Collapsed Circular Orb with Real Scroll Progress Ring */}
        <div
          aria-hidden="true"
          className="w-12 h-12 rounded-full bg-white/92 backdrop-blur-md border border-[#DCE6F3] shadow-[0_12px_30px_-12px_rgba(21,54,107,0.3)] flex items-center justify-center cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/nav:opacity-0 group-hover/nav:scale-75 group-focus-within/nav:opacity-0 group-focus-within/nav:scale-75"
        >
          <svg className="absolute inset-0 w-12 h-12 -rotate-90" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#E3ECF6"
              strokeWidth="2.5"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#2166C1"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={125.66}
              strokeDashoffset={125.66 * (1 - scrollProgress)}
              className="transition-[stroke-dashoffset] duration-150 ease-out"
            />
          </svg>
          <span className="relative text-[11px] font-extrabold text-[#15366B] tabular-nums select-none">
            {currentLabel}
          </span>
        </div>

        {/* Expanded Pill Controls (revealed smoothly on hover/focus) */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2 px-2.5 py-3.5 rounded-full bg-white/95 backdrop-blur-md border border-[#DCE6F3] shadow-[0_16px_38px_-14px_rgba(21,54,107,0.28)] origin-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-0 scale-50 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:scale-100 group-hover/nav:pointer-events-auto group-focus-within/nav:opacity-100 group-focus-within/nav:scale-100 group-focus-within/nav:pointer-events-auto">
          <button
            type="button"
            onClick={() => scrollToSlide(activeSlideIndex - 1)}
            disabled={activeSlideIndex === 0}
            aria-label="الشريحة السابقة"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#15366B] hover:bg-[#EAF3FD] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronUpIcon className="w-4 h-4" />
          </button>

          <div className="flex flex-col items-center gap-2 py-1">
            {slides.map((slide, idx) => {
              const active = idx === activeSlideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`الانتقال إلى ${slide.label}`}
                  aria-current={active ? 'true' : undefined}
                  title={slide.label}
                  className="group/dot relative flex items-center justify-center w-6 py-0.5 cursor-pointer"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      active
                        ? 'w-2 h-6 bg-[#2166C1]'
                        : 'w-2 h-2 bg-[#BBD0E8] group-hover/dot:bg-[#47B5E8]'
                    }`}
                  />
                  <span className="pointer-events-none absolute left-9 whitespace-nowrap rounded-lg bg-[#15366B] px-2.5 py-1 text-[11px] font-bold text-white opacity-0 -translate-x-1 transition-all duration-200 group-hover/dot:opacity-100 group-hover/dot:translate-x-0 shadow-sm">
                    {slide.label}
                  </span>
                </button>
              );
            })}
          </div>

          <span
            dir="ltr"
            className="text-[10px] font-bold text-[#15366B] tabular-nums select-none"
          >
            {currentLabel}/{totalLabel}
          </span>

          <button
            type="button"
            onClick={() => scrollToSlide(activeSlideIndex + 1)}
            disabled={activeSlideIndex === slides.length - 1}
            aria-label="الشريحة التالية"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[#15366B] hover:bg-[#EAF3FD] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronDownIcon className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Slide 1: Hero Section with Sweeping Royal/Sky Waves */}
      <section
        id="slide-hero"
        ref={registerRef('slide-hero')}
        className="relative overflow-hidden hero-wave-bg border-b border-[#E3ECF6] scroll-mt-[72px] snap-start lg:min-h-[calc(100vh-72px)] flex items-center"
      >
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-32 sm:h-44 lg:h-52"
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,120 C240,210 520,40 820,130 C1100,215 1290,150 1440,120 L1440,220 L0,220 Z"
            fill="#47B5E8"
            fillOpacity="0.18"
          />
          <path
            d="M0,150 C310,60 600,220 980,150 C1210,108 1340,160 1440,175 L1440,220 L0,220 Z"
            fill="#FFFFFF"
          />
        </svg>

        <div
          className="pointer-events-none hidden lg:block absolute -left-24 -top-12 bottom-6 w-[44%] rounded-br-[180px] bg-gradient-to-br from-[#47B5E8]/20 via-[#2166C1]/25 to-[#15366B]/90 -skew-x-6"
          aria-hidden="true"
        />

        <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 lg:pt-14 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 text-center lg:text-right">
              <h1
                className="font-display font-extrabold text-[#15366B] leading-[1.38]"
                style={{ fontSize: 'clamp(2.1rem, 4.1vw, 3.6rem)', textWrap: 'balance' }}
              >
                {content.heroTitle}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#3D5370] leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {content.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <a
                  href="/apps"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('/apps');
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#15366B] text-white text-sm sm:text-base font-bold hover:bg-[#2166C1] transition-colors shadow-md whitespace-nowrap"
                >
                  <DownloadIcon className="w-4 h-4" />
                  <span>{content.heroPrimaryCta}</span>
                </a>

                <a
                  href={featuredHref}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(featuredHref);
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#15366B] border border-[#2166C1]/45 text-sm sm:text-base font-bold hover:bg-[#F0F7FE] transition-colors whitespace-nowrap"
                >
                  <PlayIcon className="w-4 h-4 text-[#2166C1]" />
                  <span>{content.heroSecondaryCta}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <PhoneShowcase
                title={content.heroPhoneTitle || featuredApp?.nameAr || 'التفوق العلمي'}
                subtitle={content.heroPhoneSubtitle || featuredApp?.subtitleAr || 'الثانوية العامة اليمنية'}
                screenImageUrl={effectivePhoneImage}
                tilted
              />
            </div>
          </div>

          <div className="mt-10 lg:mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => scrollToSlide(1)}
              aria-label="النزول إلى الشريحة التالية"
              className="inline-flex flex-col items-center gap-1 text-xs font-semibold text-[#4B607C] hover:text-[#15366B] transition-colors cursor-pointer"
            >
              <span>استعرض أقسام المنصة</span>
              <ChevronDownIcon className="w-4 h-4 text-[#2166C1]" />
            </button>
          </div>
        </div>
      </section>

      {/* Slide 2: Platform Features Strip with Staggered Card Reveals */}
      <section
        id="slide-features"
        ref={registerRef('slide-features')}
        className="bg-white border-b border-[#E3ECF6] scroll-mt-[72px] snap-start lg:min-h-[68vh] flex items-center"
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <ScrollReveal variant="up" className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold text-[#2166C1] mb-2 tabular-nums">02 / {totalLabel}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#15366B]">
              {content.featuresTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#4B607C]">
              {content.appsSectionSubtitle}
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#E5EDF7]">
            {platformFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <ScrollReveal
                  key={`${idx}-${feat.title}`}
                  variant="up"
                  delay={idx * 90}
                  className="px-6 py-7 flex flex-col items-center text-center group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#EEF6FE] text-[#15366B] flex items-center justify-center mb-4 transition-transform duration-300 group-hover:-translate-y-1">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#15366B] mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-[#4B607C] leading-relaxed">{feat.desc}</p>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Slide 3: Dynamic Apps Section with Staggered Card Reveals */}
      <section
        id="slide-apps"
        ref={registerRef('slide-apps')}
        className="scroll-mt-[72px] snap-start lg:min-h-[68vh] flex items-center"
      >
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <ScrollReveal
            variant="up"
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"
          >
            <div>
              <p className="text-xs font-bold text-[#2166C1] mb-2 tabular-nums">03 / {totalLabel}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#15366B]">
                {content.appsSectionTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#4B607C]">
                {content.appsSectionSubtitle}
              </p>
            </div>
            <a
              href="/apps"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/apps');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2166C1] hover:text-[#15366B] transition-colors whitespace-nowrap"
            >
              <span>عرض جميع التطبيقات</span>
              <ArrowLeftIcon className="w-4 h-4" />
            </a>
          </ScrollReveal>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-48 rounded-3xl bg-white border border-[#E3ECF6] animate-pulse" />
            </div>
          ) : apps.length === 0 ? (
            <ScrollReveal variant="scale">
              <div className="bg-white rounded-3xl border border-[#DCE6F3] p-12 text-center app-card-shadow">
                <p className="text-base font-bold text-[#15366B]">لا توجد تطبيقات منشورة حالياً</p>
                <p className="text-sm text-[#4B607C] mt-2">
                  سيتم عرض التطبيقات الرسمية هنا فور نشرها.
                </p>
              </div>
            </ScrollReveal>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                apps.length > 1 ? 'md:grid-cols-2 lg:grid-cols-3' : 'max-w-4xl'
              } gap-6`}
            >
              {apps.map((app, idx) => {
                const statusMeta = APP_STATUS_META[app.status];
                const canDownload = hasActiveAndroidDownload(app) || hasActiveIosDownload(app);
                return (
                  <ScrollReveal
                    key={app.id}
                    variant="scale"
                    delay={idx * 100}
                    className="h-full"
                  >
                    <article className="h-full bg-white rounded-3xl border border-[#DCE6F3] p-6 sm:p-7 app-card-shadow card-lift flex flex-col gap-5 hover:border-[#2166C1]/40">
                      <div className="flex items-start gap-4">
                        <AppIconFrame src={app.iconUrl} alt={app.nameAr} size="lg" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs text-[#556B8A] mb-1">
                            <span>{app.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className={`font-semibold ${statusMeta.textClass}`}>
                              {statusMeta.label}
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-extrabold text-[#15366B] truncate">
                            {app.nameAr}
                          </h3>
                          {app.subtitleAr && (
                            <p className="text-xs font-medium text-[#4B607C] mt-0.5">
                              {app.subtitleAr}
                            </p>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-[#3D5370] leading-relaxed">
                        {app.shortDescription}
                      </p>

                      <div className="mt-auto pt-4 border-t border-[#EDF2F9] flex flex-wrap items-center gap-3">
                        <a
                          href={`/apps/${app.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo(`/apps/${app.slug}`);
                          }}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#2166C1]/45 text-[#15366B] text-sm font-bold hover:bg-[#F0F7FE] transition-colors whitespace-nowrap"
                        >
                          تفاصيل التطبيق
                        </a>
                        <a
                          href={`/apps/${app.slug}/download`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateTo(`/apps/${app.slug}/download`);
                          }}
                          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap ${
                            canDownload
                              ? 'bg-[#15366B] text-white hover:bg-[#2166C1]'
                              : 'bg-[#EEF4FB] text-[#15366B] hover:bg-[#E1ECFA]'
                          }`}
                        >
                          <DownloadIcon className="w-4 h-4" />
                          <span>{canDownload ? 'تحميل التطبيق' : 'خيارات التحميل'}</span>
                        </a>
                      </div>
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Slide 4: Featured App Spotlight with Directional Split Reveals */}
      {featuredApp && (
        <section
          id="slide-featured"
          ref={registerRef('slide-featured')}
          className="scroll-mt-[72px] snap-start lg:min-h-[78vh] flex items-center"
        >
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <ScrollReveal variant="scale">
              <div className="bg-white rounded-[32px] border border-[#DCE6F3] overflow-hidden soft-panel-shadow">
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <ScrollReveal
                    variant="right"
                    delay={100}
                    className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#2166C1] mb-3">
                      <span className="tabular-nums">04 / {totalLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>التطبيق المميز</span>
                    </div>
                    <div className="flex items-center gap-4 mb-5">
                      <AppIconFrame src={featuredApp.iconUrl} alt={featuredApp.nameAr} size="md" />
                      <div>
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#15366B]">
                          {featuredApp.nameAr}
                        </h2>
                        <p className="text-sm text-[#4B607C]">
                          {featuredApp.subtitleAr || featuredApp.targetAudience}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-[#3D5370] leading-relaxed max-w-xl">
                      {featuredApp.fullDescription || featuredApp.shortDescription}
                    </p>

                    {featuredApp.features && featuredApp.features.length > 0 && (
                      <ul className="mt-6 space-y-2.5 text-sm text-[#192B45]">
                        {featuredApp.features.slice(0, 4).map((feat, idx) => (
                          <li key={`${idx}-${feat}`}>
                            <ScrollReveal variant="up" delay={180 + idx * 70}>
                              <div className="flex items-center gap-2.5">
                                <ShieldCheckIcon className="w-4 h-4 text-[#2166C1] shrink-0" />
                                <span>{feat}</span>
                              </div>
                            </ScrollReveal>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <a
                        href={`/apps/${featuredApp.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(`/apps/${featuredApp.slug}`);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15366B] text-white text-sm font-bold hover:bg-[#2166C1] transition-colors"
                      >
                        اكتشف التطبيق
                      </a>
                      <a
                        href={`/apps/${featuredApp.slug}/download`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(`/apps/${featuredApp.slug}/download`);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#2166C1]/45 text-[#15366B] text-sm font-bold hover:bg-[#F0F7FE] transition-colors"
                      >
                        <DownloadIcon className="w-4 h-4" />
                        صفحة التحميل
                      </a>
                    </div>
                  </ScrollReveal>

                  <ScrollReveal
                    variant="left"
                    delay={160}
                    className="lg:col-span-5 bg-gradient-to-br from-[#EDF5FE] via-[#E1EEFC] to-[#CFE4FA] p-8 sm:p-10 flex items-center justify-center"
                  >
                    <PhoneShowcase
                      title={featuredApp.nameAr}
                      subtitle={featuredApp.subtitleAr || 'الثانوية العامة اليمنية'}
                      screenImageUrl={effectivePhoneImage}
                    />
                  </ScrollReveal>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* Slide 5: Download Call-to-Action Banner */}
      <section
        id="slide-cta"
        ref={registerRef('slide-cta')}
        className="scroll-mt-[72px] snap-start pt-10 pb-4"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal variant="scale" duration={700}>
            <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-l from-[#15366B] via-[#1C4D94] to-[#2166C1] px-8 py-14 sm:px-12 sm:py-16 text-center text-white soft-panel-shadow">
              <div className="relative z-10 max-w-2xl mx-auto">
                <p className="text-xs font-bold text-sky-200 mb-3 tabular-nums">
                  {totalLabel} / {totalLabel}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-[1.44]">
                  {content.ctaTitle}
                </h2>
                <p className="mt-4 text-sm sm:text-base text-sky-100 leading-relaxed">
                  {content.ctaSubtitle}
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                  <a
                    href="/apps"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('/apps');
                    }}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white text-[#15366B] text-sm sm:text-base font-bold hover:bg-sky-50 transition-colors shadow-md"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    <span>تصفح التطبيقات الآن</span>
                  </a>
                  <a
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('/contact');
                    }}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-white/40 text-white text-sm sm:text-base font-bold hover:bg-white/10 transition-colors"
                  >
                    <span>تواصل معنا</span>
                  </a>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
