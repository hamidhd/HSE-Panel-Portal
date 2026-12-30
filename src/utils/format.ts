const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)]);
}

export function formatNumberFa(value: number): string {
  return toPersianDigits(new Intl.NumberFormat('en-US').format(value));
}

export function formatPercentFa(value: number): string {
  return `${toPersianDigits(value)}٪`;
}

export function extractPathFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.pathname || '/';
  } catch {
    return url;
  }
}

export function deriveStatsEndpointFromUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    let pathname = parsed.pathname.replace(/\/+$/, '');
    if (pathname.endsWith('/auth')) {
      pathname = pathname.slice(0, -'/auth'.length);
    }
    return `${parsed.origin}${pathname}/api/stats`;
  } catch {
    const clean = trimmed.replace(/\/+$/, '').replace(/\/auth$/, '');
    return clean ? `${clean}/api/stats` : '';
  }
}

export function safeGetOrigin(url: string): string | null {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textArea);
    return ok;
  } catch {
    return false;
  }
}

export function getStatusToneClasses(tone: 'safe' | 'warning' | 'alert' | 'neutral'): {
  text: string;
  bar: string;
  dot: string;
} {
  switch (tone) {
    case 'safe':
      return {
        text: 'text-emerald-700',
        bar: 'bg-emerald-600',
        dot: 'bg-emerald-600',
      };
    case 'warning':
      return {
        text: 'text-amber-700',
        bar: 'bg-amber-500',
        dot: 'bg-amber-500',
      };
    case 'alert':
      return {
        text: 'text-red-700',
        bar: 'bg-red-600',
        dot: 'bg-red-600',
      };
    default:
      return {
        text: 'text-cyan-800',
        bar: 'bg-cyan-700',
        dot: 'bg-cyan-700',
      };
  }
}
