import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  CheckCheck,
  ImagePlus,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  Star,
  User,
  X,
} from 'lucide-react';
import { DOSSIER_STATUSES } from '../data/initialData';
import {
  Dossier,
  DossierAudit,
  DossierStatus,
  InboxFilter,
} from '../types';
import { fileToOptimizedDataUrl } from '../utils/imageHelper';
import { StatusLabel } from './StatusLabel';
import { StudentAvatar } from './StudentAvatar';

interface InboxViewProps {
  dossiers: Dossier[];
  selectedId: string | null;
  inboxFilter: InboxFilter;
  statusFilter: string;
  searchQuery: string;
  onStatusFilterChange: (val: string) => void;
  onSelectDossier: (id: string) => void;
  onSendMessage: (
    id: string,
    text: string,
    attachment?: { url: string; name: string }
  ) => void;
  onUpdateStatus: (id: string, status: DossierStatus) => void;
  onToggleStar: (id: string) => void;
  onOpenProfile: (id: string) => void;
  onResetDemo: () => void;
  onOpenNewModal: () => void;
  onNotify: (msg: string) => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  dossiers,
  selectedId,
  inboxFilter,
  statusFilter,
  searchQuery,
  onStatusFilterChange,
  onSelectDossier,
  onSendMessage,
  onUpdateStatus,
  onToggleStar,
  onOpenProfile,
  onResetDemo,
  onOpenNewModal,
  onNotify,
}) => {
  const [messageText, setMessageText] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<{
    url: string;
    name: string;
  } | null>(null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [isDraftingAI, setIsDraftingAI] = useState(false);
  const [isAuditingAI, setIsAuditingAI] = useState(false);
  const [auditResult, setAuditResult] = useState<{
    dossierId: string;
    data: DossierAudit;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const attachInputRef = useRef<HTMLInputElement>(null);

  const filteredDossiers = dossiers.filter((d) => {
    if (inboxFilter === 'STAR' && !d.starred) return false;
    if (inboxFilter === 'INC' && d.status !== 'Dossier incomplet') return false;
    if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${d.name} ${d.entreprise} ${d.id} ${d.filiere} ${d.tuteur}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activeDossier =
    dossiers.find((d) => d.id === selectedId) ?? filteredDossiers[0] ?? null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeDossier?.id, activeDossier?.messages.length]);

  const handleSelect = (id: string) => {
    onSelectDossier(id);
    setMobileShowChat(true);
    setPendingAttachment(null);
  };

  const handleAttachFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl } = await fileToOptimizedDataUrl(file);
      setPendingAttachment({ url: dataUrl, name: file.name });
    } catch {
      onNotify("Impossible de charger l'image.");
    } finally {
      e.target.value = '';
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeDossier) return;
    const trimmed = messageText.trim();
    if (!trimmed && !pendingAttachment) return;
    onSendMessage(
      activeDossier.id,
      trimmed || `Pièce jointe : ${pendingAttachment?.name}`,
      pendingAttachment ?? undefined
    );
    setMessageText('');
    setPendingAttachment(null);
  };

  const handleAIDraft = async () => {
    if (!activeDossier || isDraftingAI) return;
    setIsDraftingAI(true);
    try {
      const res = await fetch('/api/ai/draft-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dossier: activeDossier }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error || 'Erreur lors de la rédaction IA.');
        return;
      }
      setMessageText(json.draft || '');
      onNotify('Brouillon IA prêt à relire ou envoyer');
    } catch {
      onNotify('Impossible de contacter le serveur IA.');
    } finally {
      setIsDraftingAI(false);
    }
  };

  const handleAIAudit = async () => {
    if (!activeDossier || isAuditingAI) return;
    setIsAuditingAI(true);
    try {
      const res = await fetch('/api/ai/audit-dossier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dossier: activeDossier }),
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error || "Erreur lors de l'audit IA.");
        return;
      }
      setAuditResult({ dossierId: activeDossier.id, data: json.audit });
    } catch {
      onNotify('Impossible de contacter le serveur IA.');
    } finally {
      setIsAuditingAI(false);
    }
  };

  const activeAudit =
    auditResult && activeDossier && auditResult.dossierId === activeDossier.id
      ? auditResult.data
      : null;

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Left List Column */}
      <section
        className={`w-full lg:w-[360px] bg-white border-r border-slate-200 flex flex-col shrink-0 ${
          mobileShowChat ? 'hidden lg:flex' : 'flex'
        }`}
        aria-label="Liste des dossiers"
      >
        <div className="p-3 border-b border-slate-200 flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            aria-label="Filtrer par statut"
            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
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
            onClick={onResetDemo}
            title="Réinitialiser les données de démonstration"
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {filteredDossiers.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-slate-700 mb-1">
                Aucun dossier correspondant
              </p>
              <p className="text-xs text-slate-500 mb-4">
                Modifiez vos filtres ou créez un nouveau dossier de stage.
              </p>
              <button
                type="button"
                onClick={onOpenNewModal}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
              >
                Nouveau dossier
              </button>
            </div>
          ) : (
            filteredDossiers.map((d) => {
              const isActive = activeDossier?.id === d.id;
              const lastMsg =
                d.messages[d.messages.length - 1]?.text ??
                'Aucun message enregistré';

              return (
                <div
                  key={d.id}
                  onClick={() => handleSelect(d.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelect(d.id);
                    }
                  }}
                  className={`flex gap-3 px-4 py-3.5 cursor-pointer transition-colors relative ${
                    isActive ? 'bg-[#EFF6FF]/70' : 'hover:bg-slate-50 bg-white'
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute left-0 top-0 bottom-0 w-1 bg-[#2563EB]"
                      aria-hidden="true"
                    />
                  )}

                  <StudentAvatar
                    name={d.name}
                    initials={d.initials}
                    photoUrl={d.photoUrl}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenProfile(d.id);
                    }}
                    title={`Voir la fiche de ${d.name}`}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-[#0F172A] truncate">
                        {d.name}
                      </span>
                      <span className="font-mono-num text-[11px] text-slate-400 shrink-0">
                        {d.time}
                      </span>
                    </div>

                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      <span className="font-mono-num text-slate-600 font-medium">
                        {d.id}
                      </span>
                      <span className="mx-1" aria-hidden="true">
                        ·
                      </span>
                      <span>{d.entreprise}</span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {lastMsg}
                    </p>

                    <div className="flex items-center justify-between mt-2">
                      <StatusLabel status={d.status} />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleStar(d.id);
                        }}
                        aria-label={
                          d.starred
                            ? 'Retirer des prioritaires'
                            : 'Marquer comme prioritaire'
                        }
                        className={`p-1 rounded hover:bg-slate-200/60 transition-colors cursor-pointer ${
                          d.starred ? 'text-[#2563EB]' : 'text-slate-300'
                        }`}
                      >
                        <Star
                          size={15}
                          fill={d.starred ? '#2563EB' : 'none'}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Right Conversation Pane */}
      <section
        className={`flex-1 flex flex-col bg-[#F1F5F9] overflow-hidden ${
          mobileShowChat ? 'flex' : 'hidden lg:flex'
        }`}
        aria-label="Fil de discussion"
      >
        {!activeDossier ? (
          <div className="m-auto text-center px-6">
            <p className="text-sm font-semibold text-slate-600">
              Sélectionnez un dossier pour ouvrir le fil de discussion.
            </p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-slate-200 px-4 md:px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                  aria-label="Retour à la liste"
                >
                  <ArrowLeft size={16} />
                </button>

                <div
                  onClick={() => onOpenProfile(activeDossier.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onOpenProfile(activeDossier.id);
                  }}
                  className="flex items-center gap-3 cursor-pointer group min-w-0"
                >
                  <StudentAvatar
                    name={activeDossier.name}
                    initials={activeDossier.initials}
                    photoUrl={activeDossier.photoUrl}
                  />
                  <div className="min-w-0">
                    <div className="text-[14.5px] font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors truncate">
                      {activeDossier.name}{' '}
                      <span className="font-mono-num text-xs font-medium text-slate-500">
                        ({activeDossier.id})
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {activeDossier.entreprise} · {activeDossier.filiere}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleAIAudit}
                  disabled={isAuditingAI}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {isAuditingAI ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <ShieldCheck size={13} aria-hidden="true" />
                  )}
                  Audit IA
                </button>

                <select
                  value={activeDossier.status}
                  onChange={(e) =>
                    onUpdateStatus(
                      activeDossier.id,
                      e.target.value as DossierStatus
                    )
                  }
                  aria-label="Changer le statut du dossier"
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                >
                  {DOSSIER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onOpenProfile(activeDossier.id)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer"
                >
                  <User size={13} aria-hidden="true" />
                  Profil
                </button>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto px-4 md:px-7 py-5 flex flex-col gap-3">
              {activeDossier.messages.map((m) => {
                const isAdmin = m.from === 'admin';
                return (
                  <div
                    key={m.id}
                    className={`max-w-[82%] md:max-w-[70%] px-3.5 py-2.5 rounded-xl text-[13.5px] leading-relaxed shadow-xs ${
                      isAdmin
                        ? 'self-end bg-[#EFF6FF] border border-[#BFDBFE] text-[#0F172A] rounded-tr-xs'
                        : 'self-start bg-white border border-slate-200 text-[#0F172A] rounded-tl-xs'
                    }`}
                  >
                    {m.attachmentUrl && (
                      <div className="mb-2 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                        <img
                          src={m.attachmentUrl}
                          alt={m.attachmentName || 'Pièce jointe'}
                          referrerPolicy="no-referrer"
                          className="max-h-56 w-auto object-contain"
                        />
                      </div>
                    )}
                    <p>{m.text}</p>
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10.5px] text-slate-500 font-mono-num">
                      <span>{m.time}</span>
                      {isAdmin && (
                        <CheckCheck
                          size={13}
                          className="text-[#2563EB]"
                          aria-label="Lu"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* AI Draft + Photo Attachment + Composer */}
            <div className="bg-white border-t border-slate-200 px-4 py-3 shrink-0">
              {activeAudit && (
                <div className="mb-3 bg-[#F0FDFA] border border-[#99F6E4] rounded-xl p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-bold text-[#0F766E]">
                        Audit IA · {activeDossier.id}
                      </p>
                      <p className="text-xs font-semibold text-[#0F172A] mt-0.5">
                        {activeAudit.verdict}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAuditResult(null)}
                      aria-label="Fermer l'audit"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-[#0F172A] mt-2">
                    <strong className="text-[#0F766E]">Action :</strong>{' '}
                    {activeAudit.prochaineAction}
                  </p>
                </div>
              )}

              {pendingAttachment && (
                <div className="mb-2 flex items-center gap-2.5 p-2 rounded-lg bg-slate-50 border border-slate-200 w-fit">
                  <img
                    src={pendingAttachment.url}
                    alt={pendingAttachment.name}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <span className="text-xs font-medium text-slate-700 max-w-[200px] truncate">
                    {pendingAttachment.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPendingAttachment(null)}
                    aria-label="Retirer la pièce jointe"
                    className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}

              <form onSubmit={handleSend} className="flex items-center gap-2">
                <input
                  ref={attachInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAttachFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => attachInputRef.current?.click()}
                  title="Joindre une photo ou un scan"
                  aria-label="Joindre une photo"
                  className="p-2.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-[#2563EB] transition-colors cursor-pointer shrink-0"
                >
                  <ImagePlus size={16} />
                </button>

                <button
                  type="button"
                  onClick={handleAIDraft}
                  disabled={isDraftingAI}
                  title="Rédiger une réponse avec l'IA"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-full bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F766E] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isDraftingAI ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Bot size={14} aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">IA</span>
                </button>

                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder={`Écrire un message à ${activeDossier.name}...`}
                  className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 bg-slate-50 text-[13.5px] text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <span>Envoyer</span>
                  <Send size={13} aria-hidden="true" />
                </button>
              </form>
            </div>
          </>
        )}
      </section>
    </div>
  );
};
