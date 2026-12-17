import { CalendarEvent, Dossier, DossierStatus, PhotoItem } from '../types';

export const CAMPUS_IMAGE_URL =
  '/src/assets/images/campus_estem_gauthier_1797520235165.jpg';
export const WORKSPACE_IMAGE_URL =
  '/src/assets/images/internship_workspace_casablanca_1797520236472.jpg';

export const DOSSIER_STATUSES: DossierStatus[] = [
  'À vérifier',
  'Dossier incomplet',
  'En signature école',
  'En signature entreprise',
  'Convention signée',
];

export const FILIERES = [
  'L3 Sciences de Gestion',
  'L3 CCA',
  'Master Management & Finance',
  'Génie Informatique / IA',
  'Cybersécurité',
  'Génie Civil / Industriel',
];

export const MONTHS_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

export const WEEKDAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const TODAY_YEAR = 2026;
export const TODAY_MONTH = 11; // Décembre (0-indexed)
export const TODAY_DAY = 17; // Jeudi 17 décembre 2026

export const INITIAL_DOSSIERS: Dossier[] = [
  {
    id: 'STG-001',
    name: 'Karim Benali',
    initials: 'KB',
    photoUrl: '/src/assets/images/student_karim_benali_1797520235898.jpg',
    phone: '06 12 34 56 78',
    email: 'k.benali@estem.ma',
    filiere: 'L3 Sciences de Gestion',
    entreprise: 'GMGF Casablanca',
    tuteur: 'M. Rachid Tazi',
    start: '2027-02-01',
    end: '2027-03-31',
    status: 'Convention signée',
    time: '11:15',
    starred: true,
    issueNote: '',
    messages: [
      {
        id: 'm-1',
        from: 'student',
        time: '09:42',
        text: 'Bonjour, je dépose ma demande de convention pour GMGF Casablanca.',
      },
      {
        id: 'm-2',
        from: 'admin',
        time: '11:15',
        text: 'Bien reçu Karim. Dossier complet, la convention est signée et disponible au guichet.',
      },
    ],
  },
  {
    id: 'STG-002',
    name: 'Salma Mansouri',
    initials: 'SM',
    photoUrl: '/src/assets/images/student_salma_mansouri_1797520235817.jpg',
    phone: '06 23 45 67 89',
    email: 's.mansouri@estem.ma',
    filiere: 'L3 CCA',
    entreprise: 'Maroc Telecom',
    tuteur: 'Mme Nadia Idrissi',
    start: '2027-02-15',
    end: '2027-04-15',
    status: 'En signature école',
    time: '10:05',
    starred: true,
    issueNote: 'En attente de signature de la direction pédagogique',
    issueDate: '2026-12-18',
    messages: [
      {
        id: 'm-3',
        from: 'student',
        time: '09:10',
        text: 'Bonjour, voici les informations du tuteur RH pour Maroc Telecom.',
      },
      {
        id: 'm-4',
        from: 'admin',
        time: '10:05',
        text: 'Parfait ! Dossier transmis à la direction pédagogique pour signature.',
      },
    ],
  },
  {
    id: 'STG-003',
    name: 'Mehdi Alaoui',
    initials: 'MA',
    photoUrl: '/src/assets/images/student_mehdi_alaoui_1797520235282.jpg',
    phone: '06 34 56 78 90',
    email: 'm.alaoui@estem.ma',
    filiere: 'Génie Informatique / IA',
    entreprise: 'À compléter',
    tuteur: 'Manquant',
    start: '2027-03-01',
    end: '2027-05-30',
    status: 'Dossier incomplet',
    time: '16:30',
    starred: false,
    issueNote: "Document entreprise et coordonnées du tuteur manquants",
    issueDate: '2026-12-17',
    messages: [
      {
        id: 'm-5',
        from: 'admin',
        time: '16:30',
        text: "Bonjour Mehdi, il manque le nom exact de l'entreprise et l'e-mail du tuteur.",
      },
    ],
  },
  {
    id: 'STG-004',
    name: 'Yasmine El Amrani',
    initials: 'YA',
    photoUrl: '/src/assets/images/student_yasmine_amrani_1797520237972.jpg',
    phone: '06 45 67 89 12',
    email: 'y.elamrani@estem.ma',
    filiere: 'Master Management & Finance',
    entreprise: 'Attijariwafa Bank',
    tuteur: 'M. Tariq Chraibi',
    start: '2027-02-08',
    end: '2027-05-08',
    status: 'En signature entreprise',
    time: '14:20',
    starred: false,
    issueNote: 'Copie contresignée par Attijariwafa Bank non encore déposée',
    issueDate: '2026-12-18',
    messages: [
      {
        id: 'm-6',
        from: 'student',
        time: '13:50',
        text: "La direction ESTEM a signé mon exemplaire, je l'ai remis au service RH d'Attijariwafa.",
      },
      {
        id: 'm-7',
        from: 'admin',
        time: '14:20',
        text: 'Très bien Yasmine, pense à nous déposer la copie contresignée dès réception.',
      },
    ],
  },
  {
    id: 'STG-005',
    name: 'Omar Berrada',
    initials: 'OB',
    phone: '06 56 78 90 23',
    email: 'o.berrada@estem.ma',
    filiere: 'Cybersécurité',
    entreprise: 'OCP Solutions',
    tuteur: 'Mme Hind Bennani',
    start: '2027-03-01',
    end: '2027-06-30',
    status: 'À vérifier',
    time: '08:55',
    starred: false,
    issueNote: 'Attestation de stage et fiche PFE à vérifier',
    issueDate: '2026-12-17',
    messages: [
      {
        id: 'm-8',
        from: 'student',
        time: '08:55',
        text: 'Bonjour, je viens de soumettre mon dossier PFE pour OCP Solutions.',
      },
    ],
  },
];

export const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'ph-campus',
    title: 'Campus ESTEM Casablanca — Quartier Gauthier',
    category: 'Campus & Stage',
    url: CAMPUS_IMAGE_URL,
    addedAt: '17 déc. 2026',
    isDefault: true,
  },
  {
    id: 'ph-workspace',
    title: 'Session de suivi & conventions en entreprise — Casablanca',
    category: 'Campus & Stage',
    url: WORKSPACE_IMAGE_URL,
    addedAt: '17 déc. 2026',
    isDefault: true,
  },
  {
    id: 'ph-karim',
    title: 'Photo profil — Karim Benali (L3 Gestion)',
    category: 'Étudiant',
    url: '/src/assets/images/student_karim_benali_1797520235898.jpg',
    dossierId: 'STG-001',
    addedAt: '17 déc. 2026',
    isDefault: true,
  },
  {
    id: 'ph-salma',
    title: 'Photo profil — Salma Mansouri (L3 CCA)',
    category: 'Étudiant',
    url: '/src/assets/images/student_salma_mansouri_1797520235817.jpg',
    dossierId: 'STG-002',
    addedAt: '17 déc. 2026',
    isDefault: true,
  },
  {
    id: 'ph-mehdi',
    title: 'Photo profil — Mehdi Alaoui (Génie Info / IA)',
    category: 'Étudiant',
    url: '/src/assets/images/student_mehdi_alaoui_1797520235282.jpg',
    dossierId: 'STG-003',
    addedAt: '17 déc. 2026',
    isDefault: true,
  },
  {
    id: 'ph-yasmine',
    title: 'Photo profil — Yasmine El Amrani (Master Finance)',
    category: 'Étudiant',
    url: '/src/assets/images/student_yasmine_amrani_1797520237972.jpg',
    dossierId: 'STG-004',
    addedAt: '17 déc. 2026',
    isDefault: true,
  },
];

export const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'ev-1',
    year: 2026,
    month: 11,
    day: 17,
    time: '14:00',
    title: 'Permanence Guichet Stages',
    place: 'Campus Gauthier — Bureau 12',
    type: 'perm',
  },
  {
    id: 'ev-2',
    year: 2026,
    month: 11,
    day: 18,
    time: '11:00',
    title: 'Point Signatures Direction',
    place: 'Administration ESTEM',
    type: 'sign',
  },
  {
    id: 'ev-3',
    year: 2026,
    month: 11,
    day: 21,
    time: '10:30',
    title: 'Relance dossier Mehdi Alaoui',
    place: 'Suivi pédagogique',
    type: 'custom',
  },
  {
    id: 'ev-4',
    year: 2026,
    month: 11,
    day: 22,
    time: '14:00',
    title: 'Permanence Guichet Stages',
    place: 'Campus Gauthier — Bureau 12',
    type: 'perm',
  },
  {
    id: 'ev-5',
    year: 2026,
    month: 11,
    day: 29,
    time: '15:00',
    title: 'Bilan Pilote & Clôture Conventions',
    place: 'Direction Pédagogique',
    type: 'sign',
  },
];

export const FAQ_GUIDE_ITEMS = [
  {
    id: 'faq-1',
    category: 'Dossiers & Création',
    question: 'Où créer un nouveau dossier de stage et comment est généré son identifiant ?',
    answer:
      'Cliquez sur le bouton « Nouveau dossier » en haut de la barre latérale gauche. Remplissez les champs demandés et validez : un identifiant unique (ex. STG-006) est créé automatiquement.',
  },
  {
    id: 'faq-2',
    category: 'Photos & Documents',
    question: 'Où ajouter des photos d’étudiants, de conventions signées ou du campus ?',
    answer:
      'Utilisez l’onglet « Photos & Médias » dans le menu gauche pour importer une ou plusieurs photos et les associer directement à un dossier.',
  },
  {
    id: 'faq-3',
    category: 'Intelligence Artificielle',
    question: 'Comment utiliser l’IA dans les discussions et l’analyse de documents ?',
    answer:
      'Dans chaque discussion, utilisez « Rédiger avec l’IA » ou « Audit IA ». Dans « Assistant IA & FAQ », posez toute question ou importez une photo de document pour analyse.',
  },
  {
    id: 'faq-4',
    category: 'Calendrier pédagogique',
    question: 'Comment consulter les personnes ayant un souci de document sur le calendrier ?',
    answer:
      'Ouvrez l’onglet « Calendrier ». Cliquez sur n’importe quel jour pour afficher le programme pédagogique du jour et la liste des personnes rencontrant un blocage ou un document manquant.',
  },
  {
    id: 'faq-5',
    category: 'Tableau de bord',
    question: 'Comment modifier rapidement les dossiers dans le tableau de bord ?',
    answer:
      'Le « Tableau de bord » fonctionne comme une feuille Excel : modifiez directement le statut ou les champs d’un dossier en ligne, filtrez par colonne et exportez en CSV.',
  },
  {
    id: 'faq-6',
    category: 'Guichet & Contacts',
    question: 'Où se trouve le Guichet Stages ESTEM Casablanca ?',
    answer:
      'Campus ESTEM Casablanca — 4-6 Rue Moussa Bnou Nouceir, Bd Moulay Youssef, Quartier Gauthier, 20060 Casablanca. Téléphone : +212 (0) 5 22 26 02 60.',
  },
];
