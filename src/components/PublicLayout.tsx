import React, { useState } from 'react';
import {
  CloseIcon,
  DownloadIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  MenuIcon,
  PhoneIcon,
  SendIcon,
  TwitterIcon,
  YoutubeIcon,
} from './Icons';
import { AltafawqLogo } from './AltafawqLogo';
import type { AppItem, SiteSettings } from '../types/models';
import { isSafeUrl, navigateTo } from '../lib/utils';

interface PublicLayoutProps {
  currentPath: string;
  settings: SiteSettings;
  apps: AppItem[];
  children: React.ReactNode;
}

const NAV_LINKS = [
  { href: '/', label: 'الرئيسية' },
  { href: '/apps', label: 'تطبيقاتنا' },
  { href: '/about', label: 'عن المنصة' },
  { href: '/faq', label: 'الأسئلة الشائعة' },
  { href: '/contact', label: 'تواصل معنا' },
];

export function PublicLayout({ currentPath, settings, apps, children }: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return currentPath === '/';
    return currentPath === href || currentPath.startsWith(`${href}/`);
  };

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigateTo(href);
  };

  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#192B45]">
      {/* Sticky Single-Row RTL Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E3ECF6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            className="whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2166C1] rounded-lg"
            aria-label="العودة إلى الرئيسية - التفوق"
          >
            <AltafawqLogo variant="compact" />
          </a>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 text-[15px] font-semibold text-[#334B6B]" aria-label="التنقل الرئيسي">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNav(e, link.href)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'text-[#15366B]' : 'text-[#4B607C] hover:text-[#15366B]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[2px] h-[2.5px] rounded-full bg-[#2166C1]" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary CTA + Mobile Drawer Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/apps"
              onClick={(e) => handleNav(e, '/apps')}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#15366B] text-white text-sm font-semibold hover:bg-[#2166C1] transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <DownloadIcon className="w-4 h-4" />
              <span>استكشف التطبيقات</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#DCE6F3] text-[#15366B] hover:bg-[#F5F8FC] transition-colors cursor-pointer"
              aria-label="فتح القائمة"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#0F2852]/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col p-5">
            <div className="flex items-center justify-between pb-4 border-b border-[#E3ECF6]">
              <AltafawqLogo variant="compact" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-[#4B607C] hover:bg-[#F5F8FC] cursor-pointer"
                aria-label="إغلاق القائمة"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex flex-col gap-1 py-4" aria-label="قائمة الهاتف">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNav(e, link.href)}
                  className={`px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                    isActive(link.href)
                      ? 'bg-[#EAF3FD] text-[#15366B]'
                      : 'text-[#3D5370] hover:bg-[#F5F8FC]'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-auto pt-4 border-t border-[#E3ECF6]">
              <a
                href="/apps"
                onClick={(e) => handleNav(e, '/apps')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#15366B] text-white text-sm font-semibold hover:bg-[#2166C1] transition-colors"
              >
                <DownloadIcon className="w-4 h-4" />
                استكشف التطبيقات
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Quiet, Structured RTL Footer */}
      <footer className="bg-[#15366B] text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div>
              <AltafawqLogo variant="light" showTagline />
              <p className="mt-4 text-sm text-sky-100/85 leading-relaxed">
                {settings.footerAbout}
              </p>
            </div>

            {/* Site Pages */}
            <div>
              <h3 className="text-base font-bold text-white mb-4">روابط المنصة</h3>
              <ul className="space-y-2.5 text-sm text-sky-100/85">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => handleNav(e, link.href)}
                      className="hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dynamic Apps Column */}
            <div>
              <h3 className="text-base font-bold text-white mb-4">التطبيقات</h3>
              <ul className="space-y-2.5 text-sm text-sky-100/85">
                {apps.length === 0 ? (
                  <li className="text-sky-200/70">لا توجد تطبيقات منشورة حالياً</li>
                ) : (
                  apps.slice(0, 5).map((app) => (
                    <li key={app.id}>
                      <a
                        href={`/apps/${app.slug}`}
                        onClick={(e) => handleNav(e, `/apps/${app.slug}`)}
                        className="hover:text-white transition-colors"
                      >
                        {app.nameAr}
                      </a>
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Contact & Legal */}
            <div>
              <h3 className="text-base font-bold text-white mb-4">التواصل والسياسات</h3>
              <ul className="space-y-2.5 text-sm text-sky-100/85">
                {settings.contactEmail && (
                  <li className="flex items-center gap-2">
                    <MailIcon className="w-4 h-4 text-[#47B5E8] shrink-0" />
                    <span dir="ltr">{settings.contactEmail}</span>
                  </li>
                )}
                {settings.contactPhone && (
                  <li className="flex items-center gap-2">
                    <PhoneIcon className="w-4 h-4 text-[#47B5E8] shrink-0" />
                    <span dir="ltr" className="tabular-nums">{settings.contactPhone}</span>
                  </li>
                )}
                {settings.contactAddress && (
                  <li className="flex items-center gap-2">
                    <MapPinIcon className="w-4 h-4 text-[#47B5E8] shrink-0" />
                    <span>{settings.contactAddress}</span>
                  </li>
                )}
                <li className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                  <a
                    href="/privacy"
                    onClick={(e) => handleNav(e, '/privacy')}
                    className="hover:text-white underline underline-offset-4 transition-colors"
                  >
                    سياسة الخصوصية
                  </a>
                  <span aria-hidden="true" className="text-sky-300/50">·</span>
                  <a
                    href="/terms"
                    onClick={(e) => handleNav(e, '/terms')}
                    className="hover:text-white underline underline-offset-4 transition-colors"
                  >
                    شروط الاستخدام
                  </a>
                </li>
              </ul>

              {/* Social Links (rendered only when configured) */}
              {(isSafeUrl(settings.facebookUrl) ||
                isSafeUrl(settings.telegramUrl) ||
                isSafeUrl(settings.youtubeUrl) ||
                isSafeUrl(settings.twitterUrl) ||
                isSafeUrl(settings.instagramUrl)) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {isSafeUrl(settings.facebookUrl) && (
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Facebook"
                      title="Facebook"
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#2166C1] text-sky-100 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <FacebookIcon className="w-4 h-4" />
                    </a>
                  )}
                  {isSafeUrl(settings.telegramUrl) && (
                    <a
                      href={settings.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Telegram"
                      title="Telegram"
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#2166C1] text-sky-100 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <SendIcon className="w-4 h-4" />
                    </a>
                  )}
                  {isSafeUrl(settings.youtubeUrl) && (
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="YouTube"
                      title="YouTube"
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#2166C1] text-sky-100 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <YoutubeIcon className="w-4 h-4" />
                    </a>
                  )}
                  {isSafeUrl(settings.twitterUrl) && (
                    <a
                      href={settings.twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Twitter / X"
                      title="X"
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#2166C1] text-sky-100 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <TwitterIcon className="w-4 h-4" />
                    </a>
                  )}
                  {isSafeUrl(settings.instagramUrl) && (
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                      title="Instagram"
                      className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#2166C1] text-sky-100 hover:text-white flex items-center justify-center transition-colors"
                    >
                      <InstagramIcon className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sky-100/75">
            <p>
              © <span className="tabular-nums">{year}</span> {settings.siteName} ({settings.siteNameEn}) — جميع الحقوق محفوظة.
            </p>
            <p>{settings.tagline}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
