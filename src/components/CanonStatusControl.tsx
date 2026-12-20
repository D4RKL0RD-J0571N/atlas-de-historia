import React from 'react';
import { CanonStatus } from '../types/atlas';

export const CANON_STATUS_META: Record<
  CanonStatus,
  { label: string; shortLabel: string; textClass: string; borderClass: string }
> = {
  CONFIRMADO: {
    label: 'Confirmado',
    shortLabel: 'Confirmado',
    textClass: 'text-[#1F6A45]',
    borderClass: 'border-[#1F6A45]/30',
  },
  PROVISIONAL: {
    label: 'Provisional',
    shortLabel: 'Provisional',
    textClass: 'text-[#2548B5]',
    borderClass: 'border-[#2548B5]/30',
  },
  PROPUESTA: {
    label: 'Propuesta',
    shortLabel: 'Propuesta',
    textClass: 'text-[#8C5B14]',
    borderClass: 'border-[#8C5B14]/30',
  },
  INCOGNITA: {
    label: 'Incógnita',
    shortLabel: 'Incógnita',
    textClass: 'text-[#62488C]',
    borderClass: 'border-[#62488C]/30',
  },
  DESCARTADO: {
    label: 'Descartado',
    shortLabel: 'Descartado',
    textClass: 'text-[#6B7280]',
    borderClass: 'border-[#6B7280]/30',
  },
  EN_CONFLICTO: {
    label: 'En conflicto',
    shortLabel: 'En conflicto',
    textClass: 'text-[#B4232C]',
    borderClass: 'border-[#B4232C]/35',
  },
};

export const ALL_CANON_STATUSES: CanonStatus[] = [
  'CONFIRMADO',
  'PROVISIONAL',
  'PROPUESTA',
  'INCOGNITA',
  'DESCARTADO',
  'EN_CONFLICTO',
];

/**
 * Clean unboxed typographic canon status label (Zero-Pill discipline).
 */
export const CanonStatusText: React.FC<{
  status: CanonStatus;
  className?: string;
}> = ({ status, className = '' }) => {
  const meta = CANON_STATUS_META[status];
  return (
    <span
      className={`text-xs font-medium tracking-tight whitespace-nowrap ${meta.textClass} ${className}`}
    >
      {meta.label}
    </span>
  );
};

/**
 * Accessible manual status selector. Allows explicit manual canon state updates.
 */
export const CanonStatusSelect: React.FC<{
  value: CanonStatus;
  onChange: (next: CanonStatus) => void;
  ariaLabel?: string;
  id?: string;
}> = ({ value, onChange, ariaLabel = 'Estado de canon', id }) => {
  const meta = CANON_STATUS_META[value];
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as CanonStatus)}
      className={`h-9 rounded-md border bg-white px-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2548B5]/30 ${meta.textClass} ${meta.borderClass}`}
    >
      {ALL_CANON_STATUSES.map((st) => (
        <option key={st} value={st} className="text-[#181A1F]">
          {CANON_STATUS_META[st].label}
        </option>
      ))}
    </select>
  );
};
