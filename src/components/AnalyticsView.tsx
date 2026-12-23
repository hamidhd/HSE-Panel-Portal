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
  ACCIDENT_CATEGORY_BREAKDOWN,
  FIRE_AGENT_BREAKDOWN,
  MONTHLY_SAFETY_TREND,
  PLANT_ZONES,
  PSYCH_DIMENSIONS,
  SAFETY_CORRIDOR_IMAGE,
  ZONE_SAFETY_DATA,
} from '../data/defaultPortalData';
import { PlantZoneId } from '../types/portal';
import { formatNumberFa, formatPercentFa, toPersianDigits } from '../utils/format';

export function AnalyticsView() {
  const [selectedZone, setSelectedZone] = useState<PlantZoneId>('all');

  const filteredZones = useMemo(() => {
    if (selectedZone === 'all') return ZONE_SAFETY_DATA;
    return ZONE_SAFETY_DATA.filter((z) => z.id === selectedZone);
  }, [selectedZone]);

  const totals = useMemo(() => {
    return filteredZones.reduce(
      (acc, z) => ({
        fireTotal: acc.fireTotal + z.fireTotal,
        fireReady: acc.fireReady + z.fireReady,
        fireNeed: acc.fireNeed + z.fireDueSoon + z.fireExpired,
        activePtw: acc.activePtw + z.activePtw,
        accidentsYtd: acc.accidentsYtd + z.accidentsYtd,
        audDone: acc.audDone + z.audiometryDone,
        audTotal: acc.audTotal + z.audiometryTotal,
        clinical: acc.clinical + z.clinicalChecks,
        psychSum: acc.psychSum + z.psychScore,
      }),
      {
        fireTotal: 0,
        fireReady: 0,
        fireNeed: 0,
        activePtw: 0,
        accidentsYtd: 0,
        audDone: 0,
        audTotal: 0,
        clinical: 0,
        psychSum: 0,
      }
    );
  }, [filteredZones]);

  const firePct = totals.fireTotal
    ? Math.round((totals.fireReady / totals.fireTotal) * 100)
    : 0;
  const audPct = totals.audTotal
    ? Math.round((totals.audDone / totals.audTotal) * 100)
    : 0;
  const avgPsych = filteredZones.length
    ? Math.round(totals.psychSum / filteredZones.length)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            تحلیل و نمودارهای یکپارچه HSE
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            بررسی تلفیقی شاخص‌های ۷ سامانه در خطوط تولید ورق گالوانیزه و رنگی دانیال استیل
          </p>
        </div>
      </div>

      {/* Zone Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {PLANT_ZONES.map((zone) => {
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

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">آمادگی اطفاء حریق</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {formatPercentFa(firePct)}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatNumberFa(totals.fireReady)} از {formatNumberFa(totals.fireTotal)} کپسول
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">پوشش شنوایی‌سنجی و معاینات</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {formatPercentFa(audPct)}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatNumberFa(totals.audDone)} از {formatNumberFa(totals.audTotal)} نفر
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">میانگین شاخص روان‌سنج</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {formatNumberFa(avgPsych)} / ۱۰۰
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatNumberFa(totals.clinical)} ارزیابی بالینی مِدسِنج
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="text-xs text-slate-500">مجوز کار و حوادث سال جاری</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {formatNumberFa(totals.activePtw)} فعال
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {formatNumberFa(totals.accidentsYtd)} حادثه ثبت‌شده F-HS-07-00
          </div>
        </div>
      </div>

      {/* Editorial Fire Extinguisher Safety Panel + Agent Breakdown */}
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
              پایش دوره‌ای کپسول‌های پودر و گاز، CO2، فوم مخصوص خط رنگ و آب‌وگاز برای
              جلوگیری از توقف ایمنی خطوط تولید.
            </p>
          </div>
        </div>

        <div className="xl:col-span-7 rounded-xl bg-white border border-slate-200 p-5">
          <h2 className="text-base font-bold text-slate-900">
            موجودی کپسول‌ها بر اساس نوع ماده خاموش‌کننده
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            مقایسه تعداد کل آماده‌به‌کار با موارد نیازمند شارژ یا تست هیدرواستاتیک
          </p>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={FIRE_AGENT_BREAKDOWN}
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
        </div>
      </div>

      {/* 3-Chart Analytical Grid: Accidents (F-HS-07-00) + Health/Exams Trend + Psych Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* F-HS-07-00 Accident Categories */}
        <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col">
          <h2 className="text-base font-bold text-slate-900">
            طبقه‌بندی رویدادها (F-HS-07-00)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            ترکیب گزارش‌های ثبت‌شده در سامانه حوادث
          </p>
          <div className="h-[200px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ACCIDENT_CATEGORY_BREAKDOWN}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={2}
                >
                  {ACCIDENT_CATEGORY_BREAKDOWN.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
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
            {ACCIDENT_CATEGORY_BREAKDOWN.map((item) => (
              <li
                key={item.name}
                className="flex items-center justify-between text-slate-700"
              >
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: item.color }}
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
        </div>

        {/* Occupational Exams & Psych Trend */}
        <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col">
          <h2 className="text-base font-bold text-slate-900">
            روند معاینات شغلی و روان‌سنجی
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-3">
            مقایسه ماهانه سامانه‌های E-Form و روان‌سنج صنعتی
          </p>
          <div className="flex-1 min-h-[240px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={MONTHLY_SAFETY_TREND}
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
        </div>

        {/* Industrial Psychology Radar */}
        <div className="rounded-xl bg-white border border-slate-200 p-5 flex flex-col">
          <h2 className="text-base font-bold text-slate-900">
            نیمرخ ابعاد روان‌سنجی محیط کار
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-2">
            امتیاز از ۱۰۰ بر اساس آزمون‌های سامانه /sycho/
          </p>
          <div className="flex-1 min-h-[240px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={PSYCH_DIMENSIONS}>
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
        </div>
      </div>

      {/* High-Density Operational Summary Table */}
      <div className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            ماتریس عملکرد ایمنی و بهداشت خطوط تولید
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            مقایسه مستقیم داده‌های کلیدی هر خط در یک جدول مرجع
          </p>
        </div>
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
                const needService = zone.fireDueSoon + zone.fireExpired;
                return (
                  <tr
                    key={zone.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {zone.name}
                    </td>
                    <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                      {formatNumberFa(zone.fireReady)} / {formatNumberFa(zone.fireTotal)}
                    </td>
                    <td
                      className={`py-3 px-3 text-left whitespace-nowrap font-medium ${
                        needService > 0 ? 'text-amber-700' : 'text-emerald-700'
                      }`}
                    >
                      {needService > 0
                        ? `${formatNumberFa(needService)} مورد`
                        : 'بدون مورد'}
                    </td>
                    <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                      {formatNumberFa(zone.activePtw)}
                    </td>
                    <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                      {formatNumberFa(zone.accidentsYtd)}
                    </td>
                    <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                      {formatPercentFa(
                        Math.round((zone.audiometryDone / zone.audiometryTotal) * 100)
                      )}
                    </td>
                    <td className="py-3 px-3 text-left text-slate-700 whitespace-nowrap">
                      {formatNumberFa(zone.clinicalChecks)} مورد
                    </td>
                    <td className="py-3 px-3 text-left text-slate-900 font-semibold whitespace-nowrap">
                      {formatNumberFa(zone.psychScore)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
