import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CHART_FALLBACK_COLORS,
  SAFETY_CORRIDOR_IMAGE,
} from '../data/defaultPortalData';
import { PortalConfigState, PortalView } from '../types/portal';
import { formatNumberFa, formatPercentFa, toPersianDigits } from '../utils/format';
import { DataEmptyState } from './DataEmptyState';

interface AnalyticsViewProps {
  config: PortalConfigState;
  onNavigate: (view: PortalView) => void;
}

export function AnalyticsView({ config, onNavigate }: AnalyticsViewProps) {
  const { stats } = config;
  const [selectedZone, setSelectedZone] = useState<string>('all');

  const zoneOptions = useMemo(() => {
    return [
      { id: 'all', label: 'همه خطوط تولید' },
      ...stats.zoneSafety.map((z) => ({ id: z.id, label: z.name })),
    ];
  }, [stats.zoneSafety]);

  const filteredZones = useMemo(() => {
    if (selectedZone === 'all') return stats.zoneSafety;
    return stats.zoneSafety.filter((z) => z.id === selectedZone);
  }, [selectedZone, stats.zoneSafety]);

  const totals = useMemo(() => {
    let fireTotal = 0;
    let fireReady = 0;
    let hasFire = false;
    let audDone = 0;
    let audTotal = 0;
    let hasAud = false;
    let psychSum = 0;
    let psychCount = 0;
    let clinicalSum = 0;
    let hasClinical = false;
    let activePtwSum = 0;
    let hasPtw = false;
    let accidentsSum = 0;
    let hasAccidents = false;

    for (const z of filteredZones) {
      if (z.fireTotal !== null && z.fireTotal !== undefined) {
        fireTotal += z.fireTotal;
        fireReady += z.fireReady ?? 0;
        hasFire = true;
      }
      if (
        z.audiometryTotal !== null &&
        z.audiometryTotal !== undefined &&
        z.audiometryTotal > 0
      ) {
        audTotal += z.audiometryTotal;
        audDone += z.audiometryDone ?? 0;
        hasAud = true;
      }
      if (z.psychScore !== null && z.psychScore !== undefined) {
        psychSum += z.psychScore;
        psychCount += 1;
      }
      if (z.clinicalChecks !== null && z.clinicalChecks !== undefined) {
        clinicalSum += z.clinicalChecks;
        hasClinical = true;
      }
      if (z.activePtw !== null && z.activePtw !== undefined) {
        activePtwSum += z.activePtw;
        hasPtw = true;
      }
      if (z.accidentsYtd !== null && z.accidentsYtd !== undefined) {
        accidentsSum += z.accidentsYtd;
        hasAccidents = true;
      }
    }

    return {
      fireTotal,
      fireReady,
      hasFire,
      audDone,
      audTotal,
      hasAud,
      psychAvg: psychCount > 0 ? Math.round(psychSum / psychCount) : null,
      clinicalSum,
      hasClinical,
      activePtwSum,
      hasPtw,
      accidentsSum,
      hasAccidents,
    };
  }, [filteredZones]);

  const firePct =
    totals.hasFire && totals.fireTotal > 0
      ? Math.round((totals.fireReady / totals.fireTotal) * 100)
      : null;
  const audPct =
    totals.hasAud && totals.audTotal > 0
      ? Math.round((totals.audDone / totals.audTotal) * 100)
      : null;

  const hasHealthTrend = stats.monthlyTrend.some(
    (row) =>
      (row.exams !== null && row.exams !== undefined) ||
      (row.psychTests !== null && row.psychTests !== undefined)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            تحلیل و نمودارهای یکپارچه HSE
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            تمامی نمودارها صرفاً بر اساس داده‌های واقعی دریافت‌شده از ۷ سامانه دانیال استیل رسم می‌شوند
          </p>
        </div>
        {stats.syncedAt && (
          <div className="text-xs text-slate-500">
            آخرین بروزرسانی: {stats.syncedAt}
          </div>
        )}
      </div>

      {/* Dynamic Zone Filter Bar (only when real zone data exists) */}
      {zoneOptions.length > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {zoneOptions.map((zone) => {
            const active = selectedZone === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">آمادگی اطفاء حریق</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {firePct !== null ? formatPercentFa(firePct) : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {totals.hasFire
              ? `${formatNumberFa(totals.fireReady)} از ${formatNumberFa(totals.fireTotal)} کپسول`
              : 'بدون داده از /fire/'}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">پوشش شنوایی‌سنجی و معاینات</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {audPct !== null ? formatPercentFa(audPct) : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {totals.hasAud
              ? `${formatNumberFa(totals.audDone)} از ${formatNumberFa(totals.audTotal)} نفر`
              : 'بدون داده از /eform/'}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">میانگین شاخص روان‌سنج</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {totals.psychAvg !== null
              ? `${formatNumberFa(totals.psychAvg)} / ۱۰۰`
              : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {totals.hasClinical
              ? `${formatNumberFa(totals.clinicalSum)} ارزیابی بالینی مِدسِنج`
              : 'بدون داده از /sycho/ و /medsanj/'}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">مجوز کار و حوادث</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {totals.hasPtw ? `${formatNumberFa(totals.activePtwSum)} فعال` : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {totals.hasAccidents
              ? `${formatNumberFa(totals.accidentsSum)} حادثه ثبت‌شده F-HS-07-00`
              : 'بدون داده از /ptw/ و /accident/'}
          </div>
        </div>
      </div>

      {/* Fire Extinguisher Safety Panel + Agent Breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-5 relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 min-h-[260px] flex items-end">
          <img
            src={SAFETY_CORRIDOR_IMAGE}
            alt="ایستگاه کپسول‌های اطفاء حریق در راهروی سالن تولید دانیال استیل"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 p-6">
            <div className="text-xs text-cyan-200 mb-1">
              سامانه مدیریت کپسول‌های اطفاء حریق · /fire/
            </div>
            <h2 className="text-lg font-bold text-white">
              آمادگی تجهیزات خاموش‌کننده در سراسر کارخانه
            </h2>
            <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">
              نمودار مقابل صرفاً بر اساس خروجی واقعی ثبت‌شده در سامانه اطفاء حریق نمایش داده می‌شود.
            </p>
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl bg-white border border-slate-200 p-5">
          <h2 className="text-base font-bold text-slate-900">
            موجودی کپسول‌ها بر اساس نوع ماده خاموش‌کننده
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            مقایسه تعداد آماده‌به‌کار با موارد نیازمند شارژ یا تست هیدرواستاتیک
          </p>
          {stats.fireAgents.length > 0 ? (
            <div className="h-[220px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.fireAgents}
                  margin={{ top: 8, right: 12, left: -14, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="agent"
                    tick={{ fill: '#334155', fontSize: 11 }}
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
                      name === 'ready' ? 'آماده‌به‌کار' : 'نیازمند سرویس',
                    ]}
                  />
                  <Bar dataKey="ready" stackId="s" fill="#059669" barSize={32} />
                  <Bar
                    dataKey="needService"
                    stackId="s"
                    fill="#D97706"
                    radius={[4, 4, 0, 0]}
                    barSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <DataEmptyState
              compact
              title="اطلاعات نوع کپسول‌ها دریافت نشده"
              description="کلید fireAgents را از API سامانه /fire/ یا فایل خروجی واقعی JSON وارد کنید."
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>
      </div>

      {/* 3-Chart Analytical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col">
          <h2 className="text-base font-bold text-slate-900">
            طبقه‌بندی رویدادها (F-HS-07-00)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            ترکیب گزارش‌های واقعی سامانه حوادث
          </p>
          {stats.accidentCategories.length > 0 ? (
            <>
              <div className="h-[200px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.accidentCategories}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                    >
                      {stats.accidentCategories.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={
                            entry.color ||
                            CHART_FALLBACK_COLORS[idx % CHART_FALLBACK_COLORS.length]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                        direction: 'rtl',
                        textAlign: 'right',
                      }}
                      formatter={(value: unknown) => [
                        `${formatNumberFa(Number(value))} مورد`,
                        'تعداد',
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs">
                {stats.accidentCategories.map((item, idx) => (
                  <li
                    key={item.name}
                    className="flex items-center justify-between text-slate-700"
                  >
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-sm shrink-0"
                        style={{
                          backgroundColor:
                            item.color ||
                            CHART_FALLBACK_COLORS[idx % CHART_FALLBACK_COLORS.length],
                        }}
                        aria-hidden="true"
                      />
                      {item.name}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatNumberFa(item.value)} مورد
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <DataEmptyState
              compact
              title="داده حوادث موجود نیست"
              description="کلید accidentCategories از سامانه /accident/ دریافت می‌شود."
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col">
          <h2 className="text-base font-bold text-slate-900">
            روند معاینات شغلی و روان‌سنجی
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-3">
            مقایسه ماهانه سامانه‌های /eform/ و /sycho/
          </p>
          {hasHealthTrend ? (
            <div className="flex-1 min-h-[240px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.monthlyTrend}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="examsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0E7490" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0E7490" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="psychGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#334155" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#334155" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#475569', fontSize: 11.5 }}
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
                      `${formatNumberFa(Number(value))} نفر`,
                      name === 'exams' ? 'معاینات و شنوایی‌سنجی' : 'آزمون روان‌سنج',
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="exams"
                    stroke="#0E7490"
                    strokeWidth={2}
                    fill="url(#examsGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="psychTests"
                    stroke="#334155"
                    strokeWidth={2}
                    fill="url(#psychGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <DataEmptyState
              compact
              title="روند ماهانه ثبت نشده"
              description="پس از اتصال خروجی سامانه‌های /eform/ و /sycho/ نمودار ترسیم می‌شود."
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col">
          <h2 className="text-base font-bold text-slate-900">
            نیمرخ ابعاد روان‌سنجی محیط کار
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            امتیاز واقعی از ۱۰۰ بر اساس آزمون‌های /sycho/
          </p>
          {stats.psychDimensions.length > 0 ? (
            <div className="flex-1 min-h-[240px] w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  cx="50%"
                  cy="50%"
                  outerRadius="70%"
                  data={stats.psychDimensions}
                >
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis
                    dataKey="dimension"
                    tick={{ fill: '#334155', fontSize: 11 }}
                  />
                  <Radar
                    dataKey="score"
                    stroke="#0E7490"
                    fill="#0E7490"
                    fillOpacity={0.22}
                    strokeWidth={2}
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
                      `${formatNumberFa(Number(value))} از ۱۰۰`,
                      'امتیاز شاخص',
                    ]}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <DataEmptyState
              compact
              title="داده روان‌سنجی موجود نیست"
              description="کلید psychDimensions از سامانه /sycho/ دریافت می‌شود."
              onAction={() => onNavigate('settings')}
            />
          )}
        </div>
      </div>

      {/* Operational Summary Table */}
      <div className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            ماتریس عملکرد ایمنی و بهداشت خطوط تولید
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            جدول مرجع تفکیک خطوط تولید صرفاً از داده‌های واقعی بارگذاری‌شده
          </p>
        </div>
        {filteredZones.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 px-3 text-right font-medium">خط / بخش</th>
                  <th className="py-2.5 px-3 text-left font-medium">کپسول آماده‌به‌کار</th>
                  <th className="py-2.5 px-3 text-left font-medium">سررسید نزدیک / منقضی</th>
                  <th className="py-2.5 px-3 text-left font-medium">PTW فعال</th>
                  <th className="py-2.5 px-3 text-left font-medium">حادثه سال جاری</th>
                  <th className="py-2.5 px-3 text-left font-medium">شنوایی‌سنجی</th>
                  <th className="py-2.5 px-3 text-left font-medium">مِدسِنج</th>
                  <th className="py-2.5 px-3 text-left font-medium">روان‌سنج</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {filteredZones.map((zone) => {
                  const hasFireZ =
                    zone.fireTotal !== null && zone.fireTotal !== undefined;
                  const needService =
                    (zone.fireDueSoon ?? 0) + (zone.fireExpired ?? 0);
                  const hasAudZ =
                    zone.audiometryTotal !== null &&
                    zone.audiometryTotal !== undefined &&
                    zone.audiometryTotal > 0;
                  return (
                    <tr
                      key={zone.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3 px-3 font-medium text-slate-900 whitespace-nowrap">
                        {zone.name}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                        {hasFireZ
                          ? `${formatNumberFa(zone.fireReady ?? 0)} / ${formatNumberFa(
                              zone.fireTotal ?? 0
                            )}`
                          : '—'}
                      </td>
                      <td
                        className={`py-3 px-3 text-left whitespace-nowrap font-medium ${
                          hasFireZ
                            ? needService > 0
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                            : 'text-slate-400'
                        }`}
                      >
                        {hasFireZ
                          ? needService > 0
                            ? `${formatNumberFa(needService)} مورد`
                            : 'بدون مورد'
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                        {zone.activePtw !== null && zone.activePtw !== undefined
                          ? formatNumberFa(zone.activePtw)
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                        {zone.accidentsYtd !== null &&
                        zone.accidentsYtd !== undefined
                          ? formatNumberFa(zone.accidentsYtd)
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                        {hasAudZ
                          ? formatPercentFa(
                              Math.round(
                                ((zone.audiometryDone ?? 0) /
                                  (zone.audiometryTotal ?? 1)) *
                                  100
                              )
                            )
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                        {zone.clinicalChecks !== null &&
                        zone.clinicalChecks !== undefined
                          ? `${formatNumberFa(zone.clinicalChecks)} مورد`
                          : '—'}
                      </td>
                      <td className="py-3 px-3 text-left text-slate-900 font-semibold whitespace-nowrap">
                        {zone.psychScore !== null &&
                        zone.psychScore !== undefined
                          ? formatNumberFa(zone.psychScore)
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
            title="داده خطوط تولید هنوز بارگذاری نشده است"
            description="برای تکمیل این ماتریس، خروجی واقعی سامانه‌ها (آرایه zoneSafety) را از طریق API داخلی یا فایل JSON در بخش تنظیمات بارگذاری کنید."
            onAction={() => onNavigate('settings')}
          />
        )}
      </div>
    </div>
  );
}
