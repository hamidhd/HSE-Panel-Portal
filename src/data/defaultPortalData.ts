import {
  FireAgentRow,
  MonthlySafetyRow,
  PermitTypeRow,
  PlantZoneId,
  PortalConfigState,
  ZoneSafetyRow,
} from '../types/portal';

export const STORAGE_KEY = 'danial_steel_hse_portal_v1';

export const COMPANY_LOGO_IMAGE = '/assets/aistudio/logo._26404712.png';
export const HERO_PLANT_IMAGE = '/assets/aistudio/IMG_20241225_122752_5c4d7640.jpg';
export const SAFETY_CORRIDOR_IMAGE = '/src/assets/images/hse_safety_plant_1797998532383.jpg';

export const DEFAULT_PORTAL_CONFIG: PortalConfigState = {
  organizationName: 'شرکت دانیال استیل',
  unitName: 'واحد ایمنی، بهداشت و محیط زیست (HSE)',
  serverHost: 'http://10.1.1.17',
  dataNote: 'آمار نمایش‌داده‌شده نمونه اولیه کارخانه است و از بخش «ویرایش آمار» یا «تنظیمات و استقرار سرور» قابل به‌روزرسانی محلی است.',
  kpis: {
    safeManDays: 428,
    activePermits: 14,
    fireReadyPercent: 96,
    fireTotalUnits: 186,
    fireAttentionUnits: 7,
    examsCoveragePercent: 92,
    openAccidents: 2,
    nearMissesMonth: 19,
    psychAssessmentsMonth: 64,
    medSanjEvaluationsMonth: 112,
    lastUpdatedLabel: 'آذر ۱۴۰۵',
  },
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
      description:
        'مدیریت الکترونیکی چرخه صدور مجوز کار برای فعالیت‌های پرخطر در خطوط گالوانیزه، خط رنگ، اسیدشویی و تعمیرات پست برق.',
      ownerUnit: 'واحد ایمنی صنعتی',
      primaryMetricLabel: 'مجوز فعال امروز',
      primaryMetricValue: '۱۴ مورد',
      secondaryMetricLabel: 'تمدیدشده این هفته',
      secondaryMetricValue: '۴۷ مجوز',
      compliancePercent: 98,
      sparkline: [32, 41, 38, 45, 52, 47],
      statusLabel: 'تحت پایش',
      statusTone: 'neutral',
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
      description:
        'پایش کامل موجودی کپسول‌های پودر و گاز، CO2، فوم و آب‌وگاز در سالن‌های تولید، انبار کویل، اتاق رنگ و تاسیسات مرکزی.',
      ownerUnit: 'واحد ایمنی و آتش‌نشانی',
      primaryMetricLabel: 'آماده‌به‌کار',
      primaryMetricValue: '۱۷۹ از ۱۸۶',
      secondaryMetricLabel: 'نیازمند شارژ یا بازرسی',
      secondaryMetricValue: '۷ کپسول',
      compliancePercent: 96,
      sparkline: [91, 93, 94, 95, 95, 96],
      statusLabel: '۷ مورد سررسید نزدیک',
      statusTone: 'warning',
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
      description:
        'مستندسازی رسمی حوادث شغلی، ریشه‌یابی علل، پیگیری اقدامات اصلاحی و پیشگیرانه و گزارش شاخص‌های ایمنی (LTIFR).',
      ownerUnit: 'مدیریت HSE',
      primaryMetricLabel: 'پرونده باز',
      primaryMetricValue: '۲ مورد',
      secondaryMetricLabel: 'شبه‌حادثه ثبت‌شده',
      secondaryMetricValue: '۱۹ مورد',
      compliancePercent: 94,
      sparkline: [12, 16, 14, 21, 18, 19],
      statusLabel: 'پیگیری فعال',
      statusTone: 'alert',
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
      description:
        'هسته مرکزی مدیریت فرآیندهای HSE شامل ارزیابی ریسک، مدیریت پیمانکاران، آموزش‌ها، چک‌لیست‌های بازرسی و گزارش‌های مدیریتی.',
      ownerUnit: 'مدیریت HSE',
      primaryMetricLabel: 'روز بدون حادثه ناتوان‌کننده',
      primaryMetricValue: '۴۲۸ روز',
      secondaryMetricLabel: 'انطباق بازرسی‌ها',
      secondaryMetricValue: '۹۵٪',
      compliancePercent: 95,
      sparkline: [88, 90, 91, 93, 94, 95],
      statusLabel: 'انطباق مطلوب',
      statusTone: 'safe',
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
      description:
        'ثبت دیجیتال فرم‌های طب کار، بررسی افت شنوایی در نواحی پرسر‌وصدای خطوط نورد، گالوانیزه و اسیدشویی و ارجاع‌های تخصصی.',
      ownerUnit: 'واحد بهداشت حرفه‌ای',
      primaryMetricLabel: 'پوشش معاینات ادواری',
      primaryMetricValue: '۹۲٪',
      secondaryMetricLabel: 'پرونده تکمیل‌شده ماه',
      secondaryMetricValue: '۵۸ نفر',
      compliancePercent: 92,
      sparkline: [78, 82, 85, 88, 90, 92],
      statusLabel: 'در حال تکمیل',
      statusTone: 'safe',
      pinned: true,
    },
    {
      id: 'medsanj',
      shortTitle: 'مِدسِنج (بالینی)',
      title: 'مِدسِنج — سامانه محاسبه‌گرها و مفسرهای بالینی',
      subtitle: 'تحلیل و تفسیر سریع شاخص‌های آزمایشگاهی و بالینی طب کار',
      formCode: 'MEDSANJ',
      category: 'health',
      categoryLabel: 'بهداشت شغلی',
      url: 'http://10.1.1.17/medsanj/',
      pathLabel: '/medsanj/',
      description:
        'مجموعه محاسبه‌گرها و مفسرهای تخصصی برای پشتیبانی تصمیم پزشک طب کار شامل ارزیابی اسپیرومتری، شنوایی، BMI، خطر قلبی و ریه.',
      ownerUnit: 'پزشک و تیم طب کار',
      primaryMetricLabel: 'ارزیابی بالینی این ماه',
      primaryMetricValue: '۱۱۲ مورد',
      secondaryMetricLabel: 'ابزار محاسباتی فعال',
      secondaryMetricValue: '۲۴ ماژول',
      compliancePercent: 97,
      sparkline: [74, 86, 92, 99, 105, 112],
      statusLabel: 'مورد استفاده روزانه',
      statusTone: 'safe',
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
      description:
        'اجرای استاندارد آزمون‌های روان‌سنجی محیط کار برای کارکنان شیفتی، اپراتورهای جرثقیل سقفی و خطوط حساس گالوانیزه و رنگ.',
      ownerUnit: 'واحد سلامت روان صنعتی',
      primaryMetricLabel: 'آزمون اجراشده ماه',
      primaryMetricValue: '۶۴ نفر',
      secondaryMetricLabel: 'میانگین شاخص سلامت روان',
      secondaryMetricValue: '۸۱ از ۱۰۰',
      compliancePercent: 86,
      sparkline: [42, 48, 51, 56, 60, 64],
      statusLabel: 'پایش دوره‌ای',
      statusTone: 'neutral',
      pinned: false,
    },
  ],
};

export const MONTHLY_SAFETY_TREND: MonthlySafetyRow[] = [
  { month: 'تیر', accidents: 1, nearMisses: 12, permits: 138, exams: 44, psychTests: 42 },
  { month: 'مرداد', accidents: 2, nearMisses: 16, permits: 152, exams: 51, psychTests: 48 },
  { month: 'شهریور', accidents: 0, nearMisses: 14, permits: 146, exams: 49, psychTests: 51 },
  { month: 'مهر', accidents: 1, nearMisses: 21, permits: 164, exams: 55, psychTests: 56 },
  { month: 'آبان', accidents: 1, nearMisses: 18, permits: 159, exams: 53, psychTests: 60 },
  { month: 'آذر', accidents: 2, nearMisses: 19, permits: 171, exams: 58, psychTests: 64 },
];

export const PLANT_ZONES: { id: PlantZoneId; label: string }[] = [
  { id: 'all', label: 'همه خطوط تولید' },
  { id: 'galvanizing', label: 'خط گالوانیزه' },
  { id: 'coating', label: 'خط رنگ' },
  { id: 'pickling', label: 'خط اسیدشویی' },
  { id: 'coldrolling', label: 'نورد سرد' },
  { id: 'warehouse', label: 'انبار کویل و بارگیری' },
  { id: 'utilities', label: 'تاسیسات و پست برق' },
];

export const ZONE_SAFETY_DATA: ZoneSafetyRow[] = [
  {
    id: 'galvanizing',
    name: 'خط گالوانیزه',
    fireTotal: 42,
    fireReady: 41,
    fireDueSoon: 1,
    fireExpired: 0,
    activePtw: 4,
    accidentsYtd: 2,
    audiometryDone: 78,
    audiometryTotal: 84,
    psychScore: 80,
    clinicalChecks: 28,
  },
  {
    id: 'coating',
    name: 'خط رنگ',
    fireTotal: 38,
    fireReady: 36,
    fireDueSoon: 1,
    fireExpired: 1,
    activePtw: 3,
    accidentsYtd: 1,
    audiometryDone: 59,
    audiometryTotal: 64,
    psychScore: 83,
    clinicalChecks: 21,
  },
  {
    id: 'pickling',
    name: 'خط اسیدشویی',
    fireTotal: 28,
    fireReady: 26,
    fireDueSoon: 2,
    fireExpired: 0,
    activePtw: 2,
    accidentsYtd: 1,
    audiometryDone: 41,
    audiometryTotal: 46,
    psychScore: 76,
    clinicalChecks: 19,
  },
  {
    id: 'coldrolling',
    name: 'نورد سرد',
    fireTotal: 30,
    fireReady: 29,
    fireDueSoon: 1,
    fireExpired: 0,
    activePtw: 2,
    accidentsYtd: 2,
    audiometryDone: 52,
    audiometryTotal: 56,
    psychScore: 79,
    clinicalChecks: 17,
  },
  {
    id: 'warehouse',
    name: 'انبار کویل و بارگیری',
    fireTotal: 26,
    fireReady: 25,
    fireDueSoon: 1,
    fireExpired: 0,
    activePtw: 1,
    accidentsYtd: 1,
    audiometryDone: 34,
    audiometryTotal: 38,
    psychScore: 84,
    clinicalChecks: 13,
  },
  {
    id: 'utilities',
    name: 'تاسیسات و پست برق',
    fireTotal: 22,
    fireReady: 22,
    fireDueSoon: 0,
    fireExpired: 0,
    activePtw: 2,
    accidentsYtd: 0,
    audiometryDone: 28,
    audiometryTotal: 29,
    psychScore: 85,
    clinicalChecks: 14,
  },
];

export const PERMIT_TYPE_DISTRIBUTION: PermitTypeRow[] = [
  { type: 'کار گرم و جوشکاری', count: 5, color: '#DC2626' },
  { type: 'کار در ارتفاع', count: 3, color: '#D97706' },
  { type: 'تعمیرات برقی (LOTO)', count: 3, color: '#0E7490' },
  { type: 'ورود به فضای بسته', count: 1, color: '#475569' },
  { type: 'کار سرد و عمومی', count: 2, color: '#059669' },
];

export const FIRE_AGENT_BREAKDOWN: FireAgentRow[] = [
  { agent: 'پودر و گاز (ABC)', count: 96, ready: 92, needService: 4 },
  { agent: 'دی‌اکسید کربن (CO2)', count: 54, ready: 52, needService: 2 },
  { agent: 'فوم (مخصوص خط رنگ)', count: 24, ready: 23, needService: 1 },
  { agent: 'آب و گاز', count: 12, ready: 12, needService: 0 },
];

export const ACCIDENT_CATEGORY_BREAKDOWN = [
  { name: 'شبه‌حادثه', value: 19, color: '#0E7490' },
  { name: 'کمک‌های اولیه', value: 6, color: '#D97706' },
  { name: 'نیاز به درمان پزشکی', value: 2, color: '#EA580C' },
  { name: 'حادثه منجر به اتلاف وقت', value: 0, color: '#DC2626' },
];

export const PSYCH_DIMENSIONS = [
  { dimension: 'آمادگی ایمنی', score: 86 },
  { dimension: 'تمرکز و هوشیاری', score: 82 },
  { dimension: 'رضایت شغلی', score: 78 },
  { dimension: 'کنترل استرس شیفت', score: 74 },
  { dimension: 'ارتباطات تیمی', score: 84 },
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
