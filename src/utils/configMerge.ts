import {
  DEFAULT_PORTAL_CONFIG,
  EMPTY_PORTAL_STATS,
  STATS_EXCLUDED_APP_IDS,
} from '../data/defaultPortalData';
import { PortalAppItem, PortalConfigState } from '../types/portal';
import { sanitizeStatsPayload } from './liveStats';

/**
 * Safely merges persisted localStorage configuration with the latest
 * repository defaults so future GitHub updates expose new apps/features
 * while keeping user-configured URLs, API endpoints, pins, and real stats.
 */
export function mergePortalConfig(
  saved: Partial<PortalConfigState> | null | undefined
): PortalConfigState {
  if (!saved || typeof saved !== 'object') {
    return DEFAULT_PORTAL_CONFIG;
  }

  const savedAppsMap = new Map<string, Partial<PortalAppItem>>();
  if (Array.isArray(saved.apps)) {
    for (const item of saved.apps) {
      if (item && typeof item.id === 'string') {
        savedAppsMap.set(item.id, item);
      }
    }
  }

  const mergedApps: PortalAppItem[] = DEFAULT_PORTAL_CONFIG.apps.map(
    (defaultApp) => {
      const override = savedAppsMap.get(defaultApp.id);
      if (!override) return defaultApp;
      savedAppsMap.delete(defaultApp.id);
      return {
        ...defaultApp,
        title: override.title ?? defaultApp.title,
        url: override.url ?? defaultApp.url,
        pathLabel: override.pathLabel ?? defaultApp.pathLabel,
        statsEndpoint: STATS_EXCLUDED_APP_IDS.includes(defaultApp.id)
          ? ''
          : typeof override.statsEndpoint === 'string' &&
              override.statsEndpoint.trim().length > 0
            ? override.statsEndpoint
            : defaultApp.statsEndpoint,
        pinned:
          typeof override.pinned === 'boolean'
            ? override.pinned
            : defaultApp.pinned,
      };
    }
  );

  for (const extra of savedAppsMap.values()) {
    if (extra.id && extra.title && extra.url) {
      mergedApps.push({
        id: extra.id,
        shortTitle: extra.shortTitle ?? extra.title,
        title: extra.title,
        subtitle: extra.subtitle ?? '',
        formCode: extra.formCode,
        category: extra.category ?? 'safety',
        categoryLabel: extra.categoryLabel ?? 'ایمنی',
        url: extra.url,
        pathLabel: extra.pathLabel ?? extra.url,
        statsEndpoint:
          typeof extra.statsEndpoint === 'string' ? extra.statsEndpoint : '',
        description: extra.description ?? '',
        ownerUnit: extra.ownerUnit ?? 'واحد HSE',
        primaryMetricLabel: extra.primaryMetricLabel ?? 'شاخص اصلی',
        secondaryMetricLabel: extra.secondaryMetricLabel ?? 'شاخص تکمیلی',
        pinned: Boolean(extra.pinned),
      });
    }
  }

  return {
    ...DEFAULT_PORTAL_CONFIG,
    organizationName:
      saved.organizationName ?? DEFAULT_PORTAL_CONFIG.organizationName,
    unitName: saved.unitName ?? DEFAULT_PORTAL_CONFIG.unitName,
    serverHost: saved.serverHost ?? DEFAULT_PORTAL_CONFIG.serverHost,
    summaryApiUrl:
      typeof saved.summaryApiUrl === 'string' ? saved.summaryApiUrl : '',
    autoSyncEnabled:
      typeof saved.autoSyncEnabled === 'boolean'
        ? saved.autoSyncEnabled
        : DEFAULT_PORTAL_CONFIG.autoSyncEnabled,
    autoSyncIntervalSeconds:
      typeof saved.autoSyncIntervalSeconds === 'number' &&
      Number.isFinite(saved.autoSyncIntervalSeconds) &&
      saved.autoSyncIntervalSeconds >= 15
        ? Math.round(saved.autoSyncIntervalSeconds)
        : DEFAULT_PORTAL_CONFIG.autoSyncIntervalSeconds,
    apps: mergedApps,
    stats: saved.stats
      ? sanitizeStatsPayload(saved.stats, EMPTY_PORTAL_STATS)
      : EMPTY_PORTAL_STATS,
  };
}
