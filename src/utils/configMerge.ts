import { DEFAULT_PORTAL_CONFIG } from '../data/defaultPortalData';
import { PortalAppItem, PortalConfigState } from '../types/portal';

/**
 * Safely merges persisted localStorage configuration with the latest
 * repository defaults so future GitHub updates (new apps, new fields,
 * updated descriptions) are immediately available while preserving
 * user-edited URLs, KPIs, and pinned states.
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

  // Start from latest default apps so newly added apps and new schema fields appear automatically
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
        primaryMetricValue:
          override.primaryMetricValue ?? defaultApp.primaryMetricValue,
        statusLabel: override.statusLabel ?? defaultApp.statusLabel,
        pinned:
          typeof override.pinned === 'boolean'
            ? override.pinned
            : defaultApp.pinned,
      };
    }
  );

  // Preserve any custom user-added apps that do not exist in defaults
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
        description: extra.description ?? '',
        ownerUnit: extra.ownerUnit ?? 'واحد HSE',
        primaryMetricLabel: extra.primaryMetricLabel ?? 'وضعیت',
        primaryMetricValue: extra.primaryMetricValue ?? '—',
        secondaryMetricLabel: extra.secondaryMetricLabel ?? 'بخش',
        secondaryMetricValue: extra.secondaryMetricValue ?? '—',
        compliancePercent:
          typeof extra.compliancePercent === 'number'
            ? extra.compliancePercent
            : 100,
        sparkline: Array.isArray(extra.sparkline)
          ? extra.sparkline
          : [10, 10, 10, 10, 10, 10],
        statusLabel: extra.statusLabel ?? 'فعال',
        statusTone: extra.statusTone ?? 'neutral',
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
    dataNote: DEFAULT_PORTAL_CONFIG.dataNote,
    kpis: {
      ...DEFAULT_PORTAL_CONFIG.kpis,
      ...(saved.kpis ?? {}),
    },
    apps: mergedApps,
  };
}
