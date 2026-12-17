import React, { useState } from 'react';
import { Download, ExternalLink, Plus, Search } from 'lucide-react';
import { DOSSIER_STATUSES } from '../data/initialData';
import { Dossier, DossierStatus } from '../types';
import { STATUS_CONFIG } from './StatusLabel';

interface KpisViewProps {
  dossiers: Dossier[];
  onExportCSV: () => void;
  onSelectDossier: (id: string) => void;
  onUpdateDossierField: (
    id: string,
    patch: Partial<
      Pick<Dossier, 'entreprise' | 'tuteur' | 'status' | 'issueNote' | 'start' | 'end'>
    >
  ) => void;
  onOpenNewModal: () => void;
}

export const KpisView: React.FC<KpisViewProps> = ({
  dossiers,
  onExportCSV,
  onSelectDossier,
  onUpdateDossierField,
  onOpenNewModal,
}) => {
  const [sheetSearch, setSheetSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filtered = dossiers.filter((d) => {
    if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
    if (sheetSearch.trim()) {
      const q = sheetSearch.toLowerCase();
      const hay = `${d.id} ${d.name} ${d.filiere} ${d.entreprise} ${d.tuteur} ${d.issueNote ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const total = dossiers.length;
  const signedCount = dossiers.filter(
    (d) => d.status === 'Convention signée'
  ).length;
  const incompleteCount = dossiers.filter(
    (d) => d.status === 'Dossier incomplet'
  ).length;
  const inProgressCount = dossiers.filter(
    (d) =>
      d.status === 'À vérifier' ||
      d.status === 'En signature école' ||
      d.status === 'En signature entreprise'
  ).length;
  const completionRate =
    total > 0 ? Math.round((signedCount / total) * 100) : 0;

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#F8FAFC] flex flex-col gap-4">
      {/* Top Spreadsheet Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-lg font-bold text-[#0F172A]">
            Tableau de bord
          </h2>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num text-slate-600 border-l border-slate-200 pl-4">
            <span>
              Total <strong className="text-[#0F172A]">{total}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Signées <strong className="text-[#047857]">{signedCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              En cours{' '}
              <strong className="text-[#1D4ED8]">{inProgressCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Incomplets{' '}
              <strong className="text-[#B91C1C]">{incompleteCount}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={sheetSearch}
              onChange={(e) => setSheetSearch(e.target.value)}
              placeholder="Filtrer le tableau..."
              className="pl-7 pr-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrer par statut"
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
          >
            <option value="ALL">Tous les statuts</option>
            {DOSSIER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenNewModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Plus size={13} aria-hidden="true" />
            Nouvelle ligne
          </button>

          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            <Download size={13} aria-hidden="true" />
            Exporter Excel
          </button>
        </div>
      </div>

      {/* Excel-like Bordered Spreadsheet Grid */}
      <div className="bg-white border border-slate-300 rounded-xl overflow-hidden flex-1 flex flex-col">
        <div className="overflow-auto flex-1">
          <table className="w-full border-collapse text-left min-w-[1060px]">
            <thead className="sticky top-0 z-10">
              {/* Excel Column Letters Row */}
              <tr className="bg-slate-200/80 border-b border-slate-300 text-[10px] font-mono-num font-bold text-slate-500 text-center select-none">
                <th className="w-10 py-1 border-r border-slate-300" />
                <th className="py-1 px-2 border-r border-slate-300">A</th>
                <th className="py-1 px-2 border-r border-slate-300">B</th>
                <th className="py-1 px-2 border-r border-slate-300">C</th>
                <th className="py-1 px-2 border-r border-slate-300">D</th>
                <th className="py-1 px-2 border-r border-slate-300">E</th>
                <th className="py-1 px-2 border-r border-slate-300">F</th>
                <th className="py-1 px-2 border-r border-slate-300">G</th>
                <th className="py-1 px-2 border-r border-slate-300">H</th>
                <th className="py-1 px-2 border-r border-slate-300">I</th>
                <th className="py-1 px-2">J</th>
              </tr>

              {/* Excel Field Headers */}
              <tr className="bg-slate-100 border-b border-slate-300 text-[11.5px] font-bold text-[#0F172A]">
                <th className="py-2 px-2 border-r border-slate-300 text-center font-mono-num text-slate-500">
                  #
                </th>
                <th className="py-2 px-3 border-r border-slate-300">ID</th>
                <th className="py-2 px-3 border-r border-slate-300">Étudiant</th>
                <th className="py-2 px-3 border-r border-slate-300">Filière</th>
                <th className="py-2 px-3 border-r border-slate-300">
                  Entreprise
                </th>
                <th className="py-2 px-3 border-r border-slate-300">Tuteur</th>
                <th className="py-2 px-3 border-r border-slate-300">
                  Téléphone
                </th>
                <th className="py-2 px-3 border-r border-slate-300">Début</th>
                <th className="py-2 px-3 border-r border-slate-300">Fin</th>
                <th className="py-2 px-3 border-r border-slate-300">Statut</th>
                <th className="py-2 px-3">Observation / Document</th>
              </tr>
            </thead>

            <tbody className="text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={11}
                    className="py-10 text-center text-slate-500 border-b border-slate-200"
                  >
                    Aucune ligne ne correspond à votre filtre.
                  </td>
                </tr>
              ) : (
                filtered.map((d, index) => {
                  const statusCfg = STATUS_CONFIG[d.status];
                  return (
                    <tr
                      key={d.id}
                      className={`${
                        index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'
                      } hover:bg-[#EFF6FF]/50 transition-colors`}
                    >
                      <td className="border-r border-b border-slate-200 bg-slate-100/80 text-center font-mono-num text-[11px] font-semibold text-slate-500">
                        <button
                          type="button"
                          onClick={() => onSelectDossier(d.id)}
                          title={`Ouvrir la discussion de ${d.name}`}
                          className="w-full py-2.5 px-1 inline-flex items-center justify-center gap-0.5 hover:text-[#2563EB] cursor-pointer"
                        >
                          <span>{index + 1}</span>
                        </button>
                      </td>

                      <td className="border-r border-b border-slate-200 px-3 py-2 font-mono-num font-bold text-[#1D4ED8] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectDossier(d.id)}
                          className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <span>{d.id}</span>
                          <ExternalLink size={11} aria-hidden="true" />
                        </button>
                      </td>

                      <td className="border-r border-b border-slate-200 px-3 py-2 font-semibold text-[#0F172A] whitespace-nowrap">
                        {d.name}
                      </td>

                      <td className="border-r border-b border-slate-200 px-3 py-2 text-slate-700 whitespace-nowrap">
                        {d.filiere}
                      </td>

                      <td className="border-r border-b border-slate-200 p-0">
                        <input
                          type="text"
                          value={d.entreprise}
                          onChange={(e) =>
                            onUpdateDossierField(d.id, {
                              entreprise: e.target.value,
                            })
                          }
                          aria-label={`Entreprise de ${d.name}`}
                          className="w-full px-3 py-2 bg-transparent text-xs text-[#0F172A] focus:bg-[#EFF6FF] focus:outline-none"
                        />
                      </td>

                      <td className="border-r border-b border-slate-200 p-0">
                        <input
                          type="text"
                          value={d.tuteur}
                          onChange={(e) =>
                            onUpdateDossierField(d.id, {
                              tuteur: e.target.value,
                            })
                          }
                          aria-label={`Tuteur de ${d.name}`}
                          className="w-full px-3 py-2 bg-transparent text-xs text-[#0F172A] focus:bg-[#EFF6FF] focus:outline-none"
                        />
                      </td>

                      <td className="border-r border-b border-slate-200 px-3 py-2 font-mono-num text-slate-600 whitespace-nowrap">
                        {d.phone}
                      </td>

                      <td className="border-r border-b border-slate-200 p-0">
                        <input
                          type="date"
                          value={d.start}
                          onChange={(e) =>
                            onUpdateDossierField(d.id, {
                              start: e.target.value,
                            })
                          }
                          aria-label={`Date début de ${d.name}`}
                          className="px-2.5 py-2 bg-transparent font-mono-num text-xs text-slate-700 focus:bg-[#EFF6FF] focus:outline-none"
                        />
                      </td>

                      <td className="border-r border-b border-slate-200 p-0">
                        <input
                          type="date"
                          value={d.end}
                          onChange={(e) =>
                            onUpdateDossierField(d.id, { end: e.target.value })
                          }
                          aria-label={`Date fin de ${d.name}`}
                          className="px-2.5 py-2 bg-transparent font-mono-num text-xs text-slate-700 focus:bg-[#EFF6FF] focus:outline-none"
                        />
                      </td>

                      <td className="border-r border-b border-slate-200 p-1">
                        <select
                          value={d.status}
                          onChange={(e) =>
                            onUpdateDossierField(d.id, {
                              status: e.target.value as DossierStatus,
                            })
                          }
                          aria-label={`Statut de ${d.name}`}
                          className={`w-full px-2 py-1 rounded text-[11px] font-semibold cursor-pointer focus:outline-none ${statusCfg.bg} ${statusCfg.text}`}
                        >
                          {DOSSIER_STATUSES.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-white text-[#0F172A]"
                            >
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="border-b border-slate-200 p-0 min-w-[210px]">
                        <input
                          type="text"
                          value={d.issueNote ?? ''}
                          onChange={(e) =>
                            onUpdateDossierField(d.id, {
                              issueNote: e.target.value,
                            })
                          }
                          placeholder="Aucune remarque"
                          aria-label={`Observation de ${d.name}`}
                          className="w-full px-3 py-2 bg-transparent text-xs text-slate-700 placeholder:text-slate-300 focus:bg-[#EFF6FF] focus:outline-none"
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>

            {/* Excel Summary Formula Footer */}
            <tfoot className="bg-slate-100 border-t-2 border-slate-300 text-xs font-bold text-[#0F172A]">
              <tr>
                <td className="py-2.5 px-2 border-r border-slate-300 text-center font-mono-num">
                  Σ
                </td>
                <td className="py-2.5 px-3 border-r border-slate-300 font-mono-num">
                  {filtered.length} ligne(s)
                </td>
                <td colSpan={4} className="py-2.5 px-3 border-r border-slate-300 text-slate-600 font-semibold">
                  Cellules modifiables directement en ligne (Entreprise, Tuteur, Dates, Statut, Observation)
                </td>
                <td colSpan={3} className="py-2.5 px-3 border-r border-slate-300 font-mono-num text-right">
                  Taux signé : {completionRate}%
                </td>
                <td colSpan={2} className="py-2.5 px-3 font-mono-num text-[#047857]">
                  {signedCount} / {total} validé(s)
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
