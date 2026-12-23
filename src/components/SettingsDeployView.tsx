import { useRef, useState, ChangeEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  RotateCcw,
  Save,
  Server,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_PORTAL_CONFIG,
  WINDOWS_SERVER_WEB_CONFIG,
} from '../data/defaultPortalData';
import { PortalAppItem, PortalConfigState } from '../types/portal';
import { copyToClipboard, extractPathFromUrl } from '../utils/format';

interface SettingsDeployViewProps {
  config: PortalConfigState;
  onUpdateConfig: (next: PortalConfigState) => void;
  onResetConfig: () => void;
}

export function SettingsDeployView({
  config,
  onUpdateConfig,
  onResetConfig,
}: SettingsDeployViewProps) {
  const [draft, setDraft] = useState<PortalConfigState>(config);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedWebConfig, setCopiedWebConfig] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAppChange = (
    appId: string,
    field: keyof PortalAppItem,
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      apps: prev.apps.map((app) => {
        if (app.id !== appId) return app;
        const updated = { ...app, [field]: value };
        if (field === 'url') {
          updated.pathLabel = extractPathFromUrl(value);
        }
        return updated;
      }),
    }));
  };

  const handleSave = () => {
    onUpdateConfig(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleReset = () => {
    onResetConfig();
    setDraft(DEFAULT_PORTAL_CONFIG);
    setImportMessage('تنظیمات به مقادیر پیش‌فرض بازگردانده شد.');
    setSavedNotice(false);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'danial-steel-hse-portal-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PortalConfigState;
        if (!parsed.apps || !Array.isArray(parsed.apps) || !parsed.kpis) {
          setImportMessage('ساختار فایل JSON معتبر نیست.');
          return;
        }
        setDraft(parsed);
        onUpdateConfig(parsed);
        setImportMessage('تنظیمات با موفقیت از فایل بازیابی و ذخیره شد.');
      } catch {
        setImportMessage('خواندن فایل JSON با خطا مواجه شد.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyWebConfig = async () => {
    const ok = await copyToClipboard(WINDOWS_SERVER_WEB_CONFIG);
    if (ok) {
      setCopiedWebConfig(true);
      window.setTimeout(() => setCopiedWebConfig(false), 1800);
    }
  };

  const applyServerHostToAll = () => {
    const cleanHost = draft.serverHost.trim().replace(/\/+$/, '');
    if (!cleanHost) return;
    setDraft((prev) => ({
      ...prev,
      apps: prev.apps.map((app) => {
        const path = extractPathFromUrl(app.url);
        return {
          ...app,
          url: `${cleanHost}${path.startsWith('/') ? path : `/${path}`}`,
          pathLabel: path,
        };
      }),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            تنظیمات و استقرار روی ویندوز سرور
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            ویرایش آدرس ۷ سامانه داخلی، پشتیبان‌گیری تنظیمات و راهنمای میزبانی روی IIS
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            خروجی JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            ورودی JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportJson}
            className="hidden"
          />
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-800 px-4 py-2 text-xs font-medium text-white hover:bg-cyan-900 transition-colors whitespace-nowrap cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ذخیره شد
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                ذخیره تغییرات
              </>
            )}
          </button>
        </div>
      </div>

      {importMessage && (
        <div className="rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-2.5 text-xs text-cyan-900">
          {importMessage}
        </div>
      )}

      {/* Server Base Host */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Server className="h-4.5 w-4.5 text-cyan-800" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">
            آدرس پایه سرور داخلی
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <label className="block flex-1 max-w-md">
            <span className="text-xs font-medium text-slate-600">
              دامنه یا IP سرور اصلی (مثلاً http://10.1.1.17)
            </span>
            <input
              type="text"
              dir="ltr"
              value={draft.serverHost}
              onChange={(e) =>
                setDraft({ ...draft, serverHost: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
            />
          </label>
          <button
            type="button"
            onClick={applyServerHostToAll}
            className="rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            اعمال روی آدرس همه ۷ سامانه
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            بازنشانی پیش‌فرض
          </button>
        </div>
      </section>

      {/* Editable Table of All 7 Applications */}
      <section className="rounded-xl bg-white border border-slate-200 p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            مدیریت لینک و عنوان ۷ نرم‌افزار
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            در صورت تغییر مسیر یا نام هر نرم‌افزار روی ویندوز سرور، آن را در جدول زیر ویرایش و ذخیره کنید.
          </p>
        </div>

        <div className="space-y-3">
          {draft.apps.map((app) => (
            <div
              key={app.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-3 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0 items-end"
            >
              <label className="lg:col-span-4 block">
                <span className="text-[11px] text-slate-500">عنوان سامانه</span>
                <input
                  type="text"
                  value={app.title}
                  onChange={(e) =>
                    handleAppChange(app.id, 'title', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
                />
              </label>

              <label className="lg:col-span-4 block">
                <span className="text-[11px] text-slate-500">
                  آدرس کامل در شبکه داخلی
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={app.url}
                  onChange={(e) =>
                    handleAppChange(app.id, 'url', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-mono focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
                />
              </label>

              <label className="lg:col-span-2 block">
                <span className="text-[11px] text-slate-500">مقدار شاخص اصلی</span>
                <input
                  type="text"
                  value={app.primaryMetricValue}
                  onChange={(e) =>
                    handleAppChange(
                      app.id,
                      'primaryMetricValue',
                      e.target.value
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
                />
              </label>

              <label className="lg:col-span-2 block">
                <span className="text-[11px] text-slate-500">وضعیت</span>
                <input
                  type="text"
                  value={app.statusLabel}
                  onChange={(e) =>
                    handleAppChange(app.id, 'statusLabel', e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      {/* Windows Server / IIS Deployment Guide */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            راهنمای راه‌اندازی روی Windows Server (IIS)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            این پورتال به صورت فایل‌های ایستا (Static Build) ساخته می‌شود و در کنار ۷ نرم‌افزار فعلی روی همان سرور <span className="font-mono" dir="ltr">10.1.1.17</span> بدون نیاز به دسترسی بیرونی اجرا می‌شود.
          </p>
        </div>

        <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
          <li>
            روی سیستم توسعه یا سرور، دستور <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">npm run build</span> را اجرا کنید تا خروجی نهایی در پوشه <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">dist</span> ساخته شود.
          </li>
          <li>
            محتویات پوشه <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">dist</span> را در مسیر وب‌سایت اصلی IIS (مثلاً <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">C:\inetpub\wwwroot\hse-portal</span>) کپی کنید تا از طریق آدرس <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">http://10.1.1.17/</span> یا پورت دلخواه در دسترس شبکه داخلی باشد.
          </li>
          <li>
            برای نمایش بدون مشکل هر ۷ سامانه در بخش «نمایش یکپارچه»، بررسی کنید که هدر <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">X-Frame-Options</span> در برنامه‌های داخلی روی <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">SAMEORIGIN</span> تنظیم باشد.
          </li>
          <li>
            فایل <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">web.config</span> زیر را داخل همان پوشه قرار دهید (ماژول URL Rewrite در IIS نصب باشد).
          </li>
          <li>
            چون سرور به اینترنت دسترسی دارد فونت فارسی بارگذاری می‌شود؛ اگر رایانه کاربران دسترسی محدود به اینترنت دارد، فونت <span className="font-medium">Vazirmatn</span> را به صورت محلی در پوشه <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">public/fonts</span> قرار دهید.
          </li>
        </ol>

        <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 text-xs">
            <span className="font-mono text-slate-300" dir="ltr">
              web.config
            </span>
            <button
              type="button"
              onClick={handleCopyWebConfig}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              {copiedWebConfig ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  کپی شد
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  کپی کد
                </>
              )}
            </button>
          </div>
          <pre
            className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200"
            dir="ltr"
          >
            {WINDOWS_SERVER_WEB_CONFIG}
          </pre>
        </div>
      </section>
    </div>
  );
}
