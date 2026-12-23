import { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Info,
  Maximize2,
  Minimize2,
  RotateCw,
} from 'lucide-react';
import { PortalAppItem } from '../types/portal';
import { copyToClipboard } from '../utils/format';
import { AppIcon } from './AppIcon';

interface IntegratedViewerProps {
  apps: PortalAppItem[];
  selectedAppId: string;
  onSelectApp: (appId: string) => void;
}

export function IntegratedViewer({
  apps,
  selectedAppId,
  onSelectApp,
}: IntegratedViewerProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showInfo, setShowInfo] = useState(true);

  const activeApp = apps.find((a) => a.id === selectedAppId) || apps[0];

  if (!activeApp) return null;

  const handleCopy = async () => {
    const ok = await copyToClipboard(activeApp.url);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            نمایش یکپارچه سامانه‌ها
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            جابه‌جایی بین ۷ نرم‌افزار داخلی بدون خروج از داشبورد مرکزی (روی شبکه داخلی کارخانه)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowInfo((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-800 hover:text-cyan-950 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Info className="h-4 w-4" aria-hidden="true" />
          {showInfo ? 'پنهان کردن راهنمای اتصال' : 'راهنمای اتصال شبکه داخلی'}
        </button>
      </div>

      {/* App Switcher Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {apps.map((app) => {
          const active = app.id === activeApp.id;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => onSelectApp(app.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <AppIcon appId={app.id} className="h-3.5 w-3.5 shrink-0" />
              {app.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Honest LAN & Browser Security Guidance */}
      {showInfo && (
        <div className="rounded-xl bg-white border border-slate-200 p-4 text-xs text-slate-600 leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            آدرس فعلی <span className="font-mono text-slate-900" dir="ltr">{activeApp.url}</span> متعلق به شبکه داخلی کارخانه است. هنگام اجرا روی ویندوز سرور و دسترسی از رایانه‌های داخل شبکه، سامانه مستقیماً در کادر زیر بارگذاری می‌شود. اگر مرورگر به دلیل سیاست‌های امنیتی (<span className="font-mono" dir="ltr">X-Frame-Options</span> یا HTTPS/HTTP) نمایش داخلی را مسدود کرد، از دکمه «باز کردن در تب جدید» استفاده کنید.
          </div>
          <a
            href={activeApp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-800 px-3.5 py-2 text-xs font-medium text-white hover:bg-cyan-900 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            باز کردن در تب جدید
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      {/* Embedded Frame Container */}
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden flex flex-col">
        {/* Browser-style minimalist toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold text-slate-900 truncate">
              {activeApp.title}
            </div>
            <div
              className="text-[11px] font-mono text-slate-500 truncate"
              dir="ltr"
              title={activeApp.url}
            >
              {activeApp.url}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              title="بارگذاری مجدد"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              تازه‌سازی
            </button>
            <button
              type="button"
              onClick={handleCopy}
              title="کپی آدرس"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              کپی
            </button>
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              title={expanded ? 'ارتفاع استاندارد' : 'افزایش ارتفاع'}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
            >
              {expanded ? (
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {expanded ? 'کوچک‌نمایی' : 'بزرگ‌نمایی'}
            </button>
            <a
              href={activeApp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-cyan-800 transition-colors whitespace-nowrap"
            >
              تب جدید
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <iframe
          key={`${activeApp.id}-${activeApp.url}-${reloadNonce}`}
          src={activeApp.url}
          title={activeApp.title}
          className={`w-full bg-white border-0 transition-none ${
            expanded ? 'h-[82vh]' : 'h-[62vh] min-h-[460px]'
          }`}
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-downloads"
        />
      </div>
    </div>
  );
}
