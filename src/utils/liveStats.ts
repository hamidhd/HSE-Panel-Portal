import {
  EMPTY_PORTAL_STATS,
  STATS_EXCLUDED_APP_IDS,
} from '../data/defaultPortalData';
import {
  AppLiveMetrics,
  FireAgentRow,
  HeadlineKpis,
  MonthlySafetyRow,
  NamedCountRow,
  PermitTypeRow,
  PortalConfigState,
  PsychDimensionRow,
  RealPortalStats,
  SyncAppStatus,
  ZoneSafetyRow,
} from '../types/portal';
import {
  normalizeLatinDigits,
  parseIncidentDate,
  resolveSafeManDays,
} from './jalaliDate';
function asNullableNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const cleaned = normalizeLatinDigits(value.trim()).replace(/,/g, '');
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function normalizeZoneName(name: string): string {
  return name
    .trim()
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function asNullableString(value: unknown): string | null {
  if (typeof value === 'string' && value.trim() !== '') return value.trim();
  return null;
}

function asTone(
  value: unknown
): 'safe' | 'warning' | 'alert' | 'neutral' | undefined {
  if (
    value === 'safe' ||
    value === 'warning' ||
    value === 'alert' ||
    value === 'neutral'
  ) {
    return value;
  }
  return undefined;
}

function sanitizeSparkline(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => asNullableNumber(item))
    .filter((num): num is number => num !== null);
}

export function sanitizeAppMetrics(raw: unknown): AppLiveMetrics | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const primary =
    typeof obj.primaryMetricValue === 'number' &&
    Number.isFinite(obj.primaryMetricValue)
      ? obj.primaryMetricValue
      : asNullableString(obj.primaryMetricValue);
  const secondary =
    typeof obj.secondaryMetricValue === 'number' &&
    Number.isFinite(obj.secondaryMetricValue)
      ? obj.secondaryMetricValue
      : asNullableString(obj.secondaryMetricValue);

  return {
    primaryMetricValue: primary,
    secondaryMetricValue: secondary,
    compliancePercent: asNullableNumber(obj.compliancePercent),
    statusLabel: asNullableString(obj.statusLabel),
    statusTone: asTone(obj.statusTone),
    sparkline: sanitizeSparkline(obj.sparkline),
    updatedAt: asNullableString(obj.updatedAt),
  };
}

export function sanitizeKpis(
  raw: unknown,
  fallback: HeadlineKpis = EMPTY_PORTAL_STATS.kpis
): HeadlineKpis {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const obj = raw as Record<string, unknown>;
  const rawLastAccidentDate =
    'lastAccidentDate' in obj && obj.lastAccidentDate !== null
      ? asNullableString(obj.lastAccidentDate)
      : fallback.lastAccidentDate ?? null;
  const normalizedLastAccidentDate =
    rawLastAccidentDate && parseIncidentDate(rawLastAccidentDate)
      ? rawLastAccidentDate
      : null;
  const rawSafeManDays =
    'safeManDays' in obj && obj.safeManDays !== null
      ? asNullableNumber(obj.safeManDays)
      : fallback.safeManDays;
  const safeManDays = resolveSafeManDays(
    rawSafeManDays,
    normalizedLastAccidentDate
  );

  return {
    safeManDays,
    lastAccidentDate: normalizedLastAccidentDate,
    activePermits:
      'activePermits' in obj && obj.activePermits !== null
        ? asNullableNumber(obj.activePermits)
        : fallback.activePermits,
    fireReadyPercent:
      'fireReadyPercent' in obj && obj.fireReadyPercent !== null
        ? asNullableNumber(obj.fireReadyPercent)
        : fallback.fireReadyPercent,
    fireTotalUnits:
      'fireTotalUnits' in obj && obj.fireTotalUnits !== null
        ? asNullableNumber(obj.fireTotalUnits)
        : fallback.fireTotalUnits,
    fireAttentionUnits:
      'fireAttentionUnits' in obj && obj.fireAttentionUnits !== null
        ? asNullableNumber(obj.fireAttentionUnits)
        : fallback.fireAttentionUnits,
    examsCoveragePercent:
      'examsCoveragePercent' in obj && obj.examsCoveragePercent !== null
        ? asNullableNumber(obj.examsCoveragePercent)
        : fallback.examsCoveragePercent,
    openAccidents:
      'openAccidents' in obj && obj.openAccidents !== null
        ? asNullableNumber(obj.openAccidents)
        : fallback.openAccidents,
    nearMissesMonth:
      'nearMissesMonth' in obj && obj.nearMissesMonth !== null
        ? asNullableNumber(obj.nearMissesMonth)
        : fallback.nearMissesMonth,
    psychAssessmentsMonth:
      'psychAssessmentsMonth' in obj && obj.psychAssessmentsMonth !== null
        ? asNullableNumber(obj.psychAssessmentsMonth)
        : fallback.psychAssessmentsMonth,
    lastUpdatedLabel:
      'lastUpdatedLabel' in obj && obj.lastUpdatedLabel !== null
        ? asNullableString(obj.lastUpdatedLabel)
        : fallback.lastUpdatedLabel,
  };
}

function mergeMonthlyTrend(
  baseRows: MonthlySafetyRow[],
  incomingRows: MonthlySafetyRow[]
): MonthlySafetyRow[] {
  const byMonth = new Map<string, MonthlySafetyRow>();
  for (const row of baseRows) {
    byMonth.set(row.month, { ...row });
  }
  for (const row of incomingRows) {
    const prev = byMonth.get(row.month) ?? { month: row.month };
    byMonth.set(row.month, {
      month: row.month,
      accidents: row.accidents ?? prev.accidents ?? null,
      nearMisses: row.nearMisses ?? prev.nearMisses ?? null,
      permits: row.permits ?? prev.permits ?? null,
      exams: row.exams ?? prev.exams ?? null,
      psychTests: row.psychTests ?? prev.psychTests ?? null,
    });
  }
  return Array.from(byMonth.values());
}

function mergeZoneSafety(
  baseRows: ZoneSafetyRow[],
  incomingRows: ZoneSafetyRow[]
): ZoneSafetyRow[] {
  const merged: ZoneSafetyRow[] = baseRows.map((row) => ({ ...row }));
  const findIndex = (incoming: ZoneSafetyRow): number => {
    const byIdIdx = merged.findIndex((r) => r.id === incoming.id);
    if (byIdIdx !== -1) return byIdIdx;
    const normalizedIncoming = normalizeZoneName(incoming.name);
    if (!normalizedIncoming) return -1;
    return merged.findIndex(
      (r) => normalizeZoneName(r.name) === normalizedIncoming
    );
  };

  for (const row of incomingRows) {
    const idx = findIndex(row);
    if (idx === -1) {
      merged.push({ ...row });
      continue;
    }
    const prev = merged[idx];
    merged[idx] = {
      id: prev.id || row.id,
      name: row.name || prev.name,
      fireTotal: row.fireTotal ?? prev.fireTotal ?? null,
      fireReady: row.fireReady ?? prev.fireReady ?? null,
      fireDueSoon: row.fireDueSoon ?? prev.fireDueSoon ?? null,
      fireExpired: row.fireExpired ?? prev.fireExpired ?? null,
      activePtw: row.activePtw ?? prev.activePtw ?? null,
      accidentsYtd: row.accidentsYtd ?? prev.accidentsYtd ?? null,
      audiometryDone: row.audiometryDone ?? prev.audiometryDone ?? null,
      audiometryTotal: row.audiometryTotal ?? prev.audiometryTotal ?? null,
      psychScore: row.psychScore ?? prev.psychScore ?? null,
    };
  }
  return merged;
}

export function sanitizeStatsPayload(
  raw: unknown,
  base: RealPortalStats = EMPTY_PORTAL_STATS
): RealPortalStats {
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  const nextAppMetrics: Record<string, AppLiveMetrics> = {
    ...base.appMetrics,
  };
  for (const excludedId of STATS_EXCLUDED_APP_IDS) {
    delete nextAppMetrics[excludedId];
  }
  if (obj.appMetrics && typeof obj.appMetrics === 'object') {
    for (const [id, metricsRaw] of Object.entries(
      obj.appMetrics as Record<string, unknown>
    )) {
      if (STATS_EXCLUDED_APP_IDS.includes(id)) continue;
      const cleaned = sanitizeAppMetrics(metricsRaw);
      if (cleaned) {
        nextAppMetrics[id] = {
          ...(nextAppMetrics[id] ?? {}),
          ...cleaned,
        };
      }
    }
  }

  const incomingMonthlyTrend: MonthlySafetyRow[] | null = Array.isArray(
    obj.monthlyTrend
  )
    ? obj.monthlyTrend
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((r) => ({
          month: asNullableString(r.month) ?? '',
          accidents: asNullableNumber(r.accidents),
          nearMisses: asNullableNumber(r.nearMisses),
          permits: asNullableNumber(r.permits),
          exams: asNullableNumber(r.exams),
          psychTests: asNullableNumber(r.psychTests),
        }))
        .filter((r) => r.month.length > 0)
    : null;
  const monthlyTrend =
    incomingMonthlyTrend && incomingMonthlyTrend.length > 0
      ? mergeMonthlyTrend(base.monthlyTrend, incomingMonthlyTrend)
      : base.monthlyTrend;

  const incomingZoneSafety: ZoneSafetyRow[] | null = Array.isArray(
    obj.zoneSafety
  )
    ? obj.zoneSafety
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((r) => {
          const name = asNullableString(r.name) ?? '';
          const rawId = asNullableString(r.id);
          return {
            id: rawId ?? normalizeZoneName(name),
            name,
            fireTotal: asNullableNumber(r.fireTotal),
            fireReady: asNullableNumber(r.fireReady),
            fireDueSoon: asNullableNumber(r.fireDueSoon),
            fireExpired: asNullableNumber(r.fireExpired),
            activePtw: asNullableNumber(r.activePtw),
            accidentsYtd: asNullableNumber(r.accidentsYtd),
            audiometryDone: asNullableNumber(r.audiometryDone),
            audiometryTotal: asNullableNumber(r.audiometryTotal),
            psychScore: asNullableNumber(r.psychScore),
          };
        })
        .filter((r) => r.name.length > 0 && r.id.length > 0)
    : null;
  const zoneSafety =
    incomingZoneSafety && incomingZoneSafety.length > 0
      ? mergeZoneSafety(base.zoneSafety, incomingZoneSafety)
      : base.zoneSafety;

  const permitTypes: PermitTypeRow[] = Array.isArray(obj.permitTypes)
    ? obj.permitTypes
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((r) => ({
          type: asNullableString(r.type) ?? '',
          count: asNullableNumber(r.count) ?? -1,
          color: asNullableString(r.color) ?? undefined,
        }))
        .filter((r) => r.type.length > 0 && r.count >= 0)
    : base.permitTypes;

  const fireAgents: FireAgentRow[] = Array.isArray(obj.fireAgents)
    ? obj.fireAgents
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((r) => ({
          agent: asNullableString(r.agent) ?? '',
          count: asNullableNumber(r.count),
          ready: asNullableNumber(r.ready) ?? -1,
          needService: asNullableNumber(r.needService) ?? 0,
        }))
        .filter((r) => r.agent.length > 0 && r.ready >= 0)
    : base.fireAgents;

  const accidentCategories: NamedCountRow[] = Array.isArray(
    obj.accidentCategories
  )
    ? obj.accidentCategories
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((r) => ({
          name: asNullableString(r.name) ?? '',
          value: asNullableNumber(r.value) ?? -1,
          color: asNullableString(r.color) ?? undefined,
        }))
        .filter((r) => r.name.length > 0 && r.value >= 0)
    : base.accidentCategories;

  const psychDimensions: PsychDimensionRow[] = Array.isArray(
    obj.psychDimensions
  )
    ? obj.psychDimensions
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((r) => ({
          dimension: asNullableString(r.dimension) ?? '',
          score: asNullableNumber(r.score) ?? -1,
        }))
        .filter((r) => r.dimension.length > 0 && r.score >= 0)
    : base.psychDimensions;

  return {
    sourceLabel: asNullableString(obj.sourceLabel) ?? base.sourceLabel,
    syncedAt: asNullableString(obj.syncedAt) ?? base.syncedAt,
    kpis: sanitizeKpis(obj.kpis, base.kpis),
    appMetrics: nextAppMetrics,
    monthlyTrend,
    zoneSafety,
    permitTypes,
    fireAgents,
    accidentCategories,
    psychDimensions,
  };
}

export function hasAnyHeadlineData(kpis: HeadlineKpis): boolean {
  return (
    kpis.safeManDays !== null ||
    Boolean(kpis.lastAccidentDate) ||
    kpis.activePermits !== null ||
    kpis.fireReadyPercent !== null ||
    kpis.examsCoveragePercent !== null ||
    kpis.openAccidents !== null ||
    kpis.nearMissesMonth !== null ||
    kpis.psychAssessmentsMonth !== null
  );
}

export function hasAnyChartData(stats: RealPortalStats): boolean {
  return (
    stats.monthlyTrend.length > 0 ||
    stats.zoneSafety.length > 0 ||
    stats.permitTypes.length > 0 ||
    stats.fireAgents.length > 0 ||
    stats.accidentCategories.length > 0 ||
    stats.psychDimensions.length > 0
  );
}

export function hasConfiguredEndpoints(config: PortalConfigState): boolean {
  if (config.summaryApiUrl.trim().length > 0) return true;
  return config.apps.some(
    (app) =>
      !STATS_EXCLUDED_APP_IDS.includes(app.id) &&
      (app.statsEndpoint ?? '').trim().length > 0
  );
}

function nowLabelFa(): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString();
  }
}

export async function syncLiveStats(
  config: PortalConfigState
): Promise<{ nextStats: RealPortalStats; results: SyncAppStatus[] }> {
  const results: SyncAppStatus[] = [];
  let freshStats: RealPortalStats = {
    ...EMPTY_PORTAL_STATS,
    kpis: { ...EMPTY_PORTAL_STATS.kpis },
    appMetrics: {},
  };
  let mergedStats: RealPortalStats = { ...config.stats };
  const checkedAt = nowLabelFa();

  const summaryUrl = config.summaryApiUrl.trim();
  if (summaryUrl) {
    try {
      const res = await fetch(summaryUrl, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        results.push({
          target: 'API تجمیعی مرکزی',
          ok: false,
          message: `پاسخ ناموفق سرور (کد ${res.status})`,
          checkedAt,
        });
      } else {
        const json = await res.json();
        freshStats = sanitizeStatsPayload(json, freshStats);
        freshStats.sourceLabel = summaryUrl;
        freshStats.syncedAt = checkedAt;
        mergedStats = sanitizeStatsPayload(json, mergedStats);
        mergedStats.sourceLabel = summaryUrl;
        mergedStats.syncedAt = checkedAt;
        results.push({
          target: 'API تجمیعی مرکزی',
          ok: true,
          message: 'آمار با موفقیت دریافت شد.',
          checkedAt,
        });
      }
    } catch {
      results.push({
        target: 'API تجمیعی مرکزی',
        ok: false,
        message: 'اتصال برقرار نشد (دسترسی شبکه یا خطای CORS).',
        checkedAt,
      });
    }
  }

  // Per-system JSON stats endpoints (excluding informational-only apps like medsanj)
  for (const app of config.apps) {
    if (STATS_EXCLUDED_APP_IDS.includes(app.id)) continue;
    const endpoint = (app.statsEndpoint ?? '').trim();
    if (!endpoint) continue;
    try {
      const res = await fetch(endpoint, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        results.push({
          target: app.shortTitle,
          ok: false,
          message: `کد وضعیت ${res.status}`,
          checkedAt,
        });
        continue;
      }
      const json = (await res.json()) as Record<string, unknown>;
      // Accepts either full stats shape or direct single-app metrics shape
      if (
        'kpis' in json ||
        'appMetrics' in json ||
        'monthlyTrend' in json ||
        'zoneSafety' in json ||
        'permitTypes' in json ||
        'fireAgents' in json ||
        'accidentCategories' in json ||
        'psychDimensions' in json
      ) {
        freshStats = sanitizeStatsPayload(json, freshStats);
        mergedStats = sanitizeStatsPayload(json, mergedStats);
      } else {
        const cleaned = sanitizeAppMetrics(json);
        if (cleaned) {
          freshStats = {
            ...freshStats,
            appMetrics: {
              ...freshStats.appMetrics,
              [app.id]: {
                ...(freshStats.appMetrics[app.id] ?? {}),
                ...cleaned,
                updatedAt: checkedAt,
              },
            },
          };
          mergedStats = {
            ...mergedStats,
            appMetrics: {
              ...mergedStats.appMetrics,
              [app.id]: {
                ...(mergedStats.appMetrics[app.id] ?? {}),
                ...cleaned,
                updatedAt: checkedAt,
              },
            },
          };
        }
      }
      freshStats.syncedAt = checkedAt;
      mergedStats.syncedAt = checkedAt;
      if (!freshStats.sourceLabel) {
        freshStats.sourceLabel = 'همگام‌سازی خودکار سامانه‌ها';
      }
      if (!mergedStats.sourceLabel) {
        mergedStats.sourceLabel = 'همگام‌سازی خودکار سامانه‌ها';
      }
      results.push({
        target: app.shortTitle,
        ok: true,
        message: 'داده واقعی دریافت شد.',
        checkedAt,
      });
    } catch {
      results.push({
        target: app.shortTitle,
        ok: false,
        message: 'عدم دسترسی یا مسدودشدن CORS.',
        checkedAt,
      });
    }
  }

  const hasAnySuccess = results.some((r) => r.ok);
  const allSucceeded = results.length > 0 && results.every((r) => r.ok);
  const nextStats = allSucceeded
    ? freshStats
    : hasAnySuccess
      ? mergedStats
      : config.stats;

  return { nextStats, results };
}
