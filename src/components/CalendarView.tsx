import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  MONTHS_FR,
  TODAY_DAY,
  TODAY_MONTH,
  TODAY_YEAR,
  WEEKDAYS_FR,
} from '../data/initialData';
import { CalendarEvent, Dossier, EventType } from '../types';
import { StatusLabel } from './StatusLabel';
import { StudentAvatar } from './StudentAvatar';

interface CalendarViewProps {
  events: CalendarEvent[];
  dossiers: Dossier[];
  onAddEvent: (ev: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
  onOpenDossier: (id: string) => void;
}

const EVENT_STYLES: Record<EventType, { chip: string; label: string }> = {
  perm: {
    chip: 'bg-[#2563EB] text-white',
    label: 'Permanence pédagogique',
  },
  sign: {
    chip: 'bg-[#0F172A] text-white',
    label: 'Commission / Signature',
  },
  custom: {
    chip: 'bg-[#CCFBF1] text-[#0F766E]',
    label: 'Rendez-vous / Suivi',
  },
};

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  dossiers,
  onAddEvent,
  onDeleteEvent,
  onOpenDossier,
}) => {
  const [viewYear, setViewYear] = useState(TODAY_YEAR);
  const [viewMonth, setViewMonth] = useState(TODAY_MONTH);
  const [selectedDate, setSelectedDate] = useState({
    year: TODAY_YEAR,
    month: TODAY_MONTH,
    day: TODAY_DAY,
  });

  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('10:00');
  const [newPlace, setNewPlace] = useState('');
  const [newType, setNewType] = useState<EventType>('perm');
  const [showAddForm, setShowAddForm] = useState(false);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekdayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

  const changeMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const goToday = () => {
    setViewYear(TODAY_YEAR);
    setViewMonth(TODAY_MONTH);
    setSelectedDate({ year: TODAY_YEAR, month: TODAY_MONTH, day: TODAY_DAY });
  };

  // All dossiers that currently have an active document/validation issue
  const dossiersWithIssues = dossiers.filter(
    (d) =>
      d.status !== 'Convention signée' || Boolean(d.issueNote && d.issueNote.trim())
  );

  const selectedDateKey = toDateKey(
    selectedDate.year,
    selectedDate.month,
    selectedDate.day
  );

  const selectedDayEvents = events
    .filter(
      (e) =>
        e.year === selectedDate.year &&
        e.month === selectedDate.month &&
        e.day === selectedDate.day
    )
    .sort((a, b) => a.time.localeCompare(b.time));

  const selectedDayIssues = dossiersWithIssues.filter(
    (d) => (d.issueDate || toDateKey(TODAY_YEAR, TODAY_MONTH, TODAY_DAY)) === selectedDateKey
  );

  const selectedDateFormatted = new Date(
    selectedDate.year,
    selectedDate.month,
    selectedDate.day
  ).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    onAddEvent({
      year: selectedDate.year,
      month: selectedDate.month,
      day: selectedDate.day,
      time: newTime || '10:00',
      title,
      place: newPlace.trim() || 'Campus Gauthier',
      type: newType,
    });
    setNewTitle('');
    setNewPlace('');
    setShowAddForm(false);
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-5 bg-[#F8FAFC]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <CalendarDays size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Calendrier pédagogique — {MONTHS_FR[viewMonth]} {viewYear}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Mois précédent"
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] whitespace-nowrap cursor-pointer"
          >
            Aujourd&apos;hui
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Mois suivant"
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Main Split: Calendar Grid on Left, Day Details + All People with Issues on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-6 items-start">
        {/* Monthly Calendar Grid */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5">
          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {WEEKDAYS_FR.map((wd) => (
              <div
                key={wd}
                className="text-center text-[11px] font-bold text-slate-500 py-1"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstWeekdayOffset }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="min-h-[86px] rounded-lg border border-dashed border-slate-200 bg-slate-50/60"
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateKey = toDateKey(viewYear, viewMonth, day);
              const isToday =
                viewYear === TODAY_YEAR &&
                viewMonth === TODAY_MONTH &&
                day === TODAY_DAY;
              const isSelected =
                viewYear === selectedDate.year &&
                viewMonth === selectedDate.month &&
                day === selectedDate.day;

              const dayEvents = events.filter(
                (ev) =>
                  ev.year === viewYear &&
                  ev.month === viewMonth &&
                  ev.day === day
              );
              const dayIssues = dossiersWithIssues.filter(
                (d) =>
                  (d.issueDate || toDateKey(TODAY_YEAR, TODAY_MONTH, TODAY_DAY)) ===
                  dateKey
              );

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() =>
                    setSelectedDate({ year: viewYear, month: viewMonth, day })
                  }
                  className={`min-h-[86px] p-1.5 rounded-lg border text-left flex flex-col gap-1 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#0F172A] ring-2 ring-[#0F172A]/15 bg-white'
                      : isToday
                        ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                        : 'border-slate-200 bg-white hover:border-[#2563EB]'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`font-mono-num text-xs font-bold ${
                        isToday ? 'text-[#1D4ED8]' : 'text-[#0F172A]'
                      }`}
                    >
                      {day}
                    </span>
                    {dayIssues.length > 0 && (
                      <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#B91C1C]">
                        {dayIssues.length} souci{dayIssues.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 w-full overflow-hidden">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <span
                        key={ev.id}
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded truncate ${EVENT_STYLES[ev.type].chip}`}
                        title={`${ev.time} · ${ev.title}`}
                      >
                        {ev.title}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Structured Panel: 1) Day Agenda & Day Issues, 2) All People with Issues */}
        <div className="space-y-5">
          {/* Block 1: Selected Day Pedagogical Details */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-semibold text-[#2563EB]">
                  Journée sélectionnée
                </span>
                <h3 className="text-[15px] font-bold text-[#0F172A] capitalize">
                  {selectedDateFormatted}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setShowAddForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <Plus size={13} aria-hidden="true" />
                Ajouter
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleSubmit}
                className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Titre de l'activité pédagogique..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    aria-label="Heure"
                    className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-mono-num text-[#0F172A]"
                  />
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as EventType)}
                    aria-label="Type"
                    className="px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0F172A]"
                  >
                    <option value="perm">Permanence</option>
                    <option value="sign">Signature</option>
                    <option value="custom">Suivi</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={newPlace}
                  onChange={(e) => setNewPlace(e.target.value)}
                  placeholder="Lieu (ex: Bureau 12, Gauthier)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0F172A]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            )}

            {/* Day Events */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700">
                Programme pédagogique du jour ({selectedDayEvents.length})
              </h4>
              {selectedDayEvents.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Aucune session planifiée pour cette date.
                </p>
              ) : (
                selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500">
                        <span className="font-mono-num text-[#1D4ED8]">
                          {ev.time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{EVENT_STYLES[ev.type].label}</span>
                      </div>
                      <p className="text-[13px] font-bold text-[#0F172A] mt-0.5">
                        {ev.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin size={11} aria-hidden="true" />
                        <span>{ev.place}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(ev.id)}
                      aria-label={`Supprimer ${ev.title}`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-[#B91C1C] hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Day Specific Student Document Issues */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <h4 className="text-xs font-bold text-[#B91C1C] flex items-center gap-1.5">
                <AlertCircle size={13} aria-hidden="true" />
                Problèmes / documents en attente ce jour (
                {selectedDayIssues.length})
              </h4>
              {selectedDayIssues.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Aucun blocage dossier signalé à cette date précise.
                </p>
              ) : (
                selectedDayIssues.map((d) => (
                  <div
                    key={d.id}
                    className="p-3 rounded-lg bg-[#FEF2F2]/70 border border-red-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <StudentAvatar
                        name={d.name}
                        initials={d.initials}
                        photoUrl={d.photoUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#0F172A] truncate">
                          {d.name}{' '}
                          <span className="font-mono-num text-slate-500 font-medium">
                            ({d.id})
                          </span>
                        </p>
                        <p className="text-[11.5px] text-[#B91C1C] truncate">
                          {d.issueNote || d.status}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDossier(d.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-red-200 hover:border-[#2563EB] text-xs font-semibold text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Ouvrir</span>
                      <ArrowRight size={12} aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Block 2: All People Currently Having Document / Dossier Issues */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Toutes les personnes avec un souci en cours
              </h3>
              <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded-md bg-[#FEF2F2] text-[#B91C1C]">
                {dossiersWithIssues.length} dossier(s)
              </span>
            </div>

            {dossiersWithIssues.length === 0 ? (
              <p className="text-xs text-[#047857] font-medium py-2">
                Tous les dossiers sont validés et complets.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {dossiersWithIssues.map((d) => (
                  <div
                    key={d.id}
                    className="py-3 first:pt-1 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <StudentAvatar
                        name={d.name}
                        initials={d.initials}
                        photoUrl={d.photoUrl}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#0F172A] truncate">
                            {d.name}
                          </span>
                          <span className="font-mono-num text-[11px] text-slate-500">
                            {d.id}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 truncate">
                          {d.issueNote || 'Vérification ou pièce en attente'}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <StatusLabel status={d.status} />
                          {d.issueDate && (
                            <span className="font-mono-num text-[10.5px] text-slate-400">
                              Échéance : {d.issueDate}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDossier(d.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#EFF6FF] hover:border-[#2563EB] hover:text-[#1D4ED8] text-xs font-semibold text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Traiter
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
