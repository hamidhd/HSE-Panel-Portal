import { useState, FormEvent } from 'react';
import { X } from 'lucide-react';
import { HeadlineKpis } from '../types/portal';

interface QuickEditModalProps {
  open: boolean;
  kpis: HeadlineKpis;
  onClose: () => void;
  onSave: (next: HeadlineKpis) => void;
}

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export function QuickEditModal({
  open,
  kpis,
  onClose,
  onSave,
}: QuickEditModalProps) {
  const [safeManDays, setSafeManDays] = useState(
    kpis.safeManDays !== null ? String(kpis.safeManDays) : ''
  );
  const [activePermits, setActivePermits] = useState(
    kpis.activePermits !== null ? String(kpis.activePermits) : ''
  );
  const [fireReadyPercent, setFireReadyPercent] = useState(
    kpis.fireReadyPercent !== null ? String(kpis.fireReadyPercent) : ''
  );
  const [fireTotalUnits, setFireTotalUnits] = useState(
    kpis.fireTotalUnits !== null ? String(kpis.fireTotalUnits) : ''
  );
  const [fireAttentionUnits, setFireAttentionUnits] = useState(
    kpis.fireAttentionUnits !== null ? String(kpis.fireAttentionUnits) : ''
  );
  const [examsCoveragePercent, setExamsCoveragePercent] = useState(
    kpis.examsCoveragePercent !== null ? String(kpis.examsCoveragePercent) : ''
  );
  const [openAccidents, setOpenAccidents] = useState(
    kpis.openAccidents !== null ? String(kpis.openAccidents) : ''
  );
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState(
    kpis.lastUpdatedLabel ?? ''
  );

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const firePct = parseOptionalNumber(fireReadyPercent);
    const examsPct = parseOptionalNumber(examsCoveragePercent);
    onSave({
      ...kpis,
      safeManDays: parseOptionalNumber(safeManDays),
      activePermits: parseOptionalNumber(activePermits),
      fireReadyPercent:
        firePct !== null ? Math.min(100, Math.max(0, firePct)) : null,
      fireTotalUnits: parseOptionalNumber(fireTotalUnits),
      fireAttentionUnits: parseOptionalNumber(fireAttentionUnits),
      examsCoveragePercent:
        examsPct !== null ? Math.min(100, Math.max(0, examsPct)) : null,
      openAccidents: parseOptionalNumber(openAccidents),
      lastUpdatedLabel: lastUpdatedLabel.trim() || null,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-edit-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div>
            <h2 id="quick-edit-title" className="text-base font-bold text-slate-900">
              ثبت آمار واقعی شاخص‌های مرکزی
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              فقط مقادیر واقعی استخراج‌شده از سامانه‌ها را وارد کنید. فیلد خالی به‌صورت «—» نمایش داده می‌شود.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                روزهای بدون حادثه ناتوان‌کننده
              </span>
              <input
                type="number"
                min={0}
                placeholder="بدون داده"
                value={safeManDays}
                onChange={(e) => setSafeManDays(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                مجوز کار (PTW) فعال امروز
              </span>
              <input
                type="number"
                min={0}
                placeholder="بدون داده"
                value={activePermits}
                onChange={(e) => setActivePermits(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                درصد آمادگی کپسول‌های اطفاء حریق
              </span>
              <input
                type="number"
                min={0}
                max={100}
                placeholder="بدون داده"
                value={fireReadyPercent}
                onChange={(e) => setFireReadyPercent(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                تعداد کل کپسول‌های اطفاء حریق
              </span>
              <input
                type="number"
                min={0}
                placeholder="بدون داده"
                value={fireTotalUnits}
                onChange={(e) => setFireTotalUnits(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                کپسول‌های نیازمند شارژ/بازرسی
              </span>
              <input
                type="number"
                min={0}
                placeholder="بدون داده"
                value={fireAttentionUnits}
                onChange={(e) => setFireAttentionUnits(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700">
                درصد پوشش معاینات و شنوایی‌سنجی
              </span>
              <input
                type="number"
                min={0}
                max={100}
                placeholder="بدون داده"
                value={examsCoveragePercent}
                onChange={(e) => setExamsCoveragePercent(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-slate-700">
                پرونده‌های باز حوادث (F-HS-07-00)
              </span>
              <input
                type="number"
                min={0}
                placeholder="بدون داده"
                value={openAccidents}
                onChange={(e) => setOpenAccidents(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-slate-700">
              برچسب دوره زمانی گزارش (اختیاری)
            </span>
            <input
              type="text"
              placeholder="مثلاً: دی ۱۴۰۵"
              value={lastUpdatedLabel}
              onChange={(e) => setLastUpdatedLabel(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-700/20"
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ذخیره آمار واقعی
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
