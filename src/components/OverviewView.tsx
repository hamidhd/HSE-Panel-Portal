import { useState } from 'react';
import {
  ArrowUpLeft,
  Check,
  Copy,
  ExternalLink,
  MonitorPlay,
  SlidersHorizontal,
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
  HERO_PLANT_IMAGE,
  MONTHLY_SAFETY_TREND,
  PERMIT_TYPE_DISTRIBUTION,
  ZONE_SAFETY_DATA,
} from '../data/defaultPortalData';
import { PortalAppItem, PortalConfigState, PortalView } from '../types/portal';
import {
  copyToClipboard,
  formatNumberFa,
  formatPercentFa,
  getStatusToneClasses,
  toPersianDigits,
} from '../utils/format';
import { AppIcon } from './AppIcon';
import { Sparkline } from './Sparkline';

interface OverviewViewProps {
  config: PortalConfigState;
  onNavigate: (view: PortalView) => void;
  onOpenAppInViewer: (appId: string) => void;
  onOpenQuickEdit: () => void;
}

export function OverviewView({
  config,
  onNavigate,
  onOpenAppInViewer,
  onOpenQuickEdit,
}: OverviewViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (app: PortalAppItem) => {
    const ok = await copyToClipboard(app.url);
    if (ok) {
      setCopiedId(app.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  // Order apps cleanly: 3 primary operational modules (row 1) + 4 specialized modules (row 2)
  const orderedIds = ['safe', 'ptw', 'accident', 'fire', 'eform', 'medsanj', 'sycho'];
  const orderedApps = orderedIds
    .map((id) => config.apps.find((a) => a.id === id))
    .filter((a): a is PortalAppItem => Boolean(a));
  const extraApps = config.apps.filter((a) => !orderedIds.includes(a.id));
  const primaryRowApps = orderedApps.slice(0, 3);
  const secondaryRowApps = [...orderedApps.slice(3), ...extraApps];

  const { kpis } = config;

  const fireChartData = ZONE_SAFETY_DATA.map((zone) => ({
    name: zone.name.replace(' و بارگیری', '').replace(' و پست برق', ''),
    آماده‌به‌کار: zone.fireReady,
    نیازمند_سرویس: zone.fireDueSoon + zone.fireExpired,
  }));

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
              معاینات شغلی، مِدسِنج و روان‌سنج صنعتی همراه با نمای تحلیلی خطوط تولید.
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
            <button
              type="button"
              onClick={onOpenQuickEdit}
              className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-inset ring-white/25 hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              به‌روزرسانی آمار
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Full-Width KPI Strip */}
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
              {formatNumberFa(kpis.safeManDays)}
            </span>
            <span className="text-xs text-slate-500">روز</span>
          </div>
          <div className="mt-2 text-xs text-emerald-700 font-medium">
            {formatNumberFa(kpis.openAccidents)} پرونده باز در فرم F-HS-07-00
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            آمادگی کپسول‌های اطفاء حریق
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {formatPercentFa(kpis.fireReadyPercent)}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              از {formatNumberFa(kpis.fireTotalUnits)} دستگاه
            </span>
          </div>
          <div className="mt-2 text-xs text-amber-700 font-medium">
            {formatNumberFa(kpis.fireAttentionUnits)} دستگاه نیازمند شارژ یا بازرسی
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            پوشش معاینات شغلی و شنوایی‌سنجی
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {formatPercentFa(kpis.examsCoveragePercent)}
            </span>
            <span className="text-xs text-slate-500">برنامه ادواری</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            {formatNumberFa(kpis.medSanjEvaluationsMonth)} ارزیابی بالینی مِدسِنج در ماه
          </div>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">
            مجوزهای کار فعال امروز (PTW)
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tabular-nums">
              {formatNumberFa(kpis.activePermits)}
            </span>
            <span className="text-xs text-slate-500">مجوز جاری</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            {formatNumberFa(kpis.psychAssessmentsMonth)} آزمون روان‌سنج صنعتی در ماه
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
              دوره گزارش: {kpis.lastUpdatedLabel} · کلیک روی هر سامانه برای ورود مستقیم یا نمایش داخل پورتال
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
                روند ۶ ماهه گزارش‌های حوادث، شبه‌حوادث و مجوز کار
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                داده‌های تجمیعی سامانه‌های F-HS-07-00 و PTW
              </p>
            </div>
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
          </div>
          <div className="h-[270px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={MONTHLY_SAFETY_TREND}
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
        </div>

        <div className="xl:col-span-5 rounded-xl bg-white border border-slate-200 p-5">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              وضعیت کپسول‌های اطفاء حریق بر اساس سالن
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              تفکیک دستگاه‌های آماده‌به‌کار و نیازمند سرویس/شارژ
            </p>
          </div>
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
                <Bar
                  dataKey="آماده‌به‌کار"
                  stackId="a"
                  fill="#059669"
                  radius={[0, 0, 0, 0]}
                  barSize={28}
                />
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
              مجموع {formatNumberFa(PERMIT_TYPE_DISTRIBUTION.reduce((s, r) => s + r.count, 0))} مجوز صادرشده در شیفت جاری
            </p>
          </div>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={PERMIT_TYPE_DISTRIBUTION}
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
                  {PERMIT_TYPE_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.type} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl bg-white border border-slate-200 p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                پوشش معاینات شغلی، شنوایی‌سنجی و شاخص روان‌سنج به تفکیک خط
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ترکیب خروجی سامانه‌های E-Form، مِدسِنج و روان‌سنج صنعتی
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
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 text-right font-medium">خط تولید / بخش</th>
                  <th className="py-2.5 text-right font-medium">شنوایی‌سنجی و معاینه</th>
                  <th className="py-2.5 text-left font-medium">درصد پوشش</th>
                  <th className="py-2.5 text-left font-medium">روان‌سنج</th>
                  <th className="py-2.5 text-left font-medium">ارزیابی مِدسِنج</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ZONE_SAFETY_DATA.map((zone) => {
                  const pct = Math.round(
                    (zone.audiometryDone / zone.audiometryTotal) * 100
                  );
                  return (
                    <tr key={zone.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 font-medium text-slate-900 whitespace-nowrap">
                        {zone.name}
                      </td>
                      <td className="py-2.5 min-w-[150px]">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-cyan-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-500 tabular-nums whitespace-nowrap">
                            {formatNumberFa(zone.audiometryDone)}/{formatNumberFa(zone.audiometryTotal)}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 text-left font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                        {formatPercentFa(pct)}
                      </td>
                      <td className="py-2.5 text-left text-slate-700 tabular-nums whitespace-nowrap">
                        {formatNumberFa(zone.psychScore)} از ۱۰۰
                      </td>
                      <td className="py-2.5 text-left text-slate-700 tabular-nums whitespace-nowrap">
                        {formatNumberFa(zone.clinicalChecks)} مورد
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Transparent local data note */}
      <div className="text-xs text-slate-500 pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>{config.dataNote}</span>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="text-cyan-800 hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          راهنمای استقرار روی Windows Server
        </button>
      </div>
    </div>
  );
}

interface AppLaunchCardProps {
  app: PortalAppItem;
  compact?: boolean;
  copied: boolean;
  onCopy: () => void;
  onOpenInViewer: () => void;
}

function AppLaunchCard({
  app,
  compact = false,
  copied,
  onCopy,
  onOpenInViewer,
}: AppLaunchCardProps) {
  const tone = getStatusToneClasses(app.statusTone);
  const sparkColor =
    app.statusTone === 'alert'
      ? '#DC2626'
      : app.statusTone === 'warning'
      ? '#D97706'
      : app.statusTone === 'safe'
      ? '#059669'
      : '#0E7490';

  return (
    <article className="w-full rounded-xl bg-white border border-slate-200 hover:border-cyan-700/50 transition-colors p-5 flex flex-col justify-between gap-4">
      <div>
        {/* Top unboxed metadata row */}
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
          <Sparkline data={app.sparkline} color={sparkColor} />
        </div>

        <h3 className={`mt-3.5 font-bold text-slate-900 leading-snug ${compact ? 'text-[14.5px]' : 'text-[15.5px]'}`}>
          {app.title}
        </h3>
        <p className="mt-1 text-xs text-slate-500 leading-relaxed line-clamp-2">
          {app.subtitle}
        </p>
      </div>

      <div className="space-y-3">
        {/* Metric line */}
        <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
          <div>
            <div className="text-[11px] text-slate-500">{app.primaryMetricLabel}</div>
            <div className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
              {app.primaryMetricValue}
            </div>
          </div>
          <div className="text-left">
            <div className={`text-[11.5px] font-medium ${tone.text}`}>
              {app.statusLabel}
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              {app.secondaryMetricValue}
            </div>
          </div>
        </div>

        {/* Actions */}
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
