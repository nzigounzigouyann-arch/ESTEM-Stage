import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import { FAQ_GUIDE_ITEMS } from '../data/initialData';
import { Dossier, NavView, PhotoItem } from '../types';
import { fileToOptimizedDataUrl, urlToBase64Image } from '../utils/imageHelper';

interface AssistantViewProps {
  dossiers: Dossier[];
  preloadedPhoto: PhotoItem | null;
  onClearPreloadedPhoto: () => void;
  onNavigate: (view: NavView) => void;
}

interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imagePreview?: string;
}

const SUGGESTED_QUESTIONS = [
  "Quels dossiers sont incomplets ou prioritaires aujourd'hui ?",
  'Rédige une relance professionnelle pour les conventions en attente.',
  'Où déposer une photo ou un scan de convention dans la plateforme ?',
  'Explique le circuit officiel de validation et la Loi 09-08.',
];

export const AssistantView: React.FC<AssistantViewProps> = ({
  dossiers,
  preloadedPhoto,
  onClearPreloadedPhoto,
  onNavigate,
}) => {
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: 'ai-welcome',
      role: 'assistant',
      text: "Bonjour, je suis l'assistant IA d'ESTEM Stages. Je connais en temps réel vos dossiers en cours, les procédures de conventionnement, la Loi 09-08 et je peux analyser vos photos ou scans de documents. Posez-moi votre question ci-dessous.",
    },
  ]);
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<{
    previewUrl: string;
    base64: string;
    mimeType: string;
    title: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [faqSearch, setFaqSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string>('faq-1');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!preloadedPhoto) return;
    let cancelled = false;
    urlToBase64Image(preloadedPhoto.url)
      .then(({ base64, mimeType }) => {
        if (cancelled) return;
        setAttachedImage({
          previewUrl: preloadedPhoto.url,
          base64,
          mimeType,
          title: preloadedPhoto.title,
        });
        setInput(
          `Analyse cette image (« ${preloadedPhoto.title} ») et indique-moi les informations utiles pour le suivi du dossier.`
        );
        onClearPreloadedPhoto();
      })
      .catch(() => {
        if (!cancelled) onClearPreloadedPhoto();
      });
    return () => {
      cancelled = true;
    };
  }, [preloadedPhoto, onClearPreloadedPhoto]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isLoading]);

  const buildDossiersSummary = () =>
    dossiers
      .map(
        (d) =>
          `${d.id} | ${d.name} | ${d.filiere} | Entreprise: ${d.entreprise} | Tuteur: ${d.tuteur} | Période: ${d.start} -> ${d.end} | Statut: ${d.status} | Prioritaire: ${d.starred ? 'Oui' : 'Non'}`
      )
      .join('\n');

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { dataUrl, base64, mimeType } = await fileToOptimizedDataUrl(file);
      setAttachedImage({
        previewUrl: dataUrl,
        base64,
        mimeType,
        title: file.name,
      });
    } catch {
      setErrorMsg("Impossible de lire l'image sélectionnée.");
    } finally {
      e.target.value = '';
    }
  };

  const sendQuestion = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if ((!text && !attachedImage) || isLoading) return;

    setErrorMsg(null);
    const currentImage = attachedImage;
    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: text || `Analyse de l'image : ${currentImage?.title}`,
      imagePreview: currentImage?.previewUrl,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!customText) setInput('');
    setAttachedImage(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          history: nextHistory
            .filter((m) => m.id !== 'ai-welcome')
            .map((m) => ({ role: m.role, text: m.text })),
          dossiersSummary: buildDossiersSummary(),
          image: currentImage
            ? { mimeType: currentImage.mimeType, data: currentImage.base64 }
            : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Erreur lors de la réponse IA.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Réponse indisponible.',
        },
      ]);
    } catch {
      setErrorMsg('Impossible de joindre le serveur IA. Vérifiez votre connexion.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredFaq = FAQ_GUIDE_ITEMS.filter((item) => {
    if (!faqSearch.trim()) return true;
    const q = faqSearch.toLowerCase();
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            Assistant IA &amp; Guide Complet ESTEM Stages
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Toutes vos questions trouvent une réponse immédiate : analyse IA en
            direct, inspection de photos/documents et guide de fonctionnement.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6 items-start">
          {/* Left: Live Gemini AI Chat */}
          <section className="bg-white border border-slate-200 rounded-xl flex flex-col h-[620px] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-[#0F172A] text-white">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0D9488] flex items-center justify-center">
                  <Bot size={16} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Copilote IA ESTEM</h3>
                  <p className="text-[11px] text-slate-300">
                    Connecté à vos {dossiers.length} dossiers actifs · Texte &amp;
                    Analyse d&apos;images
                  </p>
                </div>
              </div>
            </div>

            {/* Suggested Prompts */}
            <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50 flex items-center gap-2 overflow-x-auto shrink-0">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  disabled={isLoading}
                  className="text-[11px] font-semibold text-[#0F766E] bg-white hover:bg-[#F0FDFA] border border-slate-200 hover:border-[#99F6E4] px-2.5 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-5 space-y-3 bg-[#F8FAFC]">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'ml-auto bg-[#2563EB] text-white'
                      : 'mr-auto bg-white border border-slate-200 text-[#0F172A]'
                  }`}
                >
                  {m.imagePreview && (
                    <div className="mb-2 rounded-lg overflow-hidden border border-white/20 bg-slate-900/10">
                      <img
                        src={m.imagePreview}
                        alt="Document envoyé à l'IA"
                        referrerPolicy="no-referrer"
                        className="max-h-44 w-auto object-contain"
                      />
                    </div>
                  )}
                  {m.text}
                </div>
              ))}

              {isLoading && (
                <div className="mr-auto inline-flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#0F766E]">
                  <Loader2 size={14} className="animate-spin" />
                  Analyse en cours...
                </div>
              )}

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-[#B91C1C] rounded-xl px-4 py-3 text-xs font-medium">
                  {errorMsg}
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3.5 bg-white border-t border-slate-200 shrink-0">
              {attachedImage && (
                <div className="mb-2.5 flex items-center gap-2.5 p-2 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] w-fit">
                  <img
                    src={attachedImage.previewUrl}
                    alt={attachedImage.title}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <span className="text-xs font-semibold text-[#0F766E] max-w-[220px] truncate">
                    {attachedImage.title}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    aria-label="Retirer l'image"
                    className="p-1 text-[#0F766E] hover:text-[#0F172A] cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendQuestion();
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Joindre une photo ou un scan de convention à analyser"
                  aria-label="Joindre une image pour l'IA"
                  className="p-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-[#0D9488] cursor-pointer shrink-0"
                >
                  <ImagePlus size={16} />
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Posez n'importe quelle question sur les stages, dossiers ou documents..."
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-[13px] text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0D9488]"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <span>Demander</span>
                  <Send size={13} aria-hidden="true" />
                </button>
              </form>
            </div>
          </section>

          {/* Right: Structured FAQ Answering Where Everything Goes */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-[15px] font-bold text-[#0F172A]">
                Questions fréquentes &amp; Repères rapides
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Chaque fonctionnalité à sa place exacte, sans hésitation.
              </p>
            </div>

            <input
              type="search"
              value={faqSearch}
              onChange={(e) => setFaqSearch(e.target.value)}
              placeholder="Filtrer les réponses (ex: photo, Loi 09-08, signature)..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            />

            <div className="space-y-2.5">
              {filteredFaq.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-lg overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqId(isOpen ? '' : item.id)
                      }
                      className="w-full px-3.5 py-3 text-left flex items-center justify-between gap-2 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <div>
                        <span className="text-[10.5px] font-semibold text-[#2563EB] block">
                          {item.category}
                        </span>
                        <span className="text-xs font-bold text-[#0F172A]">
                          {item.question}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp
                          size={15}
                          className="text-slate-400 shrink-0"
                        />
                      ) : (
                        <ChevronDown
                          size={15}
                          className="text-slate-400 shrink-0"
                        />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-3.5 pb-3.5 pt-1 text-xs text-slate-600 leading-relaxed bg-slate-50/70 border-t border-slate-100">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('photos')}
                className="px-3 py-1.5 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold cursor-pointer"
              >
                Aller à Photos &amp; Médias
              </button>
              <button
                type="button"
                onClick={() => onNavigate('chats')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-semibold cursor-pointer"
              >
                Ouvrir les Discussions
              </button>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-semibold cursor-pointer"
              >
                Voir le Calendrier
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
