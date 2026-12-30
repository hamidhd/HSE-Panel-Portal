import { useState } from 'react';
import {
  ArrowUpLeft,
  Check,
  Copy,
  ExternalLink,
  Link2,
  MonitorPlay,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CHART_FALLBACK_COLORS,
  HERO_PLANT_IMAGE,
  STATS_EXCLUDED_APP_IDS,
} from '../data/defaultPortalData';
import {
  AppLiveMetrics,
  PortalAppItem,
  PortalConfigState,
  PortalView,
} from '../types/portal';
import {
  copyToClipboard,
  formatNumberFa,
  formatPercentFa,
  getStatusToneClasses,
  toPersianDigits,
} from '../utils/format';
import {
  parseIncidentDate,
  resolveSafeManDays,
} from '../utils/jalaliDate';
import { hasConfiguredEndpoints } from '../utils/liveStats';
import { AppIcon } from './AppIcon';
import { DataEmptyState } from './DataEmptyState';
import { Sparkline } from './Sparkline';

interface OverviewViewProps {
  config: PortalConfigState;
  syncing: boolean;
  onSyncNow: () => void;
  onNavigate: (view: PortalView) => void;
  onOpenAppInViewer: (appId: string) => void;
}

function formatMetricValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number') return formatNumberFa(value);
  return value;
}

export function OverviewView({
  config,
  syncing,
  onSyncNow,
  onNavigate,
  onOpenAppInViewer,
}: OverviewViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (app: PortalAppItem) => {
    const ok = await copyToClipboard(app.url);
    if (ok) {
      setCopiedId(app.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const orderedIds = ['safe', 'ptw', 'accident', 'fire', 'eform', 'medsanj', 'sycho'];
  const orderedApps = orderedIds
    .map((id) => config.apps.find((a) => a.id === id))
    .filter((a): a is PortalAppItem => Boolean(a));
  const extraApps = config.apps.filter((a) => !orderedIds.includes(a.id));
  const primaryRowApps = orderedApps.slice(0, 3);
  const secondaryRowApps = [...orderedApps.slice(3), ...extraApps];

  const { stats } = config;
  const { kpis } = stats;
  const endpointsConfigured = hasConfiguredEndpoints(config);
  const parsedLastAccident = parseIncidentDate(kpis.lastAccidentDate);
  const effectiveSafeDays = resolveSafeManDays(
    kpis.safeManDays,
    kpis.lastAccidentDate
  );

  const fireChartData = stats.zoneSafety
    .filter((z) => z.fireReady !== null && z.fireReady !== undefined)
    .map((zone) => ({
      name: zone.name,
      آماده‌به‌کار: zone.fireReady ?? 0,
      نیازمند_سرویس: (zone.fireDueSoon ?? 0) + (zone.fireExpired ?? 0),
    }));

  const healthPsychZones = stats.zoneSafety.filter(
    (z) =>
      (z.audiometryDone !== null && z.audiometryDone !== undefined) ||
      (z.audiometryTotal !== null &&
        z.audiometryTotal !== undefined &&
        z.audiometryTotal > 0) ||
      (z.psychScore !== null && z.psychScore !== undefined)
  );

  return (
    <div className="space-y-6">
      {/* Architectural Hero Banner */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 min-h-[260px] sm:min-h-[290px] flex items-end">
        <img
          src={HERO_PLANT_IMAGE}
          alt="نمای کارخانه شرکت گروه صنعتی دانیال استیل"
          className="absolute inset-0 h-full w-full object-cover object-[center_32%]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-l from-slate-950/92 via-slate-950/60 to-slate-950/15"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent"
          aria-hidden="true"
        />
        <div className="relative z-10 w-full p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-cyan-200 mb-2">
              {config.organizationName} · تولید ورق گالوانیزه و رنگی · شبکه داخلی
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              پورتال یکپارچه واحد ایمنی و بهداشت
            </h1>
            <p className="mt-2 text-sm text-slate-200 leading-relaxed max-w-xl">
              دسترسی متمرکز به ۷ سامانه داخلی مجوز کار، اطفاء حریق، گزارش حوادث، مدیریت HSE،
              معاینات شغلی، مِدسِنج و روان‌سنج صنعتی.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('viewer')}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-cyan-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MonitorPlay className="h-4 w-4" aria-hidden="true" />
              نمایش یکپارچه سامانه‌ها
            </button>
            {endpointsConfigured ? (
              <button
                type="button"
                onClick={onSyncNow}
                disabled={syncing}
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-inset ring-white/25 hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {syncing ? 'در حال دریافت...' : 'دریافت آخرین آمار'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-inset ring-white/25 hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Link2 className="h-4 w-4" aria-hidden="true" />
                اتصال به آمار سامانه‌ها
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 4-Column Full-Width KPI Strip (strictly real data or honest empty state) */}
      <section
        aria-label="شاخص‌های کلیدی ایمنی و بهداشت"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            روزهای بدون حادثه ناتوان‌کننده
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {effectiveSafeDays !== null ? formatNumberFa(effectiveSafeDays) : '—'}
            </span>
            {effectiveSafeDays !== null && (
              <span className="text-xs text-slate-500">روز</span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {parsedLastAccident
              ? `از ${parsedLastAccident.displayJalali}${
                  kpis.openAccidents !== null
                    ? ` · ${formatNumberFa(kpis.openAccidents)} پرونده باز`
                    : ''
                }`
              : kpis.openAccidents !== null
                ? `${formatNumberFa(kpis.openAccidents)} پرونده باز در فرم F-HS-07-00`
                : 'در انتظار داده سامانه حوادث (F-HS-07-00)'}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            آمادگی کپسول‌های اطفاء حریق
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {kpis.fireReadyPercent !== null
                ? formatPercentFa(kpis.fireReadyPercent)
                : '—'}
            </span>
            {kpis.fireTotalUnits !== null && (
              <span className="text-xs text-slate-500 tabular-nums">
                از {formatNumberFa(kpis.fireTotalUnits)} دستگاه
              </span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {kpis.fireAttentionUnits !== null
              ? `${formatNumberFa(kpis.fireAttentionUnits)} دستگاه نیازمند شارژ یا بازرسی`
              : 'در انتظار داده سامانه اطفاء حریق (/fire/)'}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            پوشش معاینات شغلی و شنوایی‌سنجی
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {kpis.examsCoveragePercent !== null
                ? formatPercentFa(kpis.examsCoveragePercent)
                : '—'}
            </span>
            {kpis.examsCoveragePercent !== null && (
              <span className="text-xs text-slate-500">برنامه ادواری</span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {kpis.examsCoveragePercent !== null
              ? 'مبتنی بر داده واقعی سامانه /eform/'
              : 'در انتظار داده سامانه معاینات شغلی (/eform/)'}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            مجوزهای کار فعال امروز (PTW)
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {kpis.activePermits !== null ? formatNumberFa(kpis.activePermits) : '—'}
            </span>
            {kpis.activePermits !== null && (
              <span className="text-xs text-slate-500">مجوز جاری</span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {kpis.psychAssessmentsMonth !== null
              ? `${formatNumberFa(kpis.psychAssessmentsMonth)} آزمون روان‌سنج صنعتی`
              : 'در انتظار داده سامانه‌های /ptw/ و /sycho/'}
          </div>
        </div>
      </section>

      {/* 7 Internal Systems Launchpad (3 + 4 symmetrical 12-col grid) */}
      <section aria-labelledby="apps-section-title" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="apps-section-title" className="text-lg font-bold text-slate-900">
              درگاه ۷ سامانه داخلی واحد HSE
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {stats.syncedAt
                ? `آخرین دریافت آمار واقعی: ${stats.syncedAt}${stats.sourceLabel ? ` · ${stats.sourceLabel}` : ''}`
                : 'آمار هر سامانه پس از اتصال به API یا بارگذاری خروجی واقعی نمایش داده می‌شود'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('apps')}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-800 hover:text-cyan-950 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
          >
            مدیریت و جستجوی همه سامانه‌ها
            <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
          {primaryRowApps.map((app) => (
            <div key={app.id} className="xl:col-span-4 flex">
              <AppLaunchCard
                app={app}
                metrics={stats.appMetrics[app.id]}
                copied={copiedId === app.id}
                onCopy={() => handleCopy(app)}
                onOpenInViewer={() => onOpenAppInViewer(app.id)}
              />
            </div>
          ))}
          {secondaryRowApps.map((app) => (
            <div key={app.id} className="xl:col-span-3 flex">
              <AppLaunchCard
                app={app}
                metrics={stats.appMetrics[app.id]}
                compact
                copied={copiedId === app.id}
                onCopy={() => handleCopy(app)}
                onOpenInViewer={() => onOpenAppInViewer(app.id)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Primary Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                روند گزارش‌های حوادث، شبه‌حوادث و مجوز کار
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                داده‌های واقعی تجمیعی سامانه‌های F-HS-07-00 و PTW
              </p>
            </div>
            {stats.monthlyTrend.length > 0 && (
              <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-cyan-700" aria-hidden="true" />
                  شبه‌حادثه
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-600" aria-hidden="true" />
                  حادثه
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-3.5 bg-slate-800" aria-hidden="true" />
                  مجوز کار
                </span>
              </div>
            )}
          </div>

          {stats.monthlyTrend.length > 0 ? (
            <div className="h-[270px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={stats.monthlyTrend}
                  margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => toPersianDigits(v)}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => toPersianDigits(v)}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                      direction: 'rtl',
                      textAlign: 'right',
                    }}
                    formatter={(value: unknown, name: unknown) => {
                      const label =
                        name === 'nearMisses'
                          ? 'شبه‌حادثه'
                          : name === 'accidents'
                          ? 'حادثه ثبت‌شده'
                          : 'مجوز کار صادرشده';
                      return [formatNumberFa(Number(value)), label];
                    }}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="nearMisses"
                    fill="#0E7490"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="accidents"
                    fill="#D97706"
                    radius={[4, 4, 0, 0]}
                    barSize={12}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="permits"
                    stroke="#0F172A"
                    strokeWidth={2.2}
                    dot={{ r: 3.5, fill: '#0F172A' }}
                    activeDot={{ r: 5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <DataEmptyState
              title="داده آماری روند ماهانه ثبت نشده است"
              description="برای رسم این نمودار، آدرس API تجمیعی یا فایل JSON خروجی واقعی سامانه‌های /accident/ و /ptw/ را در بخش تنظیمات متصل کنید."
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>

        <div className="xl:col-span-5 rounded-xl bg-white border border-slate-200 p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              وضعیت کپسول‌های اطفاء حریق بر اساس سالن
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              مبتنی بر داده‌های واقعی سامانه /fire/
            </p>
          </div>
          {fireChartData.length > 0 ? (
            <div className="h-[270px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={fireChartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => toPersianDigits(v)}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                      direction: 'rtl',
                      textAlign: 'right',
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      `${formatNumberFa(Number(value))} دستگاه`,
                      name === 'آماده‌به‌کار' ? 'آماده‌به‌کار' : 'نیازمند شارژ/بازرسی',
                    ]}
                  />
                  <Bar dataKey="آماده‌به‌کار" stackId="a" fill="#059669" barSize={28} />
                  <Bar
                    dataKey="نیازمند_سرویس"
                    stackId="a"
                    fill="#D97706"
                    radius={[4, 4, 0, 0]}
                    barSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <DataEmptyState
              title="داده سالن‌های اطفاء حریق دریافت نشده"
              description="این نمودار فقط بر اساس خروجی واقعی سامانه کپسول‌های اطفاء حریق (/fire/) رسم می‌شود."
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>
      </section>

      {/* Secondary Operational Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-5 rounded-xl bg-white border border-slate-200 p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              تفکیک مجوزهای کار فعال امروز (PTW)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {stats.permitTypes.length > 0
                ? `مجموع ${formatNumberFa(
                    stats.permitTypes.reduce((s, r) => s + r.count, 0)
                  )} مجوز ثبت‌شده`
                : 'مبتنی بر داده‌های واقعی سامانه /ptw/'}
            </p>
          </div>
          {stats.permitTypes.length > 0 ? (
            <div className="h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.permitTypes}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 20, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                    tickFormatter={(v) => toPersianDigits(v)}
                  />
                  <YAxis
                    type="category"
                    dataKey="type"
                    width={120}
                    tick={{ fill: '#334155', fontSize: 11.5 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                      direction: 'rtl',
                      textAlign: 'right',
                    }}
                    formatter={(value: unknown) => [
                      `${formatNumberFa(Number(value))} مجوز`,
                      'تعداد فعال',
                    ]}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={18}>
                    {stats.permitTypes.map((entry, index) => (
                      <Cell
                        key={entry.type}
                        fill={
                          entry.color ||
                          CHART_FALLBACK_COLORS[index % CHART_FALLBACK_COLORS.length]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <DataEmptyState
              compact
              title="داده مجوزهای کار متصل نیست"
              description="پس از اتصال خروجی سامانه /ptw/، تفکیک انواع مجوزهای فعال اینجا نمایش داده می‌شود."
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>

        <div className="xl:col-span-7 rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                پوشش معاینات شغلی، شنوایی‌سنجی و شاخص روان‌سنج به تفکیک خط
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ترکیب خروجی واقعی سامانه‌های /eform/ و /sycho/
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-cyan-800 hover:text-cyan-950 whitespace-nowrap shrink-0 cursor-pointer"
            >
              تحلیل کامل
            </button>
          </div>
          {healthPsychZones.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 text-right font-medium">خط تولید / بخش</th>
                    <th className="py-2.5 text-right font-medium">شنوایی‌سنجی و معاینه</th>
                    <th className="py-2.5 text-left font-medium">درصد پوشش</th>
                    <th className="py-2.5 text-left font-medium">روان‌سنج</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {healthPsychZones.map((zone) => {
                    const hasDone =
                      zone.audiometryDone !== null &&
                      zone.audiometryDone !== undefined;
                    const hasTotal =
                      zone.audiometryTotal !== null &&
                      zone.audiometryTotal !== undefined &&
                      zone.audiometryTotal > 0;
                    const hasRatio = hasDone && hasTotal;
                    const done = zone.audiometryDone ?? 0;
                    const total = zone.audiometryTotal ?? 1;
                    const pct = hasRatio ? Math.round((done / total) * 100) : null;
                    return (
                      <tr key={zone.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 font-medium text-slate-900 whitespace-nowrap">
                          {zone.name}
                        </td>
                        <td className="py-2.5 min-w-[150px]">
                          {hasRatio ? (
                            <div className="flex items-center gap-2.5">
                              <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-cyan-700"
                                  style={{ width: `${Math.min(100, Math.max(0, pct ?? 0))}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                                {formatNumberFa(done)}/{formatNumberFa(total)}
                              </span>
                            </div>
                          ) : hasDone ? (
                            <span className="text-xs text-slate-600 tabular-nums whitespace-nowrap">
                              {formatNumberFa(done)} نفر انجام‌شده
                            </span>
                          ) : hasTotal ? (
                            <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                              از {formatNumberFa(zone.audiometryTotal ?? 0)} نفر
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-2.5 text-left font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                          {pct !== null ? formatPercentFa(pct) : '—'}
                        </td>
                        <td className="py-2.5 text-left text-slate-700 tabular-nums whitespace-nowrap">
                          {zone.psychScore !== null && zone.psychScore !== undefined
                            ? `${formatNumberFa(zone.psychScore)} از ۱۰۰`
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <DataEmptyState
              compact
              title="داده معاینات شغلی و بخش‌های تولید بارگذاری نشده"
              description={
                stats.zoneSafety.length > 0
                  ? `${formatNumberFa(stats.zoneSafety.length)} بخش از سامانه‌ها دریافت شده، اما فیلدهای audiometryDone / audiometryTotal یا psychScore هنوز در خروجی /eform/ و /sycho/ وجود ندارند.`
                  : 'هیچ عدد فرضی نمایش داده نمی‌شود. خروجی آرایه zoneSafety را از سامانه‌های /eform/ و /sycho/ متصل کنید.'
              }
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>
      </section>
    </div>
  );
}

interface AppLaunchCardProps {
  app: PortalAppItem;
  metrics?: AppLiveMetrics;
  compact?: boolean;
  copied: boolean;
  onCopy: () => void;
  onOpenInViewer: () => void;
}

function AppLaunchCard({
  app,
  metrics,
  compact = false,
  copied,
  onCopy,
  onOpenInViewer,
}: AppLaunchCardProps) {
  const tone = getStatusToneClasses(metrics?.statusTone ?? 'neutral');
  const sparkData = metrics?.sparkline ?? [];
  const sparkColor =
    metrics?.statusTone === 'alert'
      ? '#DC2626'
      : metrics?.statusTone === 'warning'
      ? '#D97706'
      : metrics?.statusTone === 'safe'
      ? '#059669'
      : '#0E7490';

  const isExcludedFromStats = STATS_EXCLUDED_APP_IDS.includes(app.id);

  const hasPrimary =
    metrics?.primaryMetricValue !== null &&
    metrics?.primaryMetricValue !== undefined &&
    metrics?.primaryMetricValue !== '';
  const hasSecondary =
    metrics?.secondaryMetricValue !== null &&
    metrics?.secondaryMetricValue !== undefined &&
    metrics?.secondaryMetricValue !== '';

  return (
    <article className="w-full rounded-xl bg-white border border-slate-200 hover:border-cyan-700/50 transition-colors p-5 flex flex-col justify-between gap-4">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <AppIcon appId={app.id} className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11.5px] text-slate-500 flex items-center gap-1.5 flex-wrap">
                <span>{app.categoryLabel}</span>
                {app.formCode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-600" dir="ltr">
                      {app.formCode}
                    </span>
                  </>
                )}
              </div>
              <div className="text-[11px] font-mono text-slate-400 truncate" dir="ltr">
                {app.pathLabel}
              </div>
            </div>
          </div>
          {sparkData.length > 1 && <Sparkline data={sparkData} color={sparkColor} />}
        </div>

        <h3
          className={`mt-3.5 font-bold text-slate-900 leading-snug ${
            compact ? 'text-[14.5px]' : 'text-[15.5px]'
          }`}
        >
          {app.title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 leading-relaxed line-clamp-2">
          {app.subtitle}
        </p>
      </div>

      <div className="space-y-3">
        <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
          {isExcludedFromStats ? (
            <>
              <div>
                <div className="text-[11px] text-slate-500">{app.primaryMetricLabel}</div>
                <div className="text-xs font-semibold text-slate-700 mt-1">
                  اطلاعات پایه و آموزشی
                </div>
              </div>
              <div className="text-left">
                <div className="text-[11.5px] font-medium text-slate-500">
                  خارج از آمار پورتال
                </div>
                <div className="text-[11px] text-slate-400">
                  صرفاً جهت آگاهی پرسنل
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="text-[11px] text-slate-500">{app.primaryMetricLabel}</div>
                <div className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
                  {hasPrimary ? formatMetricValue(metrics?.primaryMetricValue) : '—'}
                </div>
              </div>
              <div className="text-left">
                {metrics?.statusLabel ? (
                  <div className={`text-[11.5px] font-medium ${tone.text}`}>
                    {metrics.statusLabel}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400">در انتظار داده واقعی</div>
                )}
                <div className="text-[11px] text-slate-400 tabular-nums">
                  {hasSecondary
                    ? formatMetricValue(metrics?.secondaryMetricValue)
                    : app.secondaryMetricLabel}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-cyan-800 transition-colors whitespace-nowrap shrink-0"
          >
            ورود مستقیم
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onOpenInViewer}
            title="نمایش داخل پورتال"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MonitorPlay className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onCopy}
            title={`کپی آدرس ${app.url}`}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
