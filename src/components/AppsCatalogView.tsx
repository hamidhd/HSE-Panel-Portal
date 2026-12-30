import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MonitorPlay,
  Pin,
  Search,
} from 'lucide-react';
import { STATS_EXCLUDED_APP_IDS } from '../data/defaultPortalData';
import {
  AppCategory,
  AppLiveMetrics,
  PortalAppItem,
} from '../types/portal';
import {
  copyToClipboard,
  formatNumberFa,
  formatPercentFa,
  getStatusToneClasses,
} from '../utils/format';
import { AppIcon } from './AppIcon';

interface AppsCatalogViewProps {
  apps: PortalAppItem[];
  appMetrics: Record<string, AppLiveMetrics>;
  onTogglePin: (appId: string) => void;
  onOpenAppInViewer: (appId: string) => void;
}

const CATEGORY_FILTERS: { id: 'all' | 'pinned' | AppCategory; label: string }[] = [
  { id: 'all', label: 'همه سامانه‌ها' },
  { id: 'pinned', label: 'سنجاق‌شده' },
  { id: 'safety', label: 'ایمنی و حریق' },
  { id: 'permits', label: 'مجوز کار' },
  { id: 'health', label: 'بهداشت و طب کار' },
  { id: 'psychology', label: 'روان‌سنجی صنعتی' },
];

function formatValue(v: string | number | null | undefined): string {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'number') return formatNumberFa(v);
  return v;
}

export function AppsCatalogView({
  apps,
  appMetrics,
  onTogglePin,
  onOpenAppInViewer,
}: AppsCatalogViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pinned' | AppCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      if (filter === 'pinned' && !app.pinned) return false;
      if (filter !== 'all' && filter !== 'pinned' && app.category !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        app.title.toLowerCase().includes(q) ||
        app.subtitle.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.url.toLowerCase().includes(q) ||
        (app.formCode || '').toLowerCase().includes(q)
      );
    });
  }, [apps, filter, query]);

  const handleCopy = async (app: PortalAppItem) => {
    const ok = await copyToClipboard(app.url);
    if (ok) {
      setCopiedId(app.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            سامانه‌ها و دسترسی سریع
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            فهرست کامل ۷ نرم‌افزار داخلی واحد ایمنی، بهداشت و محیط زیست روی شبکه شرکت دانیال استیل
          </p>
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="h-4 w-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی نام، کد فرم یا آدرس..."
            className="w-full rounded-lg border border-slate-300 bg-white pr-9 pl-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
          />
        </div>
      </div>

      {/* Interactive Filter Segmented Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORY_FILTERS.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white border border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            سامانه‌ای با این فیلتر یا عبارت جستجو پیدا نشد.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-3 px-4 py-2 text-xs font-medium text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors cursor-pointer"
          >
            نمایش همه ۷ سامانه
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((app) => {
            const metrics = appMetrics[app.id];
            const tone = getStatusToneClasses(metrics?.statusTone ?? 'neutral');
            return (
              <article
                key={app.id}
                className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="h-11 w-11 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        <AppIcon appId={app.id} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                          <span>{app.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{app.ownerUnit}</span>
                          {app.formCode && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-slate-700" dir="ltr">
                                {app.formCode}
                              </span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-1 text-base font-bold text-slate-900 leading-snug">
                          {app.title}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTogglePin(app.id)}
                      title={app.pinned ? 'حذف از سنجاق‌شده‌ها' : 'سنجاق کردن'}
                      className={`p-2 rounded-lg transition-colors shrink-0 cursor-pointer ${
                        app.pinned
                          ? 'text-cyan-800 bg-cyan-50 hover:bg-cyan-100'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                      }`}
                    >
                      <Pin className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {app.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 gap-3 text-xs">
                    {STATS_EXCLUDED_APP_IDS.includes(app.id) ? (
                      <>
                        <div>
                          <div className="text-slate-500">{app.primaryMetricLabel}</div>
                          <div className="mt-0.5 font-semibold text-slate-700">
                            آموزشی / اطلاعات پایه
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">{app.secondaryMetricLabel}</div>
                          <div className="mt-0.5 font-semibold text-slate-700">
                            خارج از آمار پورتال
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">وضعیت اتصال داده</div>
                          <div className="mt-0.5 text-slate-500">
                            بدون جمع‌آوری آمار
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <div className="text-slate-500">{app.primaryMetricLabel}</div>
                          <div className="mt-0.5 font-bold text-slate-900 tabular-nums">
                            {formatValue(metrics?.primaryMetricValue)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">{app.secondaryMetricLabel}</div>
                          <div className="mt-0.5 font-bold text-slate-900 tabular-nums">
                            {formatValue(metrics?.secondaryMetricValue)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">وضعیت اتصال داده</div>
                          {metrics?.compliancePercent !== null &&
                          metrics?.compliancePercent !== undefined ? (
                            <div className={`mt-0.5 font-bold tabular-nums ${tone.text}`}>
                              {formatPercentFa(metrics.compliancePercent)}
                              {metrics.statusLabel ? ` · ${metrics.statusLabel}` : ''}
                            </div>
                          ) : metrics?.statusLabel ? (
                            <div className={`mt-0.5 font-medium ${tone.text}`}>
                              {metrics.statusLabel}
                            </div>
                          ) : (
                            <div className="mt-0.5 text-slate-400">
                              {app.statsEndpoint ? 'آماده همگام‌سازی' : 'متصل نشده'}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div
                    className="text-xs font-mono text-slate-500 truncate select-all"
                    dir="ltr"
                    title={app.url}
                  >
                    {app.url}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(app)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copiedId === app.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          کپی شد
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          کپی لینک
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAppInViewer(app.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
                      نمایش داخلی
                    </button>
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-cyan-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      باز کردن
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
