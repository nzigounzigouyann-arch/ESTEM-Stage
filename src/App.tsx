import { useEffect, useState } from 'react';
import { AssistantView } from './components/AssistantView';
import { CalendarView } from './components/CalendarView';
import { EstemInfoView } from './components/EstemInfoView';
import { Header } from './components/Header';
import { InboxView } from './components/InboxView';
import { KpisView } from './components/KpisView';
import { NewDossierModal, ProfileModal } from './components/Modals';
import { PhotosView } from './components/PhotosView';
import { Sidebar } from './components/Sidebar';
import {
  INITIAL_DOSSIERS,
  INITIAL_EVENTS,
  INITIAL_PHOTOS,
} from './data/initialData';
import {
  CalendarEvent,
  Dossier,
  DossierStatus,
  InboxFilter,
  NavView,
  PhotoItem,
} from './types';

const DOSSIERS_STORAGE_KEY = 'estem_stages_dossiers_v3';
const EVENTS_STORAGE_KEY = 'estem_stages_events_v2';
const PHOTOS_STORAGE_KEY = 'estem_stages_photos_v2';

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function getNextDossierId(dossiers: Dossier[]): string {
  const maxNum = dossiers.reduce((max, d) => {
    const match = d.id.match(/\d+$/);
    const num = match ? parseInt(match[0], 10) : 0;
    return Math.max(max, num);
  }, 0);
  return `STG-${String(maxNum + 1).padStart(3, '0')}`;
}

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function App() {
  const [dossiers, setDossiers] = useState<Dossier[]>(() =>
    loadStored(DOSSIERS_STORAGE_KEY, INITIAL_DOSSIERS)
  );
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    loadStored(EVENTS_STORAGE_KEY, INITIAL_EVENTS)
  );
  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    loadStored(PHOTOS_STORAGE_KEY, INITIAL_PHOTOS)
  );

  const [activeView, setActiveView] = useState<NavView>('chats');
  const [inboxFilter, setInboxFilter] = useState<InboxFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(
    () => dossiers[0]?.id ?? null
  );

  const [profileId, setProfileId] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [preloadedPhotoForAI, setPreloadedPhotoForAI] =
    useState<PhotoItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(DOSSIERS_STORAGE_KEY, JSON.stringify(dossiers));
    } catch {
      // Ignore storage quota errors
    }
  }, [dossiers]);

  useEffect(() => {
    try {
      localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
    } catch {
      // Ignore storage quota errors
    }
  }, [events]);

  useEffect(() => {
    try {
      localStorage.setItem(PHOTOS_STORAGE_KEY, JSON.stringify(photos));
    } catch {
      // Ignore storage quota errors
    }
  }, [photos]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const handleNavigate = (view: NavView, filter?: InboxFilter) => {
    setActiveView(view);
    if (filter) {
      setInboxFilter(filter);
    }
  };

  const handleSendMessage = (
    id: string,
    text: string,
    attachment?: { url: string; name: string }
  ) => {
    const now = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setDossiers((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              time: now,
              messages: [
                ...d.messages,
                {
                  id: `msg-${Date.now()}`,
                  from: 'admin',
                  time: now,
                  text,
                  attachmentUrl: attachment?.url,
                  attachmentName: attachment?.name,
                },
              ],
            }
          : d
      )
    );

    if (attachment) {
      const todayLabel = new Date().toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      setPhotos((prev) => [
        {
          id: `ph-${Date.now()}`,
          title: attachment.name || `Pièce jointe (${id})`,
          category: 'Convention & Document',
          url: attachment.url,
          dossierId: id,
          addedAt: todayLabel,
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateStatus = (id: string, status: DossierStatus) => {
    setDossiers((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              issueNote: status === 'Convention signée' ? '' : d.issueNote,
            }
          : d
      )
    );
    showToast(`Statut mis à jour : ${status}`);
  };

  const handleToggleStar = (id: string) => {
    setDossiers((prev) =>
      prev.map((d) => (d.id === id ? { ...d, starred: !d.starred } : d))
    );
  };

  const handleUpdateAvatar = (id: string, photoUrl: string) => {
    setDossiers((prev) =>
      prev.map((d) => (d.id === id ? { ...d, photoUrl } : d))
    );
    showToast('Photo de profil mise à jour');
  };

  const handleAddPhoto = (
    item: Omit<PhotoItem, 'id' | 'addedAt'>,
    setAsAvatar: boolean
  ) => {
    const todayLabel = new Date().toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const created: PhotoItem = {
      ...item,
      id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      addedAt: todayLabel,
    };
    setPhotos((prev) => [created, ...prev]);

    if (setAsAvatar && item.dossierId) {
      setDossiers((prev) =>
        prev.map((d) =>
          d.id === item.dossierId ? { ...d, photoUrl: item.url } : d
        )
      );
    }
    showToast('Photo ajoutée à la galerie');
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    showToast('Photo supprimée');
  };

  const handleCreateDossier = (data: {
    name: string;
    phone: string;
    email: string;
    filiere: string;
    entreprise: string;
    tuteur: string;
    start: string;
    end: string;
    photoUrl?: string;
  }) => {
    const now = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const id = getNextDossierId(dossiers);
    const created: Dossier = {
      id,
      name: data.name,
      initials: getInitials(data.name) || 'ET',
      photoUrl: data.photoUrl,
      phone: data.phone,
      email: data.email,
      filiere: data.filiere,
      entreprise: data.entreprise,
      tuteur: data.tuteur,
      start: data.start,
      end: data.end,
      status: 'À vérifier',
      time: now,
      starred: false,
      issueNote: 'Nouveau dossier à vérifier',
      issueDate: '2026-12-17',
      messages: [
        {
          id: `msg-${Date.now()}`,
          from: 'student',
          time: now,
          text: 'Nouvelle demande déposée (Consentement Loi 09-08 validé).',
        },
      ],
    };

    setDossiers((prev) => [created, ...prev]);

    if (data.photoUrl) {
      const todayLabel = new Date().toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      setPhotos((prev) => [
        {
          id: `ph-${Date.now()}`,
          title: `Photo profil — ${data.name} (${data.filiere})`,
          category: 'Étudiant',
          url: data.photoUrl!,
          dossierId: id,
          addedAt: todayLabel,
        },
        ...prev,
      ]);
    }

    setSelectedId(id);
    setActiveView('chats');
    setInboxFilter('ALL');
    setStatusFilter('ALL');
    showToast(`Dossier ${id} créé`);
  };

  const handleDeleteDossier = (id: string) => {
    setDossiers((prev) => {
      const next = prev.filter((d) => d.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
    showToast(`Dossier ${id} supprimé`);
  };

  const handleResetDemo = () => {
    setDossiers(INITIAL_DOSSIERS);
    setEvents(INITIAL_EVENTS);
    setPhotos(INITIAL_PHOTOS);
    setSelectedId(INITIAL_DOSSIERS[0].id);
    setStatusFilter('ALL');
    setInboxFilter('ALL');
    setSearchQuery('');
    showToast('Données de démonstration réinitialisées');
  };

  const handleAddEvent = (ev: Omit<CalendarEvent, 'id'>) => {
    const newEv: CalendarEvent = {
      ...ev,
      id: `ev-${Date.now()}`,
    };
    setEvents((prev) => [...prev, newEv]);
    showToast('Événement ajouté au calendrier');
  };

  const handleDeleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    showToast('Événement supprimé');
  };

  const handleExportCSV = () => {
    const rows = [
      [
        'ID',
        'Nom',
        'Email',
        'Téléphone',
        'Filière',
        'Entreprise',
        'Tuteur',
        'Début',
        'Fin',
        'Statut',
      ],
      ...dossiers.map((d) => [
        d.id,
        d.name,
        d.email,
        d.phone,
        d.filiere,
        d.entreprise,
        d.tuteur,
        d.start,
        d.end,
        d.status,
      ]),
    ];

    const csvContent =
      '\uFEFF' +
      rows
        .map((r) =>
          r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Guichet_Stages_ESTEM.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Export CSV téléchargé');
  };

  const counts = {
    all: dossiers.length,
    starred: dossiers.filter((d) => d.starred).length,
    incomplete: dossiers.filter((d) => d.status === 'Dossier incomplet').length,
    photos: photos.length,
  };

  const profileDossier = dossiers.find((d) => d.id === profileId) ?? null;
  const linkedProfilePhotos = profileDossier
    ? photos.filter((p) => p.dossierId === profileDossier.id)
    : [];

  const handleUpdateDossierField = (
    id: string,
    patch: Partial<
      Pick<
        Dossier,
        'entreprise' | 'tuteur' | 'status' | 'issueNote' | 'start' | 'end'
      >
    >
  ) => {
    setDossiers((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...patch } : d))
    );
  };

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] overflow-hidden">
      <Header
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (activeView !== 'chats') setActiveView('chats');
        }}
        onExportCSV={handleExportCSV}
        onOpenAssistant={() => setActiveView('assistant')}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeView={activeView}
          inboxFilter={inboxFilter}
          counts={counts}
          onNavigate={handleNavigate}
          onOpenNewModal={() => setIsNewModalOpen(true)}
        />

        <main className="flex-1 flex overflow-hidden">
          {activeView === 'chats' && (
            <InboxView
              dossiers={dossiers}
              selectedId={selectedId}
              inboxFilter={inboxFilter}
              statusFilter={statusFilter}
              searchQuery={searchQuery}
              onStatusFilterChange={setStatusFilter}
              onSelectDossier={setSelectedId}
              onSendMessage={handleSendMessage}
              onUpdateStatus={handleUpdateStatus}
              onToggleStar={handleToggleStar}
              onOpenProfile={(id) => setProfileId(id)}
              onResetDemo={handleResetDemo}
              onOpenNewModal={() => setIsNewModalOpen(true)}
              onNotify={showToast}
            />
          )}

          {activeView === 'photos' && (
            <PhotosView
              photos={photos}
              dossiers={dossiers}
              onAddPhoto={handleAddPhoto}
              onDeletePhoto={handleDeletePhoto}
              onAnalyzePhotoWithAI={(photo) => {
                setPreloadedPhotoForAI(photo);
                setActiveView('assistant');
              }}
            />
          )}

          {activeView === 'assistant' && (
            <AssistantView
              dossiers={dossiers}
              preloadedPhoto={preloadedPhotoForAI}
              onClearPreloadedPhoto={() => setPreloadedPhotoForAI(null)}
              onNavigate={(view) => setActiveView(view)}
            />
          )}

          {activeView === 'calendar' && (
            <CalendarView
              events={events}
              dossiers={dossiers}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
              onOpenDossier={(id) => {
                setSelectedId(id);
                setActiveView('chats');
              }}
            />
          )}

          {activeView === 'kpis' && (
            <KpisView
              dossiers={dossiers}
              onExportCSV={handleExportCSV}
              onSelectDossier={(id) => {
                setSelectedId(id);
                setActiveView('chats');
              }}
              onUpdateDossierField={handleUpdateDossierField}
              onOpenNewModal={() => setIsNewModalOpen(true)}
            />
          )}

          {activeView === 'estem' && <EstemInfoView />}
        </main>
      </div>

      <ProfileModal
        dossier={profileDossier}
        linkedPhotos={linkedProfilePhotos}
        onClose={() => setProfileId(null)}
        onUpdateStatus={handleUpdateStatus}
        onToggleStar={handleToggleStar}
        onUpdateAvatar={handleUpdateAvatar}
        onDeleteDossier={handleDeleteDossier}
      />

      <NewDossierModal
        open={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onCreate={handleCreateDossier}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 bg-[#0F172A] text-white px-4 py-2.5 rounded-lg text-xs font-semibold shadow-lg border-b-2 border-[#2563EB] z-50"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
