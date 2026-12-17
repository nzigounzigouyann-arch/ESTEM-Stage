import React from 'react';
import { DossierStatus } from '../types';

export const STATUS_CONFIG: Record<
  DossierStatus,
  { text: string; bg: string; bar: string }
> = {
  'Convention signée': {
    text: 'text-[#047857]',
    bg: 'bg-[#ECFDF5]',
    bar: 'bg-[#059669]',
  },
  'En signature école': {
    text: 'text-[#B45309]',
    bg: 'bg-[#FFFBEB]',
    bar: 'bg-[#D97706]',
  },
  'En signature entreprise': {
    text: 'text-[#1D4ED8]',
    bg: 'bg-[#EFF6FF]',
    bar: 'bg-[#2563EB]',
  },
  'Dossier incomplet': {
    text: 'text-[#B91C1C]',
    bg: 'bg-[#FEF2F2]',
    bar: 'bg-[#DC2626]',
  },
  'À vérifier': {
    text: 'text-[#334155]',
    bg: 'bg-[#F1F5F9]',
    bar: 'bg-[#64748B]',
  },
};

export const StatusLabel: React.FC<{ status: DossierStatus }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG['À vérifier'];
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-tight whitespace-nowrap ${cfg.bg} ${cfg.text}`}
    >
      {status}
    </span>
  );
};
