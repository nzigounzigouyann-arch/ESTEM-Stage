import React from 'react';
import { CAMPUS_IMAGE_URL, WORKSPACE_IMAGE_URL } from '../data/initialData';

export const EstemInfoView: React.FC = () => {
  return (
    <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-6 bg-[#F8FAFC]">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A]">
          ESTEM Casablanca — Informations essentielles
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          École Supérieure en Ingénierie de l&apos;Information, Télécommunications,
          Management &amp; Génie Civil · Fondée en 1994
        </p>
      </div>

      {/* Campus & Internship Photography Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
            <img
              src={CAMPUS_IMAGE_URL}
              alt="Campus ESTEM Casablanca Gauthier"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Campus ESTEM Casablanca — Quartier Gauthier
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              4-6 Rue Moussa Bnou Nouceir, Bd Moulay Youssef, 20060 Casablanca
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
            <img
              src={WORKSPACE_IMAGE_URL}
              alt="Accompagnement stages et conventions en entreprise"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Accompagnement Carrières &amp; Conventions Entreprises
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Insertion professionnelle &gt; 90 % · Réseau de partenaires nationaux
              et internationaux
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-[15px] font-bold text-[#1D4ED8] mb-3">
            ESTEM Engineering
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-slate-700 leading-relaxed">
            <li>Génie Informatique, Data Science &amp; Intelligence Artificielle</li>
            <li>Cybersécurité &amp; Infrastructures Réseaux</li>
            <li>Génie Civil &amp; Génie Industriel</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-[15px] font-bold text-[#1D4ED8] mb-3">
            ESTEM Business School
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-slate-700 leading-relaxed">
            <li>Licence &amp; Master en Sciences de Gestion &amp; Management</li>
            <li>Finance, Banque &amp; Assurance</li>
            <li>Comptabilité-Contrôle-Audit (CCA)</li>
            <li>Marketing Digital &amp; Droit des Affaires</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-[15px] font-bold text-[#0F766E] mb-3">
            ESTEM Prépas (CPGE) &amp; Partenariats
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-[13px] text-slate-700 leading-relaxed">
            <li>Classes Préparatoires Scientifiques (MP / PSI)</li>
            <li>Classes Préparatoires Économiques (ECG / ECT)</li>
            <li>Préparation aux concours CNC &amp; grandes écoles françaises</li>
            <li>Partenariats académiques : Lyon 3, Le Mans Université, ISA BTP</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="text-[15px] font-bold text-[#0F766E] mb-3">
            Coordonnées &amp; Guichet Stages
          </h3>
          <ul className="space-y-2 text-[13px] text-slate-700 leading-relaxed">
            <li>
              <strong className="text-[#0F172A]">Adresse :</strong> 4-6 Rue Moussa
              Bnou Nouceir, Bd Moulay Youssef, Quartier Gauthier, 20060
              Casablanca
            </li>
            <li>
              <strong className="text-[#0F172A]">Téléphone :</strong>{' '}
              <span className="font-mono-num">+212 (0) 5 22 26 02 60</span>
            </li>
            <li>
              <strong className="text-[#0F172A]">Statut :</strong> Établissement
              reconnu par l&apos;État · Insertion professionnelle &gt; 90 %
            </li>
            <li>
              <strong className="text-[#0F172A]">Conformité :</strong> Traitement
              des dossiers conforme à la Loi 09-08 (CNDP)
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
