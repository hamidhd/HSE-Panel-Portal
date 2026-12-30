import { useRef, useState, ChangeEvent } from 'react';
import {
  Check,
  Copy,
  Database,
  Download,
  FileJson2,
  GitBranch,
  RefreshCw,
  RotateCcw,
  Save,
  Server,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_PORTAL_CONFIG,
  EMPTY_PORTAL_STATS,
  STATS_EXCLUDED_APP_IDS,
  STATS_JSON_TEMPLATE,
  WINDOWS_SERVER_WEB_CONFIG,
} from '../data/defaultPortalData';
import {
  PortalAppItem,
  PortalConfigState,
  SyncAppStatus,
} from '../types/portal';
import { mergePortalConfig } from '../utils/configMerge';
import {
  copyToClipboard,
  deriveStatsEndpointFromUrl,
  extractPathFromUrl,
} from '../utils/format';
import { hasConfiguredEndpoints, sanitizeStatsPayload } from '../utils/liveStats';

const INSTALL_TASK_CMD =
  'powershell -ExecutionPolicy Bypass -File .\\scripts\\install-auto-update-task.ps1 -DeployPath "C:\\inetpub\\wwwroot\\danial-hse-portal" -IntervalMinutes 10';
const MANUAL_UPDATE_CMD =
  'powershell -ExecutionPolicy Bypass -File .\\scripts\\update-windows.ps1 -DeployPath "C:\\inetpub\\wwwroot\\danial-hse-portal" -Force';
const ROLLBACK_CMD =
  'powershell -ExecutionPolicy Bypass -File .\\scripts\\update-windows.ps1 -DeployPath "C:\\inetpub\\wwwroot\\danial-hse-portal" -Rollback';

const SCHEMA_JSON_STRING = JSON.stringify(STATS_JSON_TEMPLATE, null, 2);

interface SettingsDeployViewProps {
  config: PortalConfigState;
  syncing: boolean;
  syncResults: SyncAppStatus[];
  onSyncNow: (overrideConfig?: PortalConfigState) => void;
  onUpdateConfig: (next: PortalConfigState) => void;
  onResetConfig: () => void;
}

export function SettingsDeployView({
  config,
  syncing,
  syncResults,
  onSyncNow,
  onUpdateConfig,
  onResetConfig,
}: SettingsDeployViewProps) {
  const [draft, setDraft] = useState<PortalConfigState>(config);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const configFileInputRef = useRef<HTMLInputElement | null>(null);
  const statsFileInputRef = useRef<HTMLInputElement | null>(null);

  const appVersion =
    typeof __PORTAL_APP_VERSION__ !== 'undefined'
      ? __PORTAL_APP_VERSION__
      : '1.5.1';
  const buildCommit =
    typeof __PORTAL_BUILD_COMMIT__ !== 'undefined'
      ? __PORTAL_BUILD_COMMIT__
      : 'local';

  const buildNextConfigWithLatestStats = (
    currentDraft: PortalConfigState
  ): PortalConfigState => ({
    ...currentDraft,
    stats: config.stats,
  });

  const handleAppChange = (
    appId: string,
    field: keyof PortalAppItem,
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      apps: prev.apps.map((app) => {
        if (app.id !== appId) return app;
        const updated = { ...app, [field]: value };
        if (field === 'url') {
          updated.pathLabel = extractPathFromUrl(value);
          if (!STATS_EXCLUDED_APP_IDS.includes(app.id)) {
            const prevDerived = deriveStatsEndpointFromUrl(app.url);
            const currentEndpoint = (app.statsEndpoint ?? '').trim();
            if (!currentEndpoint || currentEndpoint === prevDerived) {
              updated.statsEndpoint = deriveStatsEndpointFromUrl(value);
            }
          }
        }
        return updated;
      }),
    }));
  };

  const handleSave = () => {
    const nextConfig = buildNextConfigWithLatestStats(draft);
    onUpdateConfig(nextConfig);
    setDraft(nextConfig);
    setSavedNotice(true);
    if (
      nextConfig.autoSyncEnabled !== false &&
      hasConfiguredEndpoints(nextConfig)
    ) {
      onSyncNow(nextConfig);
      setNotice(
        'تنظیمات ذخیره شد و همگام‌سازی خودکار آمار بین تمام بخش‌های پورتال آغاز شد.'
      );
    } else {
      setNotice('تنظیمات آدرس سامانه‌ها و منابع داده ذخیره شد.');
    }
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleSaveAndSync = () => {
    const nextConfig = buildNextConfigWithLatestStats(draft);
    onUpdateConfig(nextConfig);
    setDraft(nextConfig);
    onSyncNow(nextConfig);
  };

  const handleClearStats = () => {
    const next = { ...draft, stats: EMPTY_PORTAL_STATS };
    setDraft(next);
    onUpdateConfig(next);
    setNotice('آمار ذخیره‌شده پاک شد و پورتال در وضعیت انتظار داده واقعی قرار گرفت.');
  };

  const handleReset = () => {
    onResetConfig();
    setDraft(DEFAULT_PORTAL_CONFIG);
    setNotice('همه تنظیمات به مقادیر پیش‌فرض (بدون داده فرضی) بازگردانده شد.');
    setSavedNotice(false);
  };

  const handleExportConfigJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'danial-steel-hse-portal-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadStatsTemplate = () => {
    const blob = new Blob([SCHEMA_JSON_STRING], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hse-stats-template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportConfigJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<PortalConfigState>;
        if (!parsed.apps || !Array.isArray(parsed.apps)) {
          setNotice('ساختار فایل پشتیبان تنظیمات معتبر نیست.');
          return;
        }
        const merged = mergePortalConfig(parsed);
        setDraft(merged);
        onUpdateConfig(merged);
        setNotice('تنظیمات با موفقیت از فایل JSON بازیابی و ادغام شد.');
      } catch {
        setNotice('خواندن فایل JSON با خطا مواجه شد.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportRealStatsJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const syncedAt = new Intl.DateTimeFormat('fa-IR', {
          hour: '2-digit',
          minute: '2-digit',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(new Date());
        const nextStats = sanitizeStatsPayload(parsed, EMPTY_PORTAL_STATS);
        nextStats.sourceLabel = `فایل ${file.name}`;
        nextStats.syncedAt = syncedAt;
        const nextConfig = { ...draft, stats: nextStats };
        setDraft(nextConfig);
        onUpdateConfig(nextConfig);
        setNotice(`آمار واقعی از فایل «${file.name}» بارگذاری و در نمودارها اعمال شد.`);
      } catch {
        setNotice('خواندن فایل خروجی آمار ناموفق بود. ساختار JSON را بررسی کنید.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyText = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const applyServerHostToAll = () => {
    const cleanHost = draft.serverHost.trim().replace(/\/+$/, '');
    if (!cleanHost) return;
    setDraft((prev) => ({
      ...prev,
      apps: prev.apps.map((app) => {
        const path = extractPathFromUrl(app.url);
        const nextUrl = `${cleanHost}${path.startsWith('/') ? path : `/${path}`}`;
        const nextEndpoint = STATS_EXCLUDED_APP_IDS.includes(app.id)
          ? ''
          : deriveStatsEndpointFromUrl(nextUrl);
        return {
          ...app,
          url: nextUrl,
          pathLabel: path,
          statsEndpoint: nextEndpoint,
        };
      }),
    }));
    setNotice(
      'آدرس پایه و مسیر API آمار همه سامانه‌ها بر اساس سرور جدید به‌روزرسانی شد. برای اعمال سراسری، «ذخیره تغییرات» را بزنید.'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            تنظیمات، اتصال داده واقعی و استقرار سرور
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            اتصال APIهای واقعی ۶ سامانه آماری، وارد کردن خروجی JSON، مدیریت آدرس ۷ سامانه و استقرار روی IIS
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportConfigJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            پشتیبان تنظیمات
          </button>
          <button
            type="button"
            onClick={() => configFileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            بازیابی تنظیمات
          </button>
          <input
            ref={configFileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportConfigJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-800 px-4 py-2 text-xs font-medium text-white hover:bg-cyan-900 transition-colors whitespace-nowrap cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ذخیره شد
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                ذخیره تغییرات
              </>
            )}
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-2.5 text-xs text-cyan-900">
          {notice}
        </div>
      )}

      {/* Real Data Integration (API / JSON Import) */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-cyan-800" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">
              منبع داده‌های واقعی آمار و نمودارها (بدون داده فیک)
            </h2>
          </div>
          {config.stats.syncedAt && (
            <span className="text-xs text-slate-500">
              آخرین بارگذاری: {config.stats.syncedAt}
            </span>
          )}
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          این پورتال هیچ عدد فرضی یا نمونه نمایش نمی‌دهد. برای فعال شدن نمودارها می‌توانید یک <span className="font-medium text-slate-800">آدرس API تجمیعی JSON</span> از سرور داخلی (یا آدرس API جداگانه برای ۶ سامانه آماری در جدول پایین) تعریف کنید و یا فایل JSON خروجی واقعی سامانه‌ها را مستقیماً بارگذاری نمایید. سامانه مِدسِنج به‌دلیل ماهیت آموزشی در گزارش‌های آماری لحاظ نمی‌شود.
        </p>

        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-end">
          <label className="block flex-1">
            <span className="text-xs font-medium text-slate-700">
              آدرس API تجمیعی مرکزی (اختیاری — مثلاً http://10.1.1.17/api/hse-summary.json)
            </span>
            <input
              type="text"
              dir="ltr"
              placeholder="http://10.1.1.17/api/hse-summary.json"
              value={draft.summaryApiUrl}
              onChange={(e) =>
                setDraft({ ...draft, summaryApiUrl: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSaveAndSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-cyan-800 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {syncing ? 'در حال دریافت...' : 'ذخیره و دریافت آمار'}
            </button>
            <button
              type="button"
              onClick={() => statsFileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileJson2 className="h-3.5 w-3.5 text-cyan-800" aria-hidden="true" />
              بارگذاری فایل JSON آمار
            </button>
            <input
              ref={statsFileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportRealStatsJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleDownloadStatsTemplate}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              قالب خالی JSON
            </button>
            <button
              type="button"
              onClick={handleClearStats}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap cursor-pointer"
              title="پاک کردن آمار بارگذاری‌شده"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              پاک‌سازی آمار
            </button>
          </div>
        </div>

        {/* Global Auto-Sync Across All Portal Sections */}
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.autoSyncEnabled !== false}
              onChange={(e) =>
                setDraft({ ...draft, autoSyncEnabled: e.target.checked })
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-cyan-800 focus:ring-cyan-700"
            />
            <span className="text-xs leading-relaxed">
              <span className="block font-semibold text-slate-900">
                همگام‌سازی خودکار سراسری بین همه بخش‌های پورتال
              </span>
              <span className="text-slate-500">
                پس از اتصال، داده‌های واقعی به‌صورت خودکار بین داشبورد مرکزی، فهرست سامانه‌ها، تحلیل و نمودارها و نمایشگر داخلی مشترک و به‌روز می‌شوند.
              </span>
            </span>
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-700 shrink-0">
            <span className="whitespace-nowrap">بازه به‌روزرسانی:</span>
            <select
              value={draft.autoSyncIntervalSeconds ?? 60}
              disabled={draft.autoSyncEnabled === false}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  autoSyncIntervalSeconds: Number(e.target.value),
                })
              }
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20 disabled:opacity-50"
            >
              <option value={30}>هر ۳۰ ثانیه</option>
              <option value={60}>هر ۱ دقیقه</option>
              <option value={120}>هر ۲ دقیقه</option>
              <option value={300}>هر ۵ دقیقه</option>
            </select>
          </label>
        </div>

        {/* Live sync result list */}
        {syncResults.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-1.5">
            <div className="text-xs font-medium text-slate-700">نتیجه آخرین همگام‌سازی:</div>
            <ul className="space-y-1 text-xs">
              {syncResults.map((res, idx) => (
                <li
                  key={`${res.target}-${idx}`}
                  className="flex items-center justify-between gap-3 py-1 border-b border-slate-50 last:border-b-0"
                >
                  <span className="font-medium text-slate-800">{res.target}</span>
                  <span className={res.ok ? 'text-emerald-700' : 'text-amber-700'}>
                    {res.message} · {res.checkedAt}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Standard JSON Schema Preview */}
        <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs">
            <span className="text-slate-300">
              ساختار استاندارد JSON خروجی مورد انتظار از API سرور (بدون داده فرضی)
            </span>
            <button
              type="button"
              onClick={() => handleCopyText('schema', SCHEMA_JSON_STRING)}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
            >
              {copiedKey === 'schema' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  کپی شد
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  کپی قالب
                </>
              )}
            </button>
          </div>
          <pre
            className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto max-h-[260px]"
            dir="ltr"
          >
            {SCHEMA_JSON_STRING}
          </pre>
        </div>
      </section>

      {/* Server Base Host */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Server className="h-4.5 w-4.5 text-cyan-800" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">
            آدرس پایه سرور داخلی
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <label className="block flex-1 max-w-md">
            <span className="text-xs font-medium text-slate-600">
              دامنه یا IP سرور اصلی (مثلاً http://10.1.1.17)
            </span>
            <input
              type="text"
              dir="ltr"
              value={draft.serverHost}
              onChange={(e) =>
                setDraft({ ...draft, serverHost: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
            />
          </label>
          <button
            type="button"
            onClick={applyServerHostToAll}
            className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            اعمال روی لینک و API همه سامانه‌ها
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            بازنشانی پیش‌فرض
          </button>
        </div>
      </section>

      {/* Editable Table of All 7 Applications + Optional per-app API URL */}
      <section className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            مدیریت لینک و API اختصاصی ۷ نرم‌افزار
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            در صورت وجود API جداگانه برای هر سامانه (خروجی JSON)، آدرس آن را در ستون سوم وارد کنید.
          </p>
        </div>

        <div className="space-y-3">
          {draft.apps.map((app) => (
            <div
              key={app.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-3 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0 items-end"
            >
              <label className="lg:col-span-4 block">
                <span className="text-[11px] text-slate-500">عنوان سامانه</span>
                <input
                  type="text"
                  value={app.title}
                  onChange={(e) =>
                    handleAppChange(app.id, 'title', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
                />
              </label>

              <label className="lg:col-span-4 block">
                <span className="text-[11px] text-slate-500">
                  آدرس کامل سامانه در شبکه داخلی
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={app.url}
                  onChange={(e) =>
                    handleAppChange(app.id, 'url', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-mono focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
                />
              </label>

              <label className="lg:col-span-4 block">
                <span className="text-[11px] text-slate-500">
                  آدرس API آمار JSON (اختیاری)
                </span>
                {STATS_EXCLUDED_APP_IDS.includes(app.id) ? (
                  <div className="mt-1 w-full rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
                    خارج از آمار پورتال (ابزار آموزشی)
                  </div>
                ) : (
                  <input
                    type="text"
                    dir="ltr"
                    placeholder={`${app.url.replace(/\/+$/, '')}/api/stats`}
                    value={app.statsEndpoint ?? ''}
                    onChange={(e) =>
                      handleAppChange(app.id, 'statsEndpoint', e.target.value)
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-mono placeholder:text-slate-300 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
                  />
                )}
              </label>
            </div>
          ))}
        </div>
      </section>

      {/* GitHub Automatic & One-Click Update Workflow */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4.5 w-4.5 text-cyan-800" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">
              به‌روزرسانی خودکار از GitHub روی ویندوز سرور
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500" dir="ltr">
            v{appVersion} · Build: {buildCommit}
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          چون سرور به اینترنت دسترسی دارد ولی از بیرون قابل دسترس نیست، اسکریپت‌های داخل پوشه <span className="font-mono text-slate-800" dir="ltr">scripts/</span> به‌صورت دوره‌ای یا با یک کلیک تغییرات جدید را از GitHub دریافت کرده، بیلد می‌گیرند، از نسخه قبلی بکاپ می‌گیرند و نسخه جدید را بدون نیاز به <span className="font-mono" dir="ltr">Ctrl+F5</span> منتشر می‌کنند.
        </p>

        <div className="space-y-3">
          <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs">
              <span className="text-slate-300">
                ۱. فعال‌سازی آپدیت خودکار هر ۱۰ دقیقه (یک‌بار با PowerShell Administrator)
              </span>
              <button
                type="button"
                onClick={() => handleCopyText('task', INSTALL_TASK_CMD)}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
              >
                {copiedKey === 'task' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto" dir="ltr">
              {INSTALL_TASK_CMD}
            </pre>
          </div>

          <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs">
              <span className="text-slate-300">
                ۲. اجرای دستی آپدیت (یا دوبار کلیک روی scripts\update-now.bat)
              </span>
              <button
                type="button"
                onClick={() => handleCopyText('manual', MANUAL_UPDATE_CMD)}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
              >
                {copiedKey === 'manual' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto" dir="ltr">
              {MANUAL_UPDATE_CMD}
            </pre>
          </div>

          <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs">
              <span className="text-slate-300">
                ۳. بازگشت فوری به نسخه قبلی در صورت نیاز (Rollback)
              </span>
              <button
                type="button"
                onClick={() => handleCopyText('rollback', ROLLBACK_CMD)}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
              >
                {copiedKey === 'rollback' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto" dir="ltr">
              {ROLLBACK_CMD}
            </pre>
          </div>
        </div>
      </section>

      {/* Windows Server / IIS Deployment Guide */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            راهنمای راه‌اندازی اولیه روی Windows Server (IIS)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            فایل <span className="font-mono" dir="ltr">public/web.config</span> به‌صورت خودکار در هر <span className="font-mono" dir="ltr">npm run build</span> داخل پوشه <span className="font-mono" dir="ltr">dist</span> قرار می‌گیرد.
          </p>
        </div>

        <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
          <li>
            مخزن GitHub پروژه را یک‌بار روی سرور <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">git clone</span> کنید (مثلاً در مسیر <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">C:\apps\danial-hse-portal-src</span>).
          </li>
          <li>
            اسکریپت <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">scripts\update-windows.ps1</span> را اجرا کنید تا بیلد گرفته و فایل‌ها همراه با <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">web.config</span> و <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">version.json</span> در <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">C:\inetpub\wwwroot\danial-hse-portal</span> کپی شوند.
          </li>
          <li>
            برای نمایش بدون مشکل هر ۷ سامانه در بخش «نمایش یکپارچه»، بررسی کنید که هدر <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">X-Frame-Options</span> در برنامه‌های داخلی روی <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">SAMEORIGIN</span> تنظیم باشد.
          </li>
        </ol>

        <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 text-xs">
            <span className="font-mono text-slate-300" dir="ltr">
              public/web.config
            </span>
            <button
              type="button"
              onClick={() => handleCopyText('webconfig', WINDOWS_SERVER_WEB_CONFIG)}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              {copiedKey === 'webconfig' ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  کپی شد
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  کپی کد
                </>
              )}
            </button>
          </div>
          <pre
            className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200"
            dir="ltr"
          >
            {WINDOWS_SERVER_WEB_CONFIG}
          </pre>
        </div>
      </section>
    </div>
  );
}
