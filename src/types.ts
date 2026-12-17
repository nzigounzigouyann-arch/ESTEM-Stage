export type DossierStatus =
  | 'À vérifier'
  | 'Dossier incomplet'
  | 'En signature école'
  | 'En signature entreprise'
  | 'Convention signée';

export interface ChatMessage {
  id: string;
  from: 'student' | 'admin';
  time: string;
  text: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

export interface Dossier {
  id: string;
  name: string;
  initials: string;
  photoUrl?: string;
  phone: string;
  email: string;
  filiere: string;
  entreprise: string;
  tuteur: string;
  start: string;
  end: string;
  status: DossierStatus;
  time: string;
  starred: boolean;
  issueNote?: string;
  issueDate?: string; // Format YYYY-MM-DD for pedagogical calendar tracking
  messages: ChatMessage[];
}

export type PhotoCategory = 'Étudiant' | 'Convention & Document' | 'Campus & Stage';

export interface PhotoItem {
  id: string;
  title: string;
  category: PhotoCategory;
  url: string;
  dossierId?: string;
  addedAt: string;
  isDefault?: boolean;
}

export type EventType = 'perm' | 'sign' | 'custom';

export interface CalendarEvent {
  id: string;
  year: number;
  month: number;
  day: number;
  time: string;
  title: string;
  place: string;
  type: EventType;
}

export interface DossierAudit {
  verdict: string;
  pointsForts: string[];
  manquants: string[];
  prochaineAction: string;
}

export type NavView = 'chats' | 'photos' | 'assistant' | 'calendar' | 'kpis' | 'estem';
export type InboxFilter = 'ALL' | 'STAR' | 'INC';
