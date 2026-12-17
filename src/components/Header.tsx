import React from 'react';
import { Bot, Download, Search } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onExportCSV: () => void;
  onOpenAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  onExportCSV,
  onOpenAssistant,
}) => {
  return (
    <header className="h-[62px] bg-white text-[#0F172A] border-b border-slate-200 px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8 shrink-0 z-30">
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[#0F172A] text-white font-display font-extrabold text-xs flex items-center justify-center tracking-wider select-none">
          ES
        </div>
        <span className="font-display font-bold text-[15.5px] tracking-tight whitespace-nowrap text-[#0F172A]">
          ESTEM Stages
        </span>
      </div>

      <div className="flex-1 max-w-lg relative">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Rechercher un étudiant, une entreprise, un dossier..."
          aria-label="Rechercher un dossier"
          className="w-full pl-9 pr-4 py-2 rounded-full bg-slate-100 border border-slate-200/80 text-[13px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
        />
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenAssistant}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488]"
        >
          <Bot size={14} aria-hidden="true" />
          <span className="hidden sm:inline">Assistant IA</span>
        </button>

        <button
          type="button"
          onClick={onExportCSV}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-[#0F172A] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2563EB]"
        >
          <Download size={14} aria-hidden="true" />
          <span className="hidden md:inline">Export CSV</span>
        </button>
      </div>
    </header>
  );
};
