import {
  AlertTriangle,
  BrainCircuit,
  Ear,
  FileCheck2,
  Flame,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';

interface AppIconProps {
  appId: string;
  className?: string;
}

export function AppIcon({ appId, className = 'h-5 w-5' }: AppIconProps) {
  switch (appId) {
    case 'ptw':
      return <FileCheck2 className={className} aria-hidden="true" />;
    case 'fire':
      return <Flame className={className} aria-hidden="true" />;
    case 'accident':
      return <AlertTriangle className={className} aria-hidden="true" />;
    case 'safe':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'eform':
      return <Ear className={className} aria-hidden="true" />;
    case 'medsanj':
      return <Stethoscope className={className} aria-hidden="true" />;
    case 'sycho':
      return <BrainCircuit className={className} aria-hidden="true" />;
    default:
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}

export function DanialSteelMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill="#0E7490" />
      {/* Stylized galvanized steel coil cross-section + protective shield arc */}
      <circle cx="18" cy="18" r="10.5" stroke="#F8FAFC" strokeWidth="2.2" />
      <circle cx="18" cy="18" r="6" stroke="#BAE6FD" strokeWidth="1.8" />
      <circle cx="18" cy="18" r="2.2" fill="#F8FAFC" />
      <path d="M18 7.5H29" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
