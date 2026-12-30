export type AppCategory = 'safety' | 'health' | 'permits' | 'psychology';

export type PortalView =
  | 'overview'
  | 'apps'
  | 'analytics'
  | 'viewer'
  | 'settings';

export interface PortalAppItem {
  id: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  formCode?: string;
  category: AppCategory;
  categoryLabel: string;
  url: string;
  pathLabel: string;
  statsEndpoint?: string;
  description: string;
  ownerUnit: string;
  primaryMetricLabel: string;
  secondaryMetricLabel: string;
  pinned: boolean;
}

export interface AppLiveMetrics {
  primaryMetricValue?: string | number | null;
  secondaryMetricValue?: string | number | null;
  compliancePercent?: number | null;
  statusLabel?: string | null;
  statusTone?: 'safe' | 'warning' | 'alert' | 'neutral';
  sparkline?: number[];
  updatedAt?: string | null;
}

export interface HeadlineKpis {
  safeManDays: number | null;
  lastAccidentDate?: string | null;
  activePermits: number | null;
  fireReadyPercent: number | null;
  fireTotalUnits: number | null;
  fireAttentionUnits: number | null;
  examsCoveragePercent: number | null;
  openAccidents: number | null;
  nearMissesMonth: number | null;
  psychAssessmentsMonth: number | null;
  lastUpdatedLabel: string | null;
}

export interface MonthlySafetyRow {
  month: string;
  accidents?: number | null;
  nearMisses?: number | null;
  permits?: number | null;
  exams?: number | null;
  psychTests?: number | null;
}

export interface ZoneSafetyRow {
  id: string;
  name: string;
  fireTotal?: number | null;
  fireReady?: number | null;
  fireDueSoon?: number | null;
  fireExpired?: number | null;
  activePtw?: number | null;
  accidentsYtd?: number | null;
  audiometryDone?: number | null;
  audiometryTotal?: number | null;
  psychScore?: number | null;
}

export interface PermitTypeRow {
  type: string;
  count: number;
  color?: string;
}

export interface FireAgentRow {
  agent: string;
  count?: number | null;
  ready: number;
  needService: number;
}

export interface NamedCountRow {
  name: string;
  value: number;
  color?: string;
}

export interface PsychDimensionRow {
  dimension: string;
  score: number;
}

/**
 * Real statistical dataset returned by internal system APIs or imported from an official JSON export.
 * All fields are optional/empty by default so no fabricated numbers are ever displayed.
 */
export interface RealPortalStats {
  sourceLabel?: string | null;
  syncedAt?: string | null;
  kpis: HeadlineKpis;
  appMetrics: Record<string, AppLiveMetrics>;
  monthlyTrend: MonthlySafetyRow[];
  zoneSafety: ZoneSafetyRow[];
  permitTypes: PermitTypeRow[];
  fireAgents: FireAgentRow[];
  accidentCategories: NamedCountRow[];
  psychDimensions: PsychDimensionRow[];
}

export interface SyncAppStatus {
  target: string;
  ok: boolean;
  message: string;
  checkedAt: string;
}

export interface PortalConfigState {
  organizationName: string;
  unitName: string;
  serverHost: string;
  summaryApiUrl: string;
  autoSyncEnabled?: boolean;
  autoSyncIntervalSeconds?: number;
  apps: PortalAppItem[];
  stats: RealPortalStats;
}
