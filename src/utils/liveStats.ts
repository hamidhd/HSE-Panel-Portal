import { EMPTY_PORTAL_STATS } from '../data/defaultPortalData';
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

function asNullableNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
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
  return {
    safeManDays:
      'safeManDays' in obj
        ? asNullableNumber(obj.safeManDays)
        : fallback.safeManDays,
    activePermits:
      'activePermits' in obj
        ? asNullableNumber(obj.activePermits)
        : fallback.activePermits,
    fireReadyPercent:
      'fireReadyPercent' in obj
        ? asNullableNumber(obj.fireReadyPercent)
        : fallback.fireReadyPercent,
    fireTotalUnits:
      'fireTotalUnits' in obj
        ? asNullableNumber(obj.fireTotalUnits)
        : fallback.fireTotalUnits,
    fireAttentionUnits:
      'fireAttentionUnits' in obj
        ? asNullableNumber(obj.fireAttentionUnits)
        : fallback.fireAttentionUnits,
    examsCoveragePercent:
      'examsCoveragePercent' in obj
        ? asNullableNumber(obj.examsCoveragePercent)
        : fallback.examsCoveragePercent,
    openAccidents:
      'openAccidents' in obj
        ? asNullableNumber(obj.openAccidents)
        : fallback.openAccidents,
    nearMissesMonth:
      'nearMissesMonth' in obj
        ? asNullableNumber(obj.nearMissesMonth)
        : fallback.nearMissesMonth,
    psychAssessmentsMonth:
      'psychAssessmentsMonth' in obj
        ? asNullableNumber(obj.psychAssessmentsMonth)
        : fallback.psychAssessmentsMonth,
    medSanjEvaluationsMonth:
      'medSanjEvaluationsMonth' in obj
        ? asNullableNumber(obj.medSanjEvaluationsMonth)
        : fallback.medSanjEvaluationsMonth,
    lastUpdatedLabel:
      'lastUpdatedLabel' in obj
        ? asNullableString(obj.lastUpdatedLabel)
        : fallback.lastUpdatedLabel,
  };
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
  if (obj.appMetrics && typeof obj.appMetrics === 'object') {
    for (const [id, metricsRaw] of Object.entries(
      obj.appMetrics as Record<string, unknown>
    )) {
      const cleaned = sanitizeAppMetrics(metricsRaw);
      if (cleaned) {
        nextAppMetrics[id] = {
          ...(nextAppMetrics[id] ?? {}),
          ...cleaned,
        };
      }
    }
  }

  const monthlyTrend: MonthlySafetyRow[] = Array.isArray(obj.monthlyTrend)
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
    : base.monthlyTrend;

  const zoneSafety: ZoneSafetyRow[] = Array.isArray(obj.zoneSafety)
    ? obj.zoneSafety
        .filter((r): r is Record<string, unknown> => Boolean(r && typeof r === 'object'))
        .map((r, idx) => ({
          id: asNullableString(r.id) ?? `zone-${idx}`,
          name: asNullableString(r.name) ?? '',
          fireTotal: asNullableNumber(r.fireTotal),
          fireReady: asNullableNumber(r.fireReady),
          fireDueSoon: asNullableNumber(r.fireDueSoon),
          fireExpired: asNullableNumber(r.fireExpired),
          activePtw: asNullableNumber(r.activePtw),
          accidentsYtd: asNullableNumber(r.accidentsYtd),
          audiometryDone: asNullableNumber(r.audiometryDone),
          audiometryTotal: asNullableNumber(r.audiometryTotal),
          psychScore: asNullableNumber(r.psychScore),
          clinicalChecks: asNullableNumber(r.clinicalChecks),
        }))
        .filter((r) => r.name.length > 0)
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
    kpis.activePermits !== null ||
    kpis.fireReadyPercent !== null ||
    kpis.examsCoveragePercent !== null ||
    kpis.openAccidents !== null ||
    kpis.nearMissesMonth !== null ||
    kpis.psychAssessmentsMonth !== null ||
    kpis.medSanjEvaluationsMonth !== null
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
  return config.apps.some((app) => (app.statsEndpoint ?? '').trim().length > 0);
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
  let nextStats: RealPortalStats = { ...config.stats };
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
        nextStats = sanitizeStatsPayload(json, nextStats);
        nextStats.sourceLabel = summaryUrl;
        nextStats.syncedAt = checkedAt;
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

  // Per-system JSON stats endpoints (optional)
  for (const app of config.apps) {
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
        nextStats = sanitizeStatsPayload(json, nextStats);
      } else {
        const cleaned = sanitizeAppMetrics(json);
        if (cleaned) {
          nextStats = {
            ...nextStats,
            appMetrics: {
              ...nextStats.appMetrics,
              [app.id]: {
                ...(nextStats.appMetrics[app.id] ?? {}),
                ...cleaned,
                updatedAt: checkedAt,
              },
            },
          };
        }
      }
      nextStats.syncedAt = checkedAt;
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

  return { nextStats, results };
}
