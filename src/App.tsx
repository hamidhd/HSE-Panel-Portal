import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { AppsCatalogView } from './components/AppsCatalogView';
import { IntegratedViewer } from './components/IntegratedViewer';
import { OverviewView } from './components/OverviewView';
import { QuickEditModal } from './components/QuickEditModal';
import { SettingsDeployView } from './components/SettingsDeployView';
import { Sidebar } from './components/Sidebar';
import {
  DEFAULT_PORTAL_CONFIG,
  STATS_EXCLUDED_APP_IDS,
  STORAGE_KEY,
} from './data/defaultPortalData';
import {
  HeadlineKpis,
  PortalConfigState,
  PortalView,
  SyncAppStatus,
} from './types/portal';
import { mergePortalConfig } from './utils/configMerge';
import { safeGetOrigin } from './utils/format';
import { hasConfiguredEndpoints, syncLiveStats } from './utils/liveStats';

const VIEW_LABELS: Record<PortalView, string> = {
  overview: 'داشبورد مرکزی',
  apps: 'سامانه‌ها و دسترسی سریع',
  analytics: 'تحلیل و نمودارها',
  viewer: 'نمایش یکپارچه سامانه',
  settings: 'تنظیمات و اتصال داده',
};

const CURRENT_APP_VERSION =
  typeof __PORTAL_APP_VERSION__ !== 'undefined'
    ? __PORTAL_APP_VERSION__
    : '1.5.0';

const CURRENT_BUILD_VERSION =
  typeof __PORTAL_BUILD_VERSION__ !== 'undefined'
    ? __PORTAL_BUILD_VERSION__
    : 'dev';

function loadInitialConfig(): PortalConfigState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PORTAL_CONFIG;
    const parsed = JSON.parse(raw) as Partial<PortalConfigState>;
    return mergePortalConfig(parsed);
  } catch {
    return DEFAULT_PORTAL_CONFIG;
  }
}

export default function App() {
  const [config, setConfig] = useState<PortalConfigState>(loadInitialConfig);
  const [activeView, setActiveView] = useState<PortalView>('overview');
  const [selectedViewerAppId, setSelectedViewerAppId] = useState<string>('safe');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResults, setSyncResults] = useState<SyncAppStatus[]>([]);
  const [updateAvailableVersion, setUpdateAvailableVersion] = useState<
    string | null
  >(null);

  const syncingRef = useRef(false);
  const lastSyncAttemptRef = useRef(0);
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [config]);

  const handleSyncNow = useCallback(
    async (overrideConfig?: PortalConfigState) => {
      if (syncingRef.current) return;
      const targetConfig = overrideConfig ?? configRef.current;
      if (!hasConfiguredEndpoints(targetConfig)) {
        setSyncResults([
          {
            target: 'همگام‌سازی',
            ok: false,
            message: 'ابتدا آدرس API تجمیعی یا API اختصاصی سامانه‌ها را وارد کنید.',
            checkedAt: new Intl.DateTimeFormat('fa-IR', {
              hour: '2-digit',
              minute: '2-digit',
            }).format(new Date()),
          },
        ]);
        return;
      }
      syncingRef.current = true;
      lastSyncAttemptRef.current = Date.now();
      setSyncing(true);
      try {
        const { nextStats, results } = await syncLiveStats(targetConfig);
        setSyncResults(results);
        setConfig((prev) => ({ ...prev, stats: nextStats }));
      } finally {
        syncingRef.current = false;
        setSyncing(false);
      }
    },
    []
  );

  // Centralized automatic sync across all portal views (mount, interval, focus, and embedded app updates)
  const autoSyncEnabled = config.autoSyncEnabled !== false;
  const autoSyncIntervalMs =
    Math.max(15, config.autoSyncIntervalSeconds ?? 60) * 1000;
  const endpointsReady = hasConfiguredEndpoints(config);

  useEffect(() => {
    if (!autoSyncEnabled || !endpointsReady) return;
    void handleSyncNow();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void handleSyncNow();
      }
    }, autoSyncIntervalMs);

    const onVisibilityOrFocus = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastSyncAttemptRef.current > 10_000
      ) {
        void handleSyncNow();
      }
    };
    window.addEventListener('focus', onVisibilityOrFocus);
    document.addEventListener('visibilitychange', onVisibilityOrFocus);

    const onMessage = (event: MessageEvent) => {
      const allowedOrigins = new Set<string>();
      const hostOrigin = safeGetOrigin(configRef.current.serverHost);
      if (hostOrigin) allowedOrigins.add(hostOrigin);
      for (const app of configRef.current.apps) {
        if (STATS_EXCLUDED_APP_IDS.includes(app.id)) continue;
        const appOrigin = safeGetOrigin(app.url);
        if (appOrigin) allowedOrigins.add(appOrigin);
      }
      if (!allowedOrigins.has(event.origin)) return;
      const data = event.data as { type?: string } | null;
      if (data && data.type === 'HSE_DATA_UPDATED') {
        void handleSyncNow();
      }
    };
    window.addEventListener('message', onMessage);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onVisibilityOrFocus);
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('message', onMessage);
    };
  }, [autoSyncEnabled, autoSyncIntervalMs, endpointsReady, handleSyncNow]);

  // Periodically check /version.json in production so open tabs detect newly deployed GitHub updates.
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    let cancelled = false;

    const checkVersion = async () => {
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = (await res.json()) as {
          version?: string;
          appVersion?: string;
        };
        if (
          !cancelled &&
          data.version &&
          data.version !== CURRENT_BUILD_VERSION
        ) {
          setUpdateAvailableVersion(data.appVersion || data.version);
        }
      } catch {
        // Silently ignore transient network hiccups
      }
    };

    const timer = window.setInterval(checkVersion, 120_000);
    const onFocus = () => {
      void checkVersion();
    };
    window.addEventListener('focus', onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const handleOpenAppInViewer = (appId: string) => {
    setSelectedViewerAppId(appId);
    setActiveView('viewer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (view: PortalView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (
      configRef.current.autoSyncEnabled !== false &&
      hasConfiguredEndpoints(configRef.current) &&
      (view === 'overview' || view === 'apps' || view === 'analytics') &&
      Date.now() - lastSyncAttemptRef.current > 10_000
    ) {
      void handleSyncNow();
    }
  };

  const handleTogglePin = (appId: string) => {
    setConfig((prev) => ({
      ...prev,
      apps: prev.apps.map((app) =>
        app.id === appId ? { ...app, pinned: !app.pinned } : app
      ),
    }));
  };

  const handleSaveKpis = (nextKpis: HeadlineKpis) => {
    const syncedAt = new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    setConfig((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        sourceLabel: 'ثبت دستی گزارش رسمی',
        syncedAt,
        kpis: nextKpis,
      },
    }));
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_PORTAL_CONFIG);
    setSyncResults([]);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F3F5F8] text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={handleNavigate}
        apps={config.apps}
        onOpenAppInViewer={handleOpenAppInViewer}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        serverHost={config.serverHost}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Update Available Banner (only visible after a real new deployment on IIS) */}
        {updateAvailableVersion && (
          <div
            role="status"
            className="bg-cyan-900 text-white px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
          >
            <span>
              نسخه جدید پورتال ({updateAvailableVersion}) روی سرور منتشر شده است. برای فعال شدن ویژگی‌های جدید، صفحه را تازه‌سازی کنید.
            </span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 rounded-md bg-white text-cyan-950 px-3 py-1.5 font-medium hover:bg-cyan-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              بارگذاری نسخه جدید
            </button>
          </div>
        )}

        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="باز کردن منو"
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                واحد ایمنی و بهداشت
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-bold text-slate-900 truncate whitespace-nowrap">
                {VIEW_LABELS[activeView]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {endpointsReady && (
              <button
                type="button"
                onClick={() => void handleSyncNow()}
                disabled={syncing}
                title={
                  config.stats.syncedAt
                    ? `آخرین همگام‌سازی: ${config.stats.syncedAt}`
                    : 'همگام‌سازی زنده آمار از سامانه‌های متصل'
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">
                  {syncing ? 'در حال همگام‌سازی...' : 'همگام‌سازی'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setQuickEditOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-cyan-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              ثبت آمار واقعی
            </button>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {activeView === 'overview' && (
            <OverviewView
              config={config}
              syncing={syncing}
              onSyncNow={() => void handleSyncNow()}
              onNavigate={handleNavigate}
              onOpenAppInViewer={handleOpenAppInViewer}
            />
          )}
          {activeView === 'apps' && (
            <AppsCatalogView
              apps={config.apps}
              appMetrics={config.stats.appMetrics}
              onTogglePin={handleTogglePin}
              onOpenAppInViewer={handleOpenAppInViewer}
            />
          )}
          {activeView === 'analytics' && (
            <AnalyticsView config={config} onNavigate={handleNavigate} />
          )}
          {activeView === 'viewer' && (
            <IntegratedViewer
              apps={config.apps}
              selectedAppId={selectedViewerAppId}
              onSelectApp={setSelectedViewerAppId}
            />
          )}
          {activeView === 'settings' && (
            <SettingsDeployView
              config={config}
              syncing={syncing}
              syncResults={syncResults}
              onSyncNow={(next) => void handleSyncNow(next)}
              onUpdateConfig={setConfig}
              onResetConfig={handleResetConfig}
            />
          )}
        </main>

        {/* Minimal Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {config.organizationName} · {config.unitName}
            </span>
            <span className="font-mono text-slate-400" dir="ltr">
              v{CURRENT_APP_VERSION} · {config.serverHost} · Intranet HSE Portal
            </span>
          </div>
        </footer>
      </div>

      <QuickEditModal
        key={quickEditOpen ? 'open' : 'closed'}
        open={quickEditOpen}
        kpis={config.stats.kpis}
        onClose={() => setQuickEditOpen(false)}
        onSave={handleSaveKpis}
      />
    </div>
  );
}
