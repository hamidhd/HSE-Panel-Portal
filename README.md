# پورتال یکپارچه واحد ایمنی، بهداشت و محیط زیست (HSE) — شرکت دانیال استیل

**نسخه فعلی:** `v1.5.2` · [تاریخچه تغییرات (CHANGELOG)](./CHANGELOG.md)

داشبورد مرکزی و پورتال دسترسی یکپارچه برای **۷ سامانه داخلی واحد ایمنی، بهداشت و محیط زیست (HSE)** شرکت دانیال استیل (تولید ورق گالوانیزه و رنگی)، طراحی‌شده برای استقرار روی **Windows Server** در شبکه داخلی (Intranet) بدون نیاز به دسترسی از بیرون شبکه.

---

## ۱. سامانه‌های متصل به پورتال

| ردیف | نام سامانه | کد / شناسه | آدرس پیش‌فرض شبکه داخلی | پورت بک‌اند | آدرس API آمار واقعی |
| :---: | :--- | :---: | :--- | :---: | :--- |
| ۱ | سامانه مجوز کار (PTW) | `PTW` | `http://10.1.1.17/ptw/` | `3005` | `http://10.1.1.17/ptw/api/stats` |
| ۲ | مِدسِنج — سامانه محاسبه‌گرها و مفسرهای بالینی | `MEDSANJ` | `http://10.1.1.17/medsanj/` | `3009` | خارج از آمار (ابزار آموزشی) |
| ۳ | روان‌سنج صنعتی — آزمون‌های روان‌شناختی محیط کار | `SYCHO` | `http://10.1.1.17/sycho/` | `3001` | `http://10.1.1.17/sycho/api/stats` |
| ۴ | Danial Steel HSE Management System | `HSE-SYS` | `http://10.1.1.17/safe/auth` | `3007` | `http://10.1.1.17/safe/api/stats` |
| ۵ | سامانه فرم معاینات شغلی و شنوایی‌سنجی دانیال استیل | `E-FORM` | `http://10.1.1.17/eform/` | `3003` | `http://10.1.1.17/eform/api/stats` |
| ۶ | سامانه مدیریت و گزارش‌دهی حوادث دانیال استیل | `F-HS-07-00` | `http://10.1.1.17/accident/` | `3004` | `http://10.1.1.17/accident/api/stats` |
| ۷ | سامانه مدیریت کپسول‌های اطفاء حریق | `FIRE` | `http://10.1.1.17/fire/` | `3002` | `http://10.1.1.17/fire/api/stats` |

---

## ۲. امکانات اصلی پورتال

- **داشبورد مرکزی:** بنر رسمی کارخانه شرکت گروه صنعتی دانیال استیل، نوار شاخص‌های کلیدی (صرفاً مبتنی بر داده‌های واقعی)، درگاه متقارن ۷ سامانه و نمودارهای تعاملی با وضعیت انتظار داده واقعی.
- **سامانه‌ها و دسترسی سریع:** جستجو، فیلتر دسته‌بندی، سنجاق کردن سامانه‌های پرکاربرد، کپی آدرس شبکه، ورود مستقیم در تب جدید و نمایش داخل پورتال.
- **تحلیل و نمودارها:** فیلتر پویا بر اساس خطوط تولید دریافت‌شده از داده واقعی و نمودارهای تفکیکی حوادث، اطفاء حریق، شنوایی‌سنجی و روان‌سنج صنعتی (بدون هیچ داده فیک؛ مِدسِنج به‌دلیل ماهیت آموزشی در آمار لحاظ نمی‌شود).
- **نمایش یکپارچه سامانه (Workspace Viewer):** جابه‌جایی بین هر ۷ نرم‌افزار داخل کادر مرکزی (`iframe`) همراه با دکمه تازه‌سازی، کپی آدرس، بزرگ‌نمایی و باز کردن در تب جدید.
- **تنظیمات و اتصال داده:** همگام‌سازی خودکار سراسری بین همه بخش‌های پورتال (داشبورد مرکزی، فهرست سامانه‌ها، تحلیل و نمودارها و نمایشگر داخلی)، اتصال به API تجمیعی مرکزی یا API اختصاصی ۶ سامانه آماری، بارگذاری فایل خروجی واقعی `JSON`، دانلود قالب خالی `JSON`، مدیریت آدرس سرور (با به‌روزرسانی خودکار آدرس APIها)، پشتیبان‌گیری تنظیمات، راهنمای استقرار IIS و نمایش نسخه جاری (`v1.5.2`).

---

## ۳. ساختار فایل‌های پروژه

```text
.
├── index.html                        # فایل ورودی HTML (راست‌به‌چپ فارسی + favicon لوگو + فونت‌ها)
├── metadata.json                     # مشخصات برنامه
├── package.json                      # نسخه پروژه (v1.5.2)، وابستگی‌ها و اسکریپت‌ها
├── CHANGELOG.md                      # تاریخچه نسخه‌ها و تغییرات (SemVer)
├── vite.config.ts                    # تنظیمات Vite، تولید version.json و کپی تصاویر به dist
├── tsconfig.json                     # تنظیمات TypeScript
├── public/
│   ├── web.config                    # تنظیمات IIS (SPA + MIME + جلوگیری از کش index.html و version.json)
│   └── assets/aistudio/              # لوگوی رسمی دانیال استیل و تصویر واقعی نمای کارخانه
├── scripts/
│   ├── update-windows.ps1            # اسکریپت PowerShell آپدیت امن از GitHub، بکاپ و Rollback
│   ├── install-auto-update-task.ps1  # ثبت Windows Scheduled Task برای آپدیت خودکار
│   └── update-now.bat                # اجرای دستی و یک‌کلیک آپدیت روی سرور
└── src/
    ├── main.tsx                      # نقطه ورود React
    ├── vite-env.d.ts                 # تعریف متغیرهای نسخه build-time
    ├── App.tsx                       # اسکلت اصلی، اعلان نسخه جدید، همگام‌سازی API و ذخیره محلی v2
    ├── index.css                     # تنظیمات Tailwind CSS v4 و تایپوگرافی
    ├── assets/images/                # تصویر راهروی اطفاء حریق
    ├── types/portal.ts               # تعریف نوع‌های TypeScript (داده واقعی nullable)
    ├── utils/
    │   ├── format.ts                 # توابع فرمت اعداد فارسی و کپی در کلیپ‌بورد
    │   ├── jalaliDate.ts             # تبدیل دقیق تقویم شمسی/میلادی و محاسبه روز بدون حادثه (تهران)
    │   ├── liveStats.ts              # دریافت زنده، اعتبارسنجی و پاک‌سازی آمار API / JSON
    │   └── configMerge.ts            # ادغام هوشمند تنظیمات localStorage پس از آپدیت
    ├── data/defaultPortalData.ts     # اطلاعات واقعی ۷ سامانه، قالب خالی JSON و web.config
    └── components/
        ├── Sidebar.tsx               # منوی کناری راست با لوگوی رسمی دانیال استیل و میانبر ۷ سامانه
        ├── OverviewView.tsx          # داشبورد مرکزی با نمای واقعی کارخانه و نمودارها
        ├── AppsCatalogView.tsx       # فهرست قابل جستجو و فیلتر سامانه‌ها
        ├── AnalyticsView.tsx         # تحلیل جامع خطوط تولید (صرفاً از داده واقعی)
        ├── IntegratedViewer.tsx      # نمایشگر یکپارچه iframe برای ۷ سامانه
        ├── SettingsDeployView.tsx    # اتصال API واقعی، آپدیت GitHub و راهنمای IIS
        ├── QuickEditModal.tsx        # ثبت دستی آمار واقعی شاخص‌های کلیدی
        ├── DataEmptyState.tsx        # وضعیت انتظار داده واقعی برای نمودارها و جداول
        ├── AppIcon.tsx               # آیکون‌های اختصاصی ۷ سامانه
        └── Sparkline.tsx             # نمودار روندنمای کوچک SVG (فقط با داده واقعی)
```

---

## ۴. پیش‌نیازها

برای ساخت نسخه نهایی (Build) روی سیستم توسعه یا سرور:

- **Node.js نسخه ۲۰ یا بالاتر (LTS)** — فقط برای اجرای `npm install` و `npm run build` نیاز است. پس از تولید پوشه `dist`، روی IIS دیگر نیازی به اجرای دائمی Node.js نیست.
- **Windows Server 2016 / 2019 / 2022** با سرویس **IIS (Internet Information Services)** فعال.
- ماژول **IIS URL Rewrite** (برای پشتیبانی کامل از فایل `web.config` و مسیرهای SPA).

---

## ۵. اجرا در محیط توسعه (Development)

```bash
# ۱. نصب وابستگی‌ها
npm install

# ۲. اجرای سرور توسعه (روی پورت 3000)
npm run dev

# ۳. بررسی سلامت کدها (TypeScript)
npm run lint
```

سپس در مرورگر آدرس `http://localhost:3000` را باز کنید.

---

## ۶. ساخت نسخه نهایی (Production Build)

```bash
npm run build
```

پس از اجرای این دستور، خروجی نهایی در پوشه **`dist/`** ایجاد می‌شود. این پوشه شامل فایل `index.html`، فایل‌های JS/CSS بهینه‌شده و پوشه `src/assets/images/` (تصاویر بنر و سالن اطفاء حریق) است.

> **نکته:** می‌توانید قبل از انتقال به سرور، خروجی نهایی را با دستور `npm run preview` روی سیستم خود تست کنید.

---

## ۷. راهنمای گام‌به‌گام استقرار روی Windows Server (IIS) — روش پیشنهادی

این پورتال به‌صورت فایل‌های ایستا (Static Site) سرو می‌شود و **سریع‌ترین، امن‌ترین و کم‌مصرف‌ترین** روش روی Windows Server، میزبانی آن در **IIS** در کنار ۷ سامانه فعلی است.

### گام ۱: نصب و بررسی IIS و URL Rewrite
1. در **Server Manager** به مسیر `Manage > Add Roles and Features` بروید و نقش **Web Server (IIS)** را به همراه **Static Content** و **Default Document** فعال کنید.
2. اگر ماژول **URL Rewrite** روی IIS نصب نیست، آن را از وب‌سایت رسمی مایکروسافت دانلود و نصب کنید (سرور شما به اینترنت دسترسی دارد).

### گام ۲: کپی کردن فایل‌های Build روی سرور
1. یک پوشه اختصاصی برای پورتال ایجاد کنید؛ مثلاً:
   ```text
   C:\inetpub\wwwroot\danial-hse-portal
   ```
2. **تمامی محتویات داخل پوشه `dist/`** (نه خود پوشه `dist`) را در مسیر بالا کپی کنید:
   ```text
   C:\inetpub\wwwroot\danial-hse-portal\
   ├── index.html
   ├── assets\
   └── src\assets\images\...
   ```

### گام ۳: بررسی فایل `web.config`
فایل **`public/web.config`** به‌صورت خودکار در هر `npm run build` داخل پوشه `dist/` کپی می‌شود و شامل تنظیمات SPA، MIME Typeها و جلوگیری از کش قدیمی برای `index.html` و `version.json` است تا پس از هر آپدیت کاربران فوراً نسخه جدید را دریافت کنند. محتوای فعلی این فایل:

```xml
<?xml version="1.0" encoding="UTF-8"?>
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
</configuration>
```

### گام ۴: تنظیم دسترسی پوشه (Permissions)
1. روی پوشه `danial-hse-portal` راست‌کلیک کرده و `Properties > Security > Edit` را بزنید.
2. مطمئن شوید گروه **`IIS_IUSRS`** و کاربر **`IUSR`** حداقل دسترسی **`Read & execute`** و **`List folder contents`** و **`Read`** را دارند.

### گام ۵: ساخت سایت در IIS Manager
1. برنامه **IIS Manager** را باز کنید.
2. روی `Sites` راست‌کلیک کرده و **Add Website...** را انتخاب کنید:
   - **Site name:** `DanialSteelHSEPortal`
   - **Physical path:** `C:\inetpub\wwwroot\danial-hse-portal`
   - **Binding:**
     - **Type:** `http`
     - **IP address:** `10.1.1.17` (یا `All Unassigned`)
     - **Port:**
       - اگر سایت اصلی `http://10.1.1.17/` روی پورت `80` خالی است یا می‌خواهید این پورتال صفحه اصلی سرور باشد، پورت **`80`** را انتخاب کنید (و توجه کنید مسیرهای `/ptw/`، `/fire/` و ... به‌صورت Application یا Virtual Directory/Reverse Proxy در همان سایت باقی بمانند).
       - اگر پورت `80` در اختیار IIS دیگری است یا نمی‌خواهید به تنظیمات سایت اصلی دست بزنید، از یک پورت مجزا مثل **`8080`** استفاده کنید تا پورتال روی **`http://10.1.1.17:8080/`** بالا بیاید.
3. گزینه **Start Website immediately** را تیک بزنید و `OK` کنید.

> **نکته مهم درباره نمایش تصاویر (Root vs Subfolder):**  
> در تنظیمات فعلی پروژه (`vite.config.ts`)، آدرس تصاویر با `/src/assets/images/...` ذخیره شده است. بنابراین **استقرار پورتال روی ریشه یک سایت یا پورت مجزا** (مثل `http://10.1.1.17/` یا `http://10.1.1.17:8080/`) بدون هیچ تغییری کار می‌کند.  
> اگر قصد دارید پورتال را داخل یک زیرپوشه (مثل `http://10.1.1.17/portal/`) قرار دهید، بهتر است به جای آن از یک پورت مجزا یا ساب‌دامنه داخلی (مثل `http://hse.danial.local/`) استفاده کنید.

### گام ۶: باز کردن پورت در Windows Defender Firewall
در صورت استفاده از پورتی غیر از `80` (مثلاً `8080`)، باید آن پورت را **فقط برای شبکه داخلی (Private/Domain)** باز کنید:

1. در PowerShell با دسترسی Administrator دستور زیر را اجرا کنید:
   ```powershell
   New-NetFirewallRule -DisplayName "Danial Steel HSE Portal (8080)" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow -Profile Domain,Private
   ```
2. این قانون ترافیک بیرونی (Public) را باز نمی‌کند و دسترسی همچنان محدود به شبکه داخلی کارخانه می‌ماند.

---

## ۸. تنظیمات مهم برای «نمایش یکپارچه» (`iframe`)

وقتی کاربران از داخل پورتال روی آیکون «نمایش داخلی» می‌زنند، برنامه مربوطه در کادر `iframe` بارگذاری می‌شود. اگر هر یک از ۷ برنامه داخلی داخل `iframe` نمایش داده نشد و صفحه سفید یا خطای امنیتی نشان داد:

1. **یکسان بودن پروتکل (HTTP/HTTPS):**  
   همه آدرس‌های فعلی `http://10.1.1.17/...` هستند. پورتال را هم روی **`http://`** اجرا کنید (اگر پورتال روی `https://` و برنامه‌ها روی `http://` باشند، مرورگر به‌خاطر سیاست Mixed Content از بارگذاری جلوگیری می‌کند).
2. **بررسی هدر `X-Frame-Options` و `CSP`:**  
   در سرور یا وب‌اپلیکیشن هر یک از ۷ برنامه داخلی، هدر `X-Frame-Options` نباید روی `DENY` باشد. مقدار مناسب برای شبکه داخلی:
   ```text
   X-Frame-Options: SAMEORIGIN
   ```
   > اگر پورتال روی پورت دیگری (مثلاً `:8080`) باشد، مرورگر آن را مبدأ متفاوت (Different Origin) محسوب می‌کند؛ در آن حالت باید یا پورتال را روی همان پورت `80` با ۷ برنامه قرار دهید، یا در هدر `Content-Security-Policy` برنامه‌ها `frame-ancestors 'self' http://10.1.1.17:8080;` را مجاز کنید. در غیر این صورت، دکمه **«ورود مستقیم / تب جدید»** همیشه بدون هیچ محدودیتی کار می‌کند.

---

## ۹. روش جایگزین: استقرار با Node.js (بدون IIS)

اگر ترجیح می‌دهید پورتال را به‌صورت یک سرویس سبک Node.js روی ویندوز سرور اجرا کنید:

```powershell
# ۱. نصب ابزار serve به‌صورت سراسری (یک‌بار)
npm install -g serve

# ۲. اجرای پوشه dist روی پورت 8080
serve -s dist -l 8080
```

برای اینکه پس از ری‌استارت سرور، سرویس به‌صورت خودکار بالا بیاید می‌توانید از **PM2** (`pm2-windows-startup`) یا **NSSM** (Non-Sucking Service Manager) استفاده کنید.

---

## ۱۰. فونت فارسی در رایانه‌های بدون اینترنت

فایل `index.html` فونت‌های `Vazirmatn` و `JetBrains Mono` را از Google Fonts دریافت می‌کند. از آنجا که سرور به اینترنت دسترسی دارد و اغلب سیستم‌های دارای اینترنت مشکلی ندارند، فونت فوراً لود می‌شود.  
اگر تعدادی از رایانه‌های خطوط تولید یا سالن‌ها **دسترسی به اینترنت ندارند**:
1. فایل‌های `woff2` فونت **Vazirmatn** را در پوشه `public/fonts/` قرار دهید.
2. `@font-face` مربوطه را در `src/index.css` اضافه کنید و دوباره `npm run build` بگیرید.
3. حتی بدون این کار، فونت جایگزین سیستمی (`Tahoma`, `Segoe UI`) فعال است و پورتال کاملاً خوانا نمایش داده می‌شود.

---

## ۱۱. اتصال به داده‌های واقعی سامانه‌ها (بدون داده فیک)

در این پورتال **هیچ داده نمونه، ساختگی یا فرضی** وجود ندارد. تا زمانی که منبع داده واقعی متصل یا بارگذاری نشود، شاخص‌ها به‌صورت `—` و نمودارها در حالت انتظار داده واقعی نمایش داده می‌شوند.

### روش‌های ورود و همگام‌سازی خودکار داده‌های واقعی
1. **آدرس API تجمیعی مرکزی:** در بخش «تنظیمات و اتصال داده» آدرس یک خروجی JSON یکپارچه (مثلاً `http://10.1.1.17/api/hse-summary.json`) را وارد کرده و روی **«ذخیره و دریافت آمار»** کلیک کنید.
2. **آدرس API اختصاصی هر سامانه:** برای ۶ سامانه آماری که خروجی JSON جداگانه دارند، آدرس API را در ستون «آدرس API آمار JSON» همان سامانه ثبت کنید (سامانه مِدسِنج صرفاً آموزشی است و در آمار پورتال لحاظ نمی‌شود). با تغییر **آدرس پایه سرور** یا **لینک هر سامانه**، آدرس API آمار آن نیز به‌صورت خودکار به‌روز می‌شود.
3. **همگام‌سازی خودکار سراسری بین همه بخش‌ها:** پس از ذخیره اتصال، پورتال به‌صورت خودکار در زمان باز شدن، تعویض بین تب‌های داشبورد/سامانه‌ها/تحلیل، بازگشت به تب مرورگر و در بازه زمانی قابل تنظیم (پیش‌فرض هر ۱ دقیقه) آمار واقعی را بین همه بخش‌ها همگام می‌کند. همچنین اگر برنامه‌های داخل نمایشگر داخلی (`iframe`) پس از ثبت رکورد پیام `{ type: 'HSE_DATA_UPDATED' }` را با `postMessage` ارسال کنند، پورتال بلافاصله آمار همه بخش‌ها را تازه می‌کند.
4. **بارگذاری فایل خروجی JSON واقعی:** دکمه **«قالب خالی JSON»** را بزنید، داده‌های واقعی استخراج‌شده از سامانه‌ها را در آن قرار دهید و با دکمه **«بارگذاری فایل JSON آمار»** در داشبورد اعمال کنید.
5. **ثبت دستی آمار شاخص‌های مرکزی:** از دکمه **«ثبت آمار واقعی»** در نوار بالای صفحه می‌توانید فقط مقادیر واقعی رسمی را ثبت یا خالی بگذارید.

> **محاسبه دقیق روزهای بدون حادثه (تاریخ شمسی):** پورتال از کلید اختیاری `kpis.lastAccidentDate` (با فرمت شمسی مثل `1405/01/15` یا میلادی `2026-04-04`) پشتیبانی می‌کند و با الگوریتم دقیق تقویم خورشیدی و مبنای منطقه زمانی `Asia/Tehran` اختلاف روزها را بدون خطای سال کبیسه یا ساعت تابستانی محاسبه می‌کند. در بک‌اند سامانه‌های `accident` و `safe` از دادن مستقیم تاریخ شمسی به `new Date(...)` خودداری کنید.  
> **نکته CORS:** اگر آدرس API روی پورت متفاوتی از پورتال اجرا می‌شود، هدر `Access-Control-Allow-Origin` را روی API داخلی سرور فعال کنید تا مرورگر اجازه خواندن JSON را بدهد.  
> **پاک‌سازی خودکار کش قدیمی:** کلید ذخیره‌سازی محلی به `danial_steel_hse_portal_v2` ارتقا یافته است تا پس از به‌روزرسانی، هیچ عدد نمونه قدیمی در مرورگر کاربران باقی نماند.

---

## ۱۲. عیب‌یابی سریع (Troubleshooting)

| مشکل | علت احتمالی | راه‌حل |
| :--- | :--- | :--- |
| خطای `HTTP 500.19` در IIS | نصب نبودن ماژول URL Rewrite | ماژول **IIS URL Rewrite** را نصب کنید و سرویس IIS (`iisreset`) را ری‌استارت کنید. |
| تصاویر بنر یا لوگو نمایش داده نمی‌شوند | کپی نشدن کامل محتویات `dist/` یا قرار دادن سایت داخل Subfolder | بررسی کنید پوشه‌های `dist\assets\aistudio\` و `dist\src\assets\images\` کامل کپی شده باشند و پورتال روی ریشه یک سایت یا پورت مستقل باشد. |
| `iframe` صفحه سفید یا خطای refused to connect می‌دهد | هدر `X-Frame-Options: DENY` یا تفاوت پورت/پروتکل | از دکمه «ورود مستقیم / تب جدید» استفاده کنید یا هدر `SAMEORIGIN` / `frame-ancestors` را در برنامه مقصد تنظیم کنید. |
| از سایر کامپیوترهای شبکه باز نمی‌شود | بسته بودن پورت در فایروال ویندوز یا Binding اشتباه | Binding سایت در IIS را روی `10.1.1.17` یا `All Unassigned` بررسی کنید و قانون فایروال گام ۶ را بسازید. |
| تغییرات جدید پس از Build دیده نمی‌شوند | کش مرورگر | با فایل `public/web.config` کش `index.html` و `version.json` غیرفعال است؛ در صورت نیاز با `Ctrl + F5` تازه‌سازی کنید. |

---

## ۱۳. به‌روزرسانی خودکار و یک‌کلیک از GitHub روی Windows Server

از آنجا که ویندوز سرور **به اینترنت دسترسی خروجی دارد** ولی از بیرون شبکه قابل دسترسی نیست، به‌روزرسانی پورتال با روش **Pull از GitHub** طراحی شده است (بدون نیاز به باز کردن هیچ پورت ورودی یا Webhook).

فایل‌های آماده‌شده در پروژه:
- `public/web.config` — در هر `npm run build` به‌طور خودکار در پوشه `dist/` کپی می‌شود و کش `index.html` و `version.json` را غیرفعال می‌کند تا **همه کاربران بلافاصله نسخه جدید را دریافت کنند**.
- `vite.config.ts` — روی هر Build فایل `dist/version.json` را با شناسه Commit و زمان ساخت تولید می‌کند.
- `scripts/update-windows.ps1` — اسکریپت اصلی آپدیت (بررسی Commit جدید از GitHub، نصب وابستگی‌ها فقط در صورت تغییر `package.json`، بیلد امن، بکاپ‌گیری خودکار تا ۵ نسخه قبلی، و جایگزینی با `robocopy /MIR`).
- `scripts/install-auto-update-task.ps1` — ثبت **Windows Scheduled Task** برای بررسی خودکار GitHub هر ۱۰ دقیقه (قابل تنظیم).
- `scripts/update-now.bat` — اجرای دستی و یک‌کلیک آپدیت از دسکتاپ سرور.

### راه‌اندازی اولیه روی ویندوز سرور (یک‌بار)

```powershell
# ۱. کلون کردن مخزن GitHub روی سرور (در پوشه‌ای مجزا از IIS)
mkdir C:\apps
cd C:\apps
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git danial-hse-portal-src
cd C:\apps\danial-hse-portal-src

# ۲. اجرای اولین بیلد و استقرار به IIS (همراه با web.config و version.json)
powershell -ExecutionPolicy Bypass -File .\scripts\update-windows.ps1 -DeployPath "C:\inetpub\wwwroot\danial-hse-portal" -Force
```

> اگر مخزن GitHub شما **خصوصی (Private)** است، یک‌بار با **Git Credential Manager** یا **Personal Access Token (Read-only)** روی سرور احراز هویت کنید یا از کلید Deploy Key فقط‌خواندنی استفاده نمایید.

### روش الف: آپدیت خودکار پس از هر Push به GitHub (پیشنهادی)

یک‌بار در PowerShell با دسترسی **Administrator** دستور زیر را اجرا کنید:

```powershell
cd C:\apps\danial-hse-portal-src
powershell -ExecutionPolicy Bypass -File .\scripts\install-auto-update-task.ps1 -DeployPath "C:\inetpub\wwwroot\danial-hse-portal" -IntervalMinutes 10
```

از این لحظه هر بار تغییری را اینجا انجام دهید و به **GitHub Push** کنید:
1. سرور حداکثر ظرف ۱۰ دقیقه تغییر جدید را تشخیص می‌دهد.
2. فقط در صورت تغییر پکیج‌ها `npm ci` را اجرا می‌کند و سپس `npm run build` می‌گیرد.
3. **اگر بیلد به هر دلیلی خطا بدهد، سایت فعلی IIS دست‌نخورده باقی می‌ماند.**
4. در صورت موفقیت بیلد، از نسخه قبلی در `C:\inetpub\backups\danial-hse-portal\` بکاپ گرفته و نسخه جدید منتشر می‌شود.
5. گزارش کامل هر اجرا در `logs\update.log` ثبت می‌شود.

### روش ب: آپدیت دستی با یک کلیک

روی فایل `C:\apps\danial-hse-portal-src\scripts\update-now.bat` راست‌کلیک کرده و **Send to > Desktop (create shortcut)** بزنید. هر وقت به GitHub پوش کردید، کافی است روی این میانبر دوبار کلیک کنید.

### بازگشت فوری به نسخه قبلی (Rollback)

اگر پس از یک آپدیت خواستید بلافاصله به نسخه قبلی برگردید:

```powershell
cd C:\apps\danial-hse-portal-src
powershell -ExecutionPolicy Bypass -File .\scripts\update-windows.ps1 -DeployPath "C:\inetpub\wwwroot\danial-hse-portal" -Rollback
```

### فعال‌شدن فوری ویژگی‌های جدید بدون از دست رفتن تنظیمات کاربران

- **جلوگیری از کش قدیمی:** فایل `public/web.config` هدر `no-cache, no-store, must-revalidate` را برای `index.html` و `version.json` اعمال می‌کند.
- **اعلان نسخه جدید در تب‌های باز:** اگر کاربری از قبل پورتال را باز نگه داشته باشد، به‌محض انتشار نسخه جدید یک نوار بالای صفحه با دکمه **«بارگذاری نسخه جدید»** ظاهر می‌شود.
- **ادغام هوشمند تنظیمات (`localStorage`):** هنگام اضافه شدن نرم‌افزار جدید یا قابلیت‌های جدید در آپدیت‌های بعدی، لینک‌ها و شاخص‌های سفارشی کاربر حفظ شده و در عین حال همه ویژگی‌ها و سامانه‌های جدید به‌صورت خودکار نمایش داده می‌شوند.

---

## ۱۴. نسخه‌گذاری (Versioning)

نسخه پورتال در فایل `package.json` به‌صورت **Semantic Versioning (`MAJOR.MINOR.PATCH`)** نگهداری می‌شود و در هر Build به‌طور خودکار در فایل `dist/version.json`، فوتر پورتال، بخش «تنظیمات و اتصال داده» و نوار اعلان نسخه جدید نمایش داده می‌شود.

- `MAJOR`: تغییرات بنیادین معماری یا ناسازگار با نسخه‌های قبلی
- `MINOR`: افزودن قابلیت، سامانه یا بخش جدید
- `PATCH`: رفع خطا، اصلاح رابط کاربری یا به‌روزرسانی مستندات

تاریخچه کامل تغییرات در فایل [`CHANGELOG.md`](./CHANGELOG.md) ثبت می‌شود.
