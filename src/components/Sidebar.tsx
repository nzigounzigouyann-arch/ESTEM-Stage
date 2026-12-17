import React from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bot,
  Building2,
  Calendar,
  Images,
  MessageSquare,
  Plus,
  Star,
} from 'lucide-react';
import { InboxFilter, NavView } from '../types';

interface SidebarProps {
  activeView: NavView;
  inboxFilter: InboxFilter;
  counts: {
    all: number;
    starred: number;
    incomplete: number;
    photos: number;
  };
  onNavigate: (view: NavView, filter?: InboxFilter) => void;
  onOpenNewModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  inboxFilter,
  counts,
  onNavigate,
  onOpenNewModal,
}) => {
  const isChatTab = (f: InboxFilter) =>
    activeView === 'chats' && inboxFilter === f;

  return (
    <aside className="w-16 md:w-[244px] bg-white border-r border-slate-200 p-2 md:p-3.5 flex flex-col gap-1 shrink-0 overflow-y-auto">
      <button
        type="button"
        onClick={onOpenNewModal}
        className="w-full flex items-center justify-center gap-2 px-3 py-2.5 mb-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-[13px] shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0F172A]"
        title="Nouveau dossier"
      >
        <Plus size={16} aria-hidden="true" />
        <span className="hidden md:inline">Nouveau dossier</span>
      </button>

      <nav className="flex flex-col gap-1" aria-label="Navigation principale">
        <button
          type="button"
          onClick={() => onNavigate('chats', 'ALL')}
          className={`flex items-center justify-center md:justify-between px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isChatTab('ALL')
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="Discussions"
        >
          <span className="flex items-center gap-2.5">
            <MessageSquare size={16} aria-hidden="true" />
            <span className="hidden md:inline">Discussions</span>
          </span>
          <span
            className={`hidden md:inline-block font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full ${
              isChatTab('ALL')
                ? 'bg-[#2563EB] text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {counts.all}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('chats', 'STAR')}
          className={`flex items-center justify-center md:justify-between px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isChatTab('STAR')
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="Prioritaires"
        >
          <span className="flex items-center gap-2.5">
            <Star size={16} aria-hidden="true" />
            <span className="hidden md:inline">Prioritaires</span>
          </span>
          <span
            className={`hidden md:inline-block font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full ${
              isChatTab('STAR')
                ? 'bg-[#2563EB] text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {counts.starred}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('chats', 'INC')}
          className={`flex items-center justify-center md:justify-between px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isChatTab('INC')
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="Incomplets"
        >
          <span className="flex items-center gap-2.5">
            <AlertTriangle size={16} aria-hidden="true" />
            <span className="hidden md:inline">Incomplets</span>
          </span>
          <span
            className={`hidden md:inline-block font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full ${
              isChatTab('INC')
                ? 'bg-[#2563EB] text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {counts.incomplete}
          </span>
        </button>

        <div className="my-2 border-t border-slate-100" />

        <button
          type="button"
          onClick={() => onNavigate('photos')}
          className={`flex items-center justify-center md:justify-between px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeView === 'photos'
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="Photos & Médias"
        >
          <span className="flex items-center gap-2.5">
            <Images size={16} aria-hidden="true" />
            <span className="hidden md:inline">Photos &amp; Médias</span>
          </span>
          <span
            className={`hidden md:inline-block font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full ${
              activeView === 'photos'
                ? 'bg-[#2563EB] text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {counts.photos}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className={`flex items-center justify-center md:justify-start gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeView === 'assistant'
              ? 'bg-[#F0FDFA] text-[#0F766E]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="Assistant IA & FAQ"
        >
          <Bot size={16} aria-hidden="true" />
          <span className="hidden md:inline">Assistant IA &amp; FAQ</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('calendar')}
          className={`flex items-center justify-center md:justify-start gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeView === 'calendar'
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="Calendrier"
        >
          <Calendar size={16} aria-hidden="true" />
          <span className="hidden md:inline">Calendrier</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('kpis')}
          className={`flex items-center justify-center md:justify-start gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeView === 'kpis'
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="Tableau de bord"
        >
          <BarChart3 size={16} aria-hidden="true" />
          <span className="hidden md:inline">Tableau de bord</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('estem')}
          className={`flex items-center justify-center md:justify-start gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            activeView === 'estem'
              ? 'bg-[#EFF6FF] text-[#1D4ED8]'
              : 'text-slate-700 hover:bg-slate-100/80'
          }`}
          title="ESTEM Casablanca"
        >
          <Building2 size={16} aria-hidden="true" />
          <span className="hidden md:inline">ESTEM</span>
        </button>
      </nav>
    </aside>
  );
};
