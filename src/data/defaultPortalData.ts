import { PortalConfigState, RealPortalStats } from '../types/portal';

// v2 intentionally resets any previously cached v1 sample numbers in browsers
export const STORAGE_KEY = 'danial_steel_hse_portal_v2';

export const COMPANY_LOGO_IMAGE = '/assets/aistudio/logo._26404712.png';
export const HERO_PLANT_IMAGE = '/assets/aistudio/IMG_20241225_122752_5c4d7640.jpg';
export const SAFETY_CORRIDOR_IMAGE = '/src/assets/images/hse_safety_plant_1797998532383.jpg';

export const EMPTY_PORTAL_STATS: RealPortalStats = {
  sourceLabel: null,
  syncedAt: null,
  kpis: {
    safeManDays: null,
    activePermits: null,
    fireReadyPercent: null,
    fireTotalUnits: null,
    fireAttentionUnits: null,
    examsCoveragePercent: null,
    openAccidents: null,
    nearMissesMonth: null,
    psychAssessmentsMonth: null,
    medSanjEvaluationsMonth: null,
    lastUpdatedLabel: null,
  },
  appMetrics: {},
  monthlyTrend: [],
  zoneSafety: [],
  permitTypes: [],
  fireAgents: [],
  accidentCategories: [],
  psychDimensions: [],
};

export const DEFAULT_PORTAL_CONFIG: PortalConfigState = {
  organizationName: 'شرکت دانیال استیل',
  unitName: 'واحد ایمنی، بهداشت و محیط زیست (HSE)',
  serverHost: 'http://10.1.1.17',
  summaryApiUrl: '',
  stats: EMPTY_PORTAL_STATS,
  apps: [
    {
      id: 'ptw',
      shortTitle: 'مجوز کار (PTW)',
      title: 'سامانه مجوز کار (PTW)',
      subtitle: 'صدور، تأیید و پایش مجوزهای کار گرم، سرد، ارتفاع و فضای بسته',
      formCode: 'PTW',
      category: 'permits',
      categoryLabel: 'عملیات و مجوز',
      url: 'http://10.1.1.17/ptw/',
      pathLabel: '/ptw/',
      statsEndpoint: 'http://10.1.1.17/ptw/api/stats',
      description:
        'مدیریت الکترونیکی چرخه صدور مجوز کار برای فعالیت‌های پرخطر در خطوط تولید ورق گالوانیزه و رنگی.',
      ownerUnit: 'واحد ایمنی صنعتی',
      primaryMetricLabel: 'مجوز فعال امروز',
      secondaryMetricLabel: 'مجوزهای دوره',
      pinned: true,
    },
    {
      id: 'fire',
      shortTitle: 'اطفاء حریق',
      title: 'سامانه مدیریت کپسول‌های اطفاء حریق',
      subtitle: 'کنترل شارژ، تست هیدرواستاتیک و بازرسی دوره‌ای خاموش‌کننده‌ها',
      formCode: 'FIRE',
      category: 'safety',
      categoryLabel: 'ایمنی',
      url: 'http://10.1.1.17/fire/',
      pathLabel: '/fire/',
      statsEndpoint: 'http://10.1.1.17/fire/api/stats',
      description:
        'پایش موجودی و وضعیت شارژ و بازرسی کپسول‌های اطفاء حریق در سالن‌های تولید، انبار و تاسیسات کارخانه.',
      ownerUnit: 'واحد ایمنی و آتش‌نشانی',
      primaryMetricLabel: 'آماده‌به‌کار',
      secondaryMetricLabel: 'نیازمند سرویس / شارژ',
      pinned: true,
    },
    {
      id: 'accident',
      shortTitle: 'گزارش حوادث',
      title: 'سامانه مدیریت و گزارش‌دهی حوادث دانیال استیل',
      subtitle: 'ثبت حوادث، شبه‌حوادث و اقدامات اصلاحی مطابق فرم سازمانی',
      formCode: 'F-HS-07-00',
      category: 'safety',
      categoryLabel: 'ایمنی',
      url: 'http://10.1.1.17/accident/',
      pathLabel: '/accident/',
      statsEndpoint: 'http://10.1.1.17/accident/api/stats',
      description:
        'مستندسازی رسمی حوادث شغلی، ریشه‌یابی علل، پیگیری اقدامات اصلاحی و پیشگیرانه و گزارش‌های دوره.',
      ownerUnit: 'مدیریت HSE',
      primaryMetricLabel: 'پرونده باز',
      secondaryMetricLabel: 'شبه‌حادثه ثبت‌شده',
      pinned: true,
    },
    {
      id: 'safe',
      shortTitle: 'مدیریت HSE',
      title: 'Danial Steel HSE Management System',
      subtitle: 'سامانه جامع مدیریت ایمنی، بهداشت حرفه‌ای و مستندات',
      formCode: 'HSE-SYS',
      category: 'safety',
      categoryLabel: 'ایمنی',
      url: 'http://10.1.1.17/safe/auth',
      pathLabel: '/safe/auth',
      statsEndpoint: 'http://10.1.1.17/safe/api/stats',
      description:
        'هسته مرکزی مدیریت فرآیندهای HSE شامل ارزیابی ریسک، مدیریت پیمانکاران، آموزش‌ها و چک‌لیست‌های بازرسی.',
      ownerUnit: 'مدیریت HSE',
      primaryMetricLabel: 'روز بدون حادثه ناتوان‌کننده',
      secondaryMetricLabel: 'انطباق بازرسی‌ها',
      pinned: true,
    },
    {
      id: 'eform',
      shortTitle: 'معاینات و شنوایی‌سنجی',
      title: 'سامانه فرم معاینات شغلی و شنوایی‌سنجی دانیال استیل',
      subtitle: 'پرونده معاینات بدو استخدام، ادواری و نتایج ادیومتری کارکنان',
      formCode: 'E-FORM',
      category: 'health',
      categoryLabel: 'بهداشت شغلی',
      url: 'http://10.1.1.17/eform/',
      pathLabel: '/eform/',
      statsEndpoint: 'http://10.1.1.17/eform/api/stats',
      description:
        'ثبت دیجیتال فرم‌های طب کار، بررسی نتایج شنوایی‌سنجی و مدیریت معاینات ادواری کارکنان.',
      ownerUnit: 'واحد بهداشت حرفه‌ای',
      primaryMetricLabel: 'پوشش معاینات ادواری',
      secondaryMetricLabel: 'پرونده تکمیل‌شده دوره',
      pinned: true,
    },
    {
      id: 'medsanj',
      shortTitle: 'مِدسِنج (بالینی)',
      title: 'مِدسِنج — سامانه محاسبه‌گرها و مفسرهای بالینی',
      subtitle: 'تحلیل و تفسیر شاخص‌های آزمایشگاهی و بالینی طب کار',
      formCode: 'MEDSANJ',
      category: 'health',
      categoryLabel: 'بهداشت شغلی',
      url: 'http://10.1.1.17/medsanj/',
      pathLabel: '/medsanj/',
      statsEndpoint: 'http://10.1.1.17/medsanj/api/stats',
      description:
        'مجموعه محاسبه‌گرها و مفسرهای تخصصی برای پشتیبانی تصمیم پزشک طب کار و ارزیابی‌های بالینی.',
      ownerUnit: 'پزشک و تیم طب کار',
      primaryMetricLabel: 'ارزیابی بالینی دوره',
      secondaryMetricLabel: 'ماژول فعال',
      pinned: false,
    },
    {
      id: 'sycho',
      shortTitle: 'روان‌سنج صنعتی',
      title: 'روان‌سنج صنعتی — آزمون‌های روان‌شناختی محیط کار',
      subtitle: 'سنجش سلامت روان، استرس شغلی، فرسودگی و آمادگی ایمنی',
      formCode: 'SYCHO',
      category: 'psychology',
      categoryLabel: 'روان‌شناسی و بالینی',
      url: 'http://10.1.1.17/sycho/',
      pathLabel: '/sycho/',
      statsEndpoint: 'http://10.1.1.17/sycho/api/stats',
      description:
        'اجرای استاندارد آزمون‌های روان‌شناختی محیط کار برای کارکنان و اپراتورهای خطوط تولید.',
      ownerUnit: 'واحد سلامت روان صنعتی',
      primaryMetricLabel: 'آزمون اجراشده دوره',
      secondaryMetricLabel: 'شاخص میانگین سلامت روان',
      pinned: false,
    },
  ],
};

/**
 * Blank JSON template (no fabricated numbers) for backend API integration or manual import.
 */
export const STATS_JSON_TEMPLATE = {
  sourceLabel: 'آدرس یا نام منبع رسمی داده (مثلاً سرور داخلی 10.1.1.17)',
  syncedAt: null,
  kpis: {
    safeManDays: null,
    activePermits: null,
    fireReadyPercent: null,
    fireTotalUnits: null,
    fireAttentionUnits: null,
    examsCoveragePercent: null,
    openAccidents: null,
    nearMissesMonth: null,
    psychAssessmentsMonth: null,
    medSanjEvaluationsMonth: null,
    lastUpdatedLabel: null,
  },
  appMetrics: {
    ptw: { primaryMetricValue: null, secondaryMetricValue: null, compliancePercent: null, statusLabel: null, statusTone: 'neutral', sparkline: [] },
    fire: { primaryMetricValue: null, secondaryMetricValue: null, compliancePercent: null, statusLabel: null, statusTone: 'neutral', sparkline: [] },
    accident: { primaryMetricValue: null, secondaryMetricValue: null, compliancePercent: null, statusLabel: null, statusTone: 'neutral', sparkline: [] },
    safe: { primaryMetricValue: null, secondaryMetricValue: null, compliancePercent: null, statusLabel: null, statusTone: 'neutral', sparkline: [] },
    eform: { primaryMetricValue: null, secondaryMetricValue: null, compliancePercent: null, statusLabel: null, statusTone: 'neutral', sparkline: [] },
    medsanj: { primaryMetricValue: null, secondaryMetricValue: null, compliancePercent: null, statusLabel: null, statusTone: 'neutral', sparkline: [] },
    sycho: { primaryMetricValue: null, secondaryMetricValue: null, compliancePercent: null, statusLabel: null, statusTone: 'neutral', sparkline: [] },
  },
  monthlyTrend: [],
  zoneSafety: [],
  permitTypes: [],
  fireAgents: [],
  accidentCategories: [],
  psychDimensions: [],
};

export const CHART_FALLBACK_COLORS = [
  '#0E7490',
  '#059669',
  '#D97706',
  '#DC2626',
  '#475569',
  '#0284C7',
];

export const WINDOWS_SERVER_WEB_CONFIG = `<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <defaultDocument>
      <files>
        <clear />
        <add value="index.html" />
      </files>
    </defaultDocument>
    <staticContent>
      <remove fileExtension=".woff2" />
      <mimeMap fileExtension=".woff2" mimeType="font/woff2" />
      <remove fileExtension=".json" />
      <mimeMap fileExtension=".json" mimeType="application/json" />
      <remove fileExtension=".jpg" />
      <mimeMap fileExtension=".jpg" mimeType="image/jpeg" />
      <remove fileExtension=".svg" />
      <mimeMap fileExtension=".svg" mimeType="image/svg+xml" />
    </staticContent>
    <rewrite>
      <rules>
        <rule name="SPA Fallback" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
  <location path="index.html">
    <system.webServer>
      <staticContent>
        <clientCache cacheControlMode="DisableCache" />
      </staticContent>
      <httpProtocol>
        <customHeaders>
          <add name="Cache-Control" value="no-cache, no-store, must-revalidate" />
          <add name="Pragma" value="no-cache" />
          <add name="Expires" value="0" />
        </customHeaders>
      </httpProtocol>
    </system.webServer>
  </location>
  <location path="version.json">
    <system.webServer>
      <staticContent>
        <clientCache cacheControlMode="DisableCache" />
      </staticContent>
      <httpProtocol>
        <customHeaders>
          <add name="Cache-Control" value="no-cache, no-store, must-revalidate" />
          <add name="Pragma" value="no-cache" />
          <add name="Expires" value="0" />
        </customHeaders>
      </httpProtocol>
    </system.webServer>
  </location>
  <location path="assets">
    <system.webServer>
      <staticContent>
        <clientCache cacheControlMode="UseMaxAge" cacheControlMaxAge="365.00:00:00" />
      </staticContent>
    </system.webServer>
  </location>
</configuration>`;
