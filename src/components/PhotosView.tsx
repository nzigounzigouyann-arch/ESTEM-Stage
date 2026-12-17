import React, { useRef, useState } from 'react';
import {
  Bot,
  Download,
  ImagePlus,
  Maximize2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Dossier, PhotoCategory, PhotoItem } from '../types';
import { fileToOptimizedDataUrl } from '../utils/imageHelper';

interface PhotosViewProps {
  photos: PhotoItem[];
  dossiers: Dossier[];
  onAddPhoto: (
    item: Omit<PhotoItem, 'id' | 'addedAt'>,
    setAsAvatar: boolean
  ) => void;
  onDeletePhoto: (id: string) => void;
  onAnalyzePhotoWithAI: (photo: PhotoItem) => void;
}

const CATEGORIES: Array<'Toutes' | PhotoCategory> = [
  'Toutes',
  'Étudiant',
  'Convention & Document',
  'Campus & Stage',
];

export const PhotosView: React.FC<PhotosViewProps> = ({
  photos,
  dossiers,
  onAddPhoto,
  onDeletePhoto,
  onAnalyzePhotoWithAI,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filterCat, setFilterCat] = useState<'Toutes' | PhotoCategory>('Toutes');
  const [uploadCat, setUploadCat] = useState<PhotoCategory>('Convention & Document');
  const [uploadDossierId, setUploadDossierId] = useState<string>('');
  const [uploadTitle, setUploadTitle] = useState<string>('');
  const [setAsAvatar, setSetAsAvatar] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoItem | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const { dataUrl } = await fileToOptimizedDataUrl(file);
        const cleanFileName = file.name.replace(/\.[^.]+$/, '');
        onAddPhoto(
          {
            title: uploadTitle.trim() || cleanFileName || 'Photo ajoutée',
            category: uploadCat,
            url: dataUrl,
            dossierId: uploadDossierId || undefined,
          },
          Boolean(uploadDossierId && setAsAvatar)
        );
      }
      setUploadTitle('');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const visiblePhotos = photos.filter((p) =>
    filterCat === 'Toutes' ? true : p.category === filterCat
  );

  const getDossierName = (id?: string) => {
    if (!id) return null;
    const found = dossiers.find((d) => d.id === id);
    return found ? `${found.id} · ${found.name}` : id;
  };

  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-6 bg-[#F8FAFC]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            Photos &amp; Médias — Galerie et Ajout
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Déposez ici les portraits étudiants, scans de conventions signées ou
            photos du campus et associez-les en un clic à un dossier.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
        >
          <ImagePlus size={15} aria-hidden="true" />
          Ajouter des photos
        </button>
      </div>

      {/* Clear Dedicated Upload Panel */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-5 items-stretch">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#2563EB] bg-[#EFF6FF]'
                : 'border-slate-300 bg-slate-50/70 hover:border-[#2563EB] hover:bg-[#EFF6FF]/40'
            }`}
          >
            <div className="w-11 h-11 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-3">
              <Upload size={20} aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-[#0F172A]">
              {isUploading
                ? 'Importation et optimisation en cours...'
                : 'Glissez vos photos ici ou cliquez pour parcourir'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Formats acceptés : JPG, PNG, WEBP · Sélection multiple possible
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
          </div>

          <div className="space-y-3 flex flex-col justify-center">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Titre ou légende (optionnel)
              </label>
              <input
                type="text"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Ex: Convention signée Karim Benali - page 1"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catégorie de classement
                </label>
                <select
                  value={uploadCat}
                  onChange={(e) => setUploadCat(e.target.value as PhotoCategory)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="Convention & Document">
                    Convention &amp; Document
                  </option>
                  <option value="Étudiant">Étudiant</option>
                  <option value="Campus & Stage">Campus &amp; Stage</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Associer à un dossier
                </label>
                <select
                  value={uploadDossierId}
                  onChange={(e) => setUploadDossierId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                >
                  <option value="">Aucun dossier spécifique</option>
                  {dossiers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.id} — {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {uploadDossierId && (
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={setAsAvatar}
                  onChange={(e) => setSetAsAvatar(e.target.checked)}
                  className="accent-[#2563EB]"
                />
                <span>
                  Définir également cette image comme photo de profil de
                  l&apos;étudiant
                </span>
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-lg">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                filterCat === cat
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="font-mono-num text-xs text-slate-500">
          {visiblePhotos.length} photo(s) affichée(s)
        </span>
      </div>

      {/* Photo Grid */}
      {visiblePhotos.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            Aucune photo dans cette catégorie
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Utilisez la zone d&apos;ajout ci-dessus pour importer vos premières
            images.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visiblePhotos.map((photo) => {
            const linkedLabel = getDossierName(photo.dossierId);
            return (
              <article
                key={photo.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-[#2563EB]/60 transition-colors"
              >
                <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden group">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    aria-label={`Agrandir ${photo.title}`}
                    className="absolute top-2.5 right-2.5 p-2 rounded-lg bg-[#0F172A]/75 hover:bg-[#0F172A] text-white opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <Maximize2 size={14} />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500">
                      <span className="font-semibold text-[#1D4ED8]">
                        {photo.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{photo.addedAt}</span>
                    </div>
                    <h3 className="text-[13.5px] font-bold text-[#0F172A] mt-1 leading-snug">
                      {photo.title}
                    </h3>
                    {linkedLabel && (
                      <p className="text-xs text-slate-600 mt-1 font-mono-num">
                        Dossier : {linkedLabel}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onAnalyzePhotoWithAI(photo)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F0FDFA] hover:bg-[#CCFBF1] text-[#0F766E] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Bot size={13} aria-hidden="true" />
                      Analyser avec l&apos;IA
                    </button>

                    <div className="flex items-center gap-1">
                      <a
                        href={photo.url}
                        download={`${photo.title.replace(/\s+/g, '_')}.jpg`}
                        title="Télécharger cette photo"
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
                      >
                        <Download size={14} />
                      </a>
                      {!photo.isDefault && (
                        <button
                          type="button"
                          onClick={() => onDeletePhoto(photo.id)}
                          title="Supprimer cette photo"
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 bg-[#0F172A]/80 flex items-center justify-center z-50 p-4"
          onClick={() => setLightboxPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#0F172A] truncate">
                  {lightboxPhoto.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {lightboxPhoto.category} · {lightboxPhoto.addedAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="bg-slate-950 flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={lightboxPhoto.url}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const target = lightboxPhoto;
                  setLightboxPhoto(null);
                  onAnalyzePhotoWithAI(target);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
              >
                <Bot size={14} aria-hidden="true" />
                Analyser cette image avec Gemini IA
              </button>
              <a
                href={lightboxPhoto.url}
                download={`${lightboxPhoto.title.replace(/\s+/g, '_')}.jpg`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-[#0F172A] text-xs font-semibold"
              >
                <Download size={14} aria-hidden="true" />
                Télécharger
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
