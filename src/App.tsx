import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, testConnection } from './lib/firebase';
import {
  fetchPhoneScreenMedia,
  fetchPublishedApps,
  fetchPublishedFaqs,
  fetchSiteContent,
  fetchSiteSettings,
} from './lib/api';
import {
  DEFAULT_CONTENT,
  DEFAULT_SETTINGS,
} from './lib/defaults';
import type { AppItem, FaqItem, PhoneScreenMedia, SiteContent, SiteSettings } from './types/models';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicLayout } from './components/PublicLayout';
import { HomePage } from './pages/HomePage';
import { AppsPage } from './pages/AppsPage';
import { AppDetailPage } from './pages/AppDetailPage';
import { AppDownloadPage } from './pages/AppDownloadPage';
import {
  AboutPage,
  ContactPage,
  DownloadUnavailablePage,
  FaqPage,
  LegalPage,
  NotFoundPage,
} from './pages/InfoPages';
const AdminDashboard = lazy(() =>
  import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => window.location.pathname || '/');
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [phoneScreen, setPhoneScreen] = useState<PhoneScreenMedia | null>(null);
  const [apps, setApps] = useState<AppItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const loadPublicData = useCallback(async () => {
    try {
      const [s, c, p, a, f] = await Promise.all([
        fetchSiteSettings(),
        fetchSiteContent(),
        fetchPhoneScreenMedia(),
        fetchPublishedApps(),
        fetchPublishedFaqs(),
      ]);
      setSettings(s);
      setContent(c);
      setPhoneScreen(p);
      setApps(a);
      setFaqs(f);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
    });
    void loadPublicData();
    return unsub;
  }, [loadPublicData]);

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Normalize trailing slash
  const path = currentPath.length > 1 ? currentPath.replace(/\/+$/, '') : currentPath;

  // Dynamic SEO title syncing
  useEffect(() => {
    if (path === '/') {
      document.title = settings.seoTitle || 'التفوق – ALTAFAWQ | بوابتك نحو التميز العلمي';
    } else if (path === '/apps') {
      document.title = 'جميع التطبيقات | التفوق – ALTAFAWQ';
    } else if (path === '/about') {
      document.title = 'عن المنصة | التفوق – ALTAFAWQ';
    } else if (path === '/faq') {
      document.title = 'الأسئلة الشائعة | التفوق – ALTAFAWQ';
    } else if (path === '/contact') {
      document.title = 'تواصل معنا | التفوق – ALTAFAWQ';
    } else if (path === '/privacy') {
      document.title = 'سياسة الخصوصية | التفوق – ALTAFAWQ';
    } else if (path === '/terms') {
      document.title = 'شروط الاستخدام | التفوق – ALTAFAWQ';
    } else if (path.startsWith('/tbmd')) {
      document.title = 'لوحة التحكم الإدارية | التفوق';
    }

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, contentVal: string) => {
      if (!contentVal) return;
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.content = contentVal;
    };

    if (settings.seoDescription) {
      setMeta('meta[name="description"]', 'name', 'description', settings.seoDescription);
      setMeta('meta[property="og:description"]', 'property', 'og:description', settings.seoDescription);
    }
    if (document.title) {
      setMeta('meta[property="og:title"]', 'property', 'og:title', document.title);
    }

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (path === '/tbmd' || path.startsWith('/tbmd/')) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = 'noindex, nofollow';
    } else if (robotsMeta) {
      robotsMeta.remove();
    }
  }, [path, settings.seoTitle, settings.seoDescription]);

  // Admin Dashboard Route (independent layout, lazy-loaded)
  if (path === '/tbmd' || path.startsWith('/tbmd/')) {
    return (
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] text-[#15366B] font-semibold">
              جارٍ تحميل لوحة التحكم...
            </div>
          }
        >
          <AdminDashboard
            authUser={authUser}
            authReady={authReady}
            settings={settings}
            content={content}
            phoneScreen={phoneScreen}
            onPublicDataChanged={loadPublicData}
          />
        </Suspense>
      </ErrorBoundary>
    );
  }

  // Dynamic App Routes: /apps/:slug and /apps/:slug/download
  const downloadMatch = path.match(/^\/apps\/([^/]+)\/download$/);
  const detailMatch = !downloadMatch ? path.match(/^\/apps\/([^/]+)$/) : null;

  let pageView: ReactNode;

  if (path === '/') {
    pageView = (
      <HomePage
        content={content}
        phoneScreenImageUrl={phoneScreen?.dataUrl || content.heroPhoneImageUrl || ''}
        apps={apps}
        loading={loadingPublic}
      />
    );
  } else if (path === '/apps') {
    pageView = <AppsPage apps={apps} loading={loadingPublic} />;
  } else if (downloadMatch) {
    const slug = decodeURIComponent(downloadMatch[1]);
    const found = apps.find((a) => a.slug === slug);
    pageView = found ? <AppDownloadPage app={found} /> : <DownloadUnavailablePage />;
  } else if (detailMatch) {
    const slug = decodeURIComponent(detailMatch[1]);
    const found = apps.find((a) => a.slug === slug);
    pageView = found ? <AppDetailPage app={found} faqs={faqs} /> : <NotFoundPage />;
  } else if (path === '/about') {
    pageView = <AboutPage content={content} />;
  } else if (path === '/faq') {
    pageView = <FaqPage faqs={faqs} />;
  } else if (path === '/contact') {
    pageView = <ContactPage settings={settings} />;
  } else if (path === '/privacy') {
    pageView = <LegalPage title={content.privacyTitle} body={content.privacyBody} />;
  } else if (path === '/terms') {
    pageView = <LegalPage title={content.termsTitle} body={content.termsBody} />;
  } else if (path === '/download-unavailable') {
    pageView = <DownloadUnavailablePage />;
  } else {
    pageView = <NotFoundPage />;
  }

  return (
    <ErrorBoundary>
      <PublicLayout currentPath={path} settings={settings} apps={apps}>
        {pageView}
      </PublicLayout>
    </ErrorBoundary>
  );
}
