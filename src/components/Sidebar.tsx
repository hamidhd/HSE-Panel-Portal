import {
  BarChart3,
  ExternalLink,
  Grid2x2,
  LayoutDashboard,
  MonitorPlay,
  Settings2,
  X,
} from 'lucide-react';
import { COMPANY_LOGO_IMAGE } from '../data/defaultPortalData';
import { PortalAppItem, PortalView } from '../types/portal';
import { AppIcon } from './AppIcon';

interface SidebarProps {
  activeView: PortalView;
  onSelectView: (view: PortalView) => void;
  apps: PortalAppItem[];
  onOpenAppInViewer: (appId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  serverHost: string;
}

const NAV_ITEMS: {
  id: PortalView;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'داشبورد مرکزی', icon: LayoutDashboard },
  { id: 'apps', label: 'سامانه‌ها و دسترسی سریع', icon: Grid2x2 },
  { id: 'analytics', label: 'تحلیل و نمودارها', icon: BarChart3 },
  { id: 'viewer', label: 'نمایش یکپارچه سامانه', icon: MonitorPlay },
  { id: 'settings', label: 'تنظیمات و استقرار سرور', icon: Settings2 },
];

export function Sidebar({
  activeView,
  onSelectView,
  apps,
  onOpenAppInViewer,
  mobileOpen,
  onCloseMobile,
  serverHost,
}: SidebarProps) {
  const handleNav = (view: PortalView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0F172A] text-slate-100">
      {/* Brand Block */}
      <div className="flex items-start justify-between gap-2 px-4 py-4 border-b border-slate-800/80">
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="flex-1 min-w-0 flex flex-col items-center text-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg cursor-pointer"
        >
          <div className="w-full rounded-lg overflow-hidden bg-[#18172B] px-3 py-2 ring-1 ring-white/10">
            <img
              src={COMPANY_LOGO_IMAGE}
              alt="لوگوی شرکت دانیال استیل"
              className="mx-auto h-16 w-auto object-contain"
            />
          </div>
          <div className="text-[11px] font-medium text-slate-300 whitespace-nowrap">
            پورتال واحد ایمنی و بهداشت
          </div>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="بستن منو"
          className="lg:hidden rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors shrink-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="px-3 py-4 space-y-1" aria-label="منوی اصلی پورتال">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-cyan-700/20 text-cyan-300 ring-1 ring-inset ring-cyan-500/30'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quick Launch 7 Internal Systems */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-3 pt-3 pb-4 border-t border-slate-800/80">
        <div className="px-3 mb-2 text-[11px] font-medium text-slate-400">
          دسترسی مستقیم به ۷ سامانه
        </div>
        <ul className="space-y-0.5">
          {apps.map((app) => (
            <li key={app.id} className="group flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onOpenAppInViewer(app.id);
                  onCloseMobile();
                }}
                className="flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2 rounded-md text-right text-[12.5px] text-slate-300 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
                title={`باز کردن ${app.title} داخل پورتال`}
              >
                <AppIcon
                  appId={app.id}
                  className="h-4 w-4 text-slate-400 group-hover:text-cyan-400 shrink-0"
                />
                <span className="truncate">{app.shortTitle}</span>
              </button>
              <a
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`باز کردن مستقیم ${app.url} در تب جدید`}
                className="p-1.5 rounded-md text-slate-500 hover:text-cyan-300 hover:bg-slate-800/80 transition-colors shrink-0"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer Info */}
      <div className="px-5 py-3.5 border-t border-slate-800/80 text-[11px] text-slate-400">
        <div className="font-mono text-slate-300 truncate" dir="ltr" title={serverHost}>
          {serverHost}
        </div>
        <div className="mt-0.5 text-slate-500">
          شبکه داخلی · ورق گالوانیزه و رنگی
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent RTL right sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-l border-slate-800">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
