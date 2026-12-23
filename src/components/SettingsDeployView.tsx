import { useRef, useState, ChangeEvent } from 'react';
import {
  Check,
  Copy,
  Download,
  GitBranch,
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
import { mergePortalConfig } from '../utils/configMerge';
import { copyToClipboard, extractPathFromUrl } from '../utils/format';

const INSTALL_TASK_CMD =
  'powershell -ExecutionPolicy Bypass -File .\\scripts\\install-auto-update-task.ps1 -DeployPath "C:\\inetpub\\wwwroot\\danial-hse-portal" -IntervalMinutes 10';
const MANUAL_UPDATE_CMD =
  'powershell -ExecutionPolicy Bypass -File .\\scripts\\update-windows.ps1 -DeployPath "C:\\inetpub\\wwwroot\\danial-hse-portal" -Force';
const ROLLBACK_CMD =
  'powershell -ExecutionPolicy Bypass -File .\\scripts\\update-windows.ps1 -DeployPath "C:\\inetpub\\wwwroot\\danial-hse-portal" -Rollback';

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
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const buildCommit =
    typeof __PORTAL_BUILD_COMMIT__ !== 'undefined'
      ? __PORTAL_BUILD_COMMIT__
      : 'local';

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
        const merged = mergePortalConfig(parsed);
        setDraft(merged);
        onUpdateConfig(merged);
        setImportMessage('تنظیمات با موفقیت از فایل بازیابی و با نسخه جدید ادغام شد.');
      } catch {
        setImportMessage('خواندن فایل JSON با خطا مواجه شد.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCopyText = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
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

      {/* GitHub Automatic & One-Click Update Workflow */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4.5 w-4.5 text-cyan-800" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">
              به‌روزرسانی خودکار از GitHub روی ویندوز سرور
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500" dir="ltr">
            Build: {buildCommit}
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          چون سرور به اینترنت دسترسی دارد ولی از بیرون قابل دسترس نیست، اسکریپت‌های داخل پوشه <span className="font-mono text-slate-800" dir="ltr">scripts/</span> به‌صورت دوره‌ای یا با یک کلیک تغییرات جدید را از GitHub دریافت کرده، فقط در صورت تغییر وابستگی‌ها نصب می‌کنند، بیلد می‌گیرند، از نسخه قبلی بکاپ می‌گیرند و نسخه جدید را بدون نیاز به <span className="font-mono" dir="ltr">Ctrl+F5</span> منتشر می‌کنند.
        </p>

        <div className="space-y-3">
          <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs">
              <span className="text-slate-300">
                ۱. فعال‌سازی آپدیت خودکار هر ۱۰ دقیقه (یک‌بار با PowerShell Administrator)
              </span>
              <button
                type="button"
                onClick={() => handleCopyText('task', INSTALL_TASK_CMD)}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
              >
                {copiedKey === 'task' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto" dir="ltr">
              {INSTALL_TASK_CMD}
            </pre>
          </div>

          <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs">
              <span className="text-slate-300">
                ۲. اجرای دستی آپدیت (یا دوبار کلیک روی scripts\update-now.bat)
              </span>
              <button
                type="button"
                onClick={() => handleCopyText('manual', MANUAL_UPDATE_CMD)}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
              >
                {copiedKey === 'manual' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto" dir="ltr">
              {MANUAL_UPDATE_CMD}
            </pre>
          </div>

          <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-xs">
              <span className="text-slate-300">
                ۳. بازگشت فوری به نسخه قبلی در صورت نیاز (Rollback)
              </span>
              <button
                type="button"
                onClick={() => handleCopyText('rollback', ROLLBACK_CMD)}
                className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer shrink-0"
              >
                {copiedKey === 'rollback' ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی شد
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    کپی
                  </>
                )}
              </button>
            </div>
            <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto" dir="ltr">
              {ROLLBACK_CMD}
            </pre>
          </div>
        </div>
      </section>

      {/* Windows Server / IIS Deployment Guide */}
      <section className="rounded-xl bg-white border border-slate-200 p-5 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            راهنمای راه‌اندازی اولیه روی Windows Server (IIS)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            فایل <span className="font-mono" dir="ltr">public/web.config</span> به‌صورت خودکار در هر <span className="font-mono" dir="ltr">npm run build</span> داخل پوشه <span className="font-mono" dir="ltr">dist</span> قرار می‌گیرد.
          </p>
        </div>

        <ol className="space-y-2.5 text-sm text-slate-700 list-decimal list-inside leading-relaxed">
          <li>
            مخزن GitHub پروژه را یک‌بار روی سرور <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">git clone</span> کنید (مثلاً در مسیر <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">C:\apps\danial-hse-portal-src</span>).
          </li>
          <li>
            اسکریپت <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">scripts\update-windows.ps1</span> را اجرا کنید تا بیلد گرفته و فایل‌ها همراه با <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">web.config</span> و <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">version.json</span> در <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">C:\inetpub\wwwroot\danial-hse-portal</span> کپی شوند.
          </li>
          <li>
            برای نمایش بدون مشکل هر ۷ سامانه در بخش «نمایش یکپارچه»، بررسی کنید که هدر <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">X-Frame-Options</span> در برنامه‌های داخلی روی <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">SAMEORIGIN</span> تنظیم باشد.
          </li>
          <li>
            چون سرور به اینترنت دسترسی دارد فونت فارسی بارگذاری می‌شود؛ اگر رایانه کاربران دسترسی محدود به اینترنت دارد، فونت <span className="font-medium">Vazirmatn</span> را به صورت محلی در پوشه <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded" dir="ltr">public/fonts</span> قرار دهید.
          </li>
        </ol>

        <div className="rounded-lg bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 text-xs">
            <span className="font-mono text-slate-300" dir="ltr">
              public/web.config
            </span>
            <button
              type="button"
              onClick={() => handleCopyText('webconfig', WINDOWS_SERVER_WEB_CONFIG)}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              {copiedKey === 'webconfig' ? (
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
