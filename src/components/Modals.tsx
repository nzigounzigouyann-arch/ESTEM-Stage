import React, { useRef, useState } from 'react';
import { Camera, Star, Trash2, X } from 'lucide-react';
import { DOSSIER_STATUSES, FILIERES } from '../data/initialData';
import { Dossier, DossierStatus, PhotoItem } from '../types';
import { fileToOptimizedDataUrl } from '../utils/imageHelper';
import { StatusLabel } from './StatusLabel';
import { StudentAvatar } from './StudentAvatar';

interface ProfileModalProps {
  dossier: Dossier | null;
  linkedPhotos: PhotoItem[];
  onClose: () => void;
  onUpdateStatus: (id: string, status: DossierStatus) => void;
  onToggleStar: (id: string) => void;
  onUpdateAvatar: (id: string, photoUrl: string) => void;
  onDeleteDossier: (id: string) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  dossier,
  linkedPhotos,
  onClose,
  onUpdateStatus,
  onToggleStar,
  onUpdateAvatar,
  onDeleteDossier,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!dossier) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { dataUrl } = await fileToOptimizedDataUrl(file, 800);
    onUpdateAvatar(dossier.id, dataUrl);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 bg-[#0F172A]/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Profil Étudiant"
    >
      <div
        className="bg-white rounded-xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0F172A] text-white px-5 py-3.5 flex items-center justify-between border-b-[3px] border-[#2563EB]">
          <strong className="font-display text-sm font-bold">
            Fiche Profil Étudiant
          </strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <StudentAvatar
                  name={dossier.name}
                  initials={dossier.initials}
                  photoUrl={dossier.photoUrl}
                  size="lg"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Changer la photo de profil"
                  aria-label="Changer la photo de profil"
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center border-2 border-white shadow-xs cursor-pointer"
                >
                  <Camera size={11} />
                </button>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  {dossier.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {dossier.filiere} ·{' '}
                  <span className="font-mono-num font-semibold text-slate-700">
                    {dossier.id}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleStar(dossier.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                dossier.starred
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Star
                size={13}
                fill={dossier.starred ? '#2563EB' : 'none'}
                aria-hidden="true"
              />
              {dossier.starred ? 'Prioritaire' : 'Suivre'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
            <div>
              <span className="text-slate-500 block">Email</span>
              <span className="font-semibold text-[#0F172A]">
                {dossier.email}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">WhatsApp / Téléphone</span>
              <span className="font-mono-num font-semibold text-[#0F172A]">
                {dossier.phone}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">
                Entreprise d&apos;accueil
              </span>
              <span className="font-semibold text-[#0F172A]">
                {dossier.entreprise}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Tuteur entreprise</span>
              <span className="font-semibold text-[#0F172A]">
                {dossier.tuteur}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Période de stage</span>
              <span className="font-mono-num font-semibold text-[#0F172A]">
                {dossier.start} → {dossier.end}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block mb-1">Statut actuel</span>
              <StatusLabel status={dossier.status} />
            </div>
          </div>

          {linkedPhotos.length > 0 && (
            <div className="pt-3 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-700 block mb-2">
                Photos &amp; documents associés ({linkedPhotos.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {linkedPhotos.map((ph) => (
                  <img
                    key={ph.id}
                    src={ph.url}
                    alt={ph.title}
                    title={ph.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover border border-slate-200"
                  />
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label
                htmlFor="profile-status-select"
                className="text-xs font-semibold text-slate-600"
              >
                Mettre à jour :
              </label>
              <select
                id="profile-status-select"
                value={dossier.status}
                onChange={(e) =>
                  onUpdateStatus(dossier.id, e.target.value as DossierStatus)
                }
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800"
              >
                {DOSSIER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                onDeleteDossier(dossier.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#B91C1C] text-xs font-semibold cursor-pointer"
            >
              <Trash2 size={13} aria-hidden="true" />
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface NewDossierModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (data: {
    name: string;
    phone: string;
    email: string;
    filiere: string;
    entreprise: string;
    tuteur: string;
    start: string;
    end: string;
    photoUrl?: string;
  }) => void;
}

export const NewDossierModal: React.FC<NewDossierModalProps> = ({
  open,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [filiere, setFiliere] = useState(FILIERES[0]);
  const [entreprise, setEntreprise] = useState('');
  const [tuteur, setTuteur] = useState('');
  const [start, setStart] = useState('2027-02-01');
  const [end, setEnd] = useState('2027-04-30');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [consent, setConsent] = useState(false);

  const photoInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { dataUrl } = await fileToOptimizedDataUrl(file, 800);
    setPhotoUrl(dataUrl);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !consent) return;
    onCreate({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      filiere,
      entreprise: entreprise.trim(),
      tuteur: tuteur.trim(),
      start,
      end,
      photoUrl,
    });
    setName('');
    setPhone('');
    setEmail('');
    setEntreprise('');
    setTuteur('');
    setPhotoUrl(undefined);
    setConsent(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-[#0F172A]/60 flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Nouveau dossier de stage"
    >
      <div
        className="bg-white rounded-xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0F172A] text-white px-5 py-3.5 flex items-center justify-between border-b-[3px] border-[#2563EB]">
          <strong className="font-display text-sm font-bold">
            Nouveau dossier de stage
          </strong>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-3.5 max-h-[80vh] overflow-y-auto"
        >
          {/* Optional Photo Upload right inside New Dossier */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Aperçu étudiant"
                className="w-12 h-12 rounded-full object-cover border-2 border-[#2563EB]"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                <Camera size={18} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#0F172A]">
                Photo de l&apos;étudiant (optionnel)
              </p>
              <p className="text-[11px] text-slate-500">
                Ajoutée aussi automatiquement dans Photos &amp; Médias.
              </p>
            </div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-[#0F172A] cursor-pointer shrink-0"
            >
              {photoUrl ? 'Changer' : 'Ajouter'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                Nom &amp; Prénom *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Amina Tazi"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                WhatsApp / Tél *
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="06 00 00 00 00"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="prenom.nom@estem.ma"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                Filière *
              </label>
              <select
                value={filiere}
                onChange={(e) => setFiliere(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#2563EB]"
              >
                {FILIERES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                Entreprise *
              </label>
              <input
                required
                value={entreprise}
                onChange={(e) => setEntreprise(e.target.value)}
                placeholder="Ex: CDG Capital"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                Tuteur entreprise *
              </label>
              <input
                required
                value={tuteur}
                onChange={(e) => setTuteur(e.target.value)}
                placeholder="Ex: Mme Laila Fassi"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                Date début *
              </label>
              <input
                type="date"
                required
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono-num focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold text-slate-700 mb-1">
                Date fin *
              </label>
              <input
                type="date"
                required
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-mono-num focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 pt-1 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-[#2563EB]"
            />
            <span>
              Consentement Loi 09-08 : données traitées uniquement pour le suivi
              administratif et pédagogique du stage.
            </span>
          </label>

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Créer le dossier &amp; ouvrir le fil
          </button>
        </form>
      </div>
    </div>
  );
};
