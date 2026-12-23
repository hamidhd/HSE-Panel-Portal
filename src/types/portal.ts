export type AppCategory = 'safety' | 'health' | 'permits' | 'psychology';

export type PortalView =
  | 'overview'
  | 'apps'
  | 'analytics'
  | 'viewer'
  | 'settings';

export type PlantZoneId =
  | 'all'
  | 'galvanizing'
  | 'coating'
  | 'pickling'
  | 'coldrolling'
  | 'warehouse'
  | 'utilities';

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
  description: string;
  ownerUnit: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  compliancePercent: number;
  sparkline: number[];
  statusLabel: string;
  statusTone: 'safe' | 'warning' | 'alert' | 'neutral';
  pinned: boolean;
}

export interface HeadlineKpis {
  safeManDays: number;
  activePermits: number;
  fireReadyPercent: number;
  fireTotalUnits: number;
  fireAttentionUnits: number;
  examsCoveragePercent: number;
  openAccidents: number;
  nearMissesMonth: number;
  psychAssessmentsMonth: number;
  medSanjEvaluationsMonth: number;
  lastUpdatedLabel: string;
}

export interface MonthlySafetyRow {
  month: string;
  accidents: number;
  nearMisses: number;
  permits: number;
  exams: number;
  psychTests: number;
}

export interface ZoneSafetyRow {
  id: Exclude<PlantZoneId, 'all'>;
  name: string;
  fireTotal: number;
  fireReady: number;
  fireDueSoon: number;
  fireExpired: number;
  activePtw: number;
  accidentsYtd: number;
  audiometryDone: number;
  audiometryTotal: number;
  psychScore: number;
  clinicalChecks: number;
}

export interface PermitTypeRow {
  type: string;
  count: number;
  color: string;
}

export interface FireAgentRow {
  agent: string;
  count: number;
  ready: number;
  needService: number;
}

export interface PortalConfigState {
  organizationName: string;
  unitName: string;
  serverHost: string;
  dataNote: string;
  kpis: HeadlineKpis;
  apps: PortalAppItem[];
}
