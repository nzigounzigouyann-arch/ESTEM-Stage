import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '12mb' }));

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message:
        'Clé API Gemini invalide ou manquante. Vérifiez votre clé dans Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Quota Gemini temporairement atteint. Réessayez dans quelques instants ou vérifiez votre forfait dans Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: `Erreur du service IA : ${raw}`,
  };
}

const ESTEM_SYSTEM_INSTRUCTION = `Tu es l'assistant IA officiel de la plateforme ESTEM Stages (ESTEM Casablanca, 4-6 Rue Moussa Bnou Nouceir, Bd Moulay Youssef, Quartier Gauthier).
Tu aides les étudiants, les tuteurs et l'administration du Guichet Stages avec une précision exemplaire, un ton professionnel, clair, chaleureux et bienveillant en français.
Règles métier ESTEM Stages :
- Statuts possibles d'un dossier : "À vérifier", "Dossier incomplet", "En signature école", "En signature entreprise", "Convention signée".
- Conformité obligatoire : Loi 09-08 (CNDP Maroc) sur la protection des données personnelles.
- Écoles ESTEM : ESTEM Engineering (Génie Informatique, Data Science & IA, Cybersécurité, Génie Civil, Génie Industriel), ESTEM Business School (Sciences de Gestion, Finance/Banque/Assurance, CCA, Marketing Digital, Droit des Affaires), ESTEM Prépas (CPGE MP/PSI, ECG/ECT).
- Coordonnées : +212 (0) 5 22 26 02 60 · estem.ma · Campus Gauthier, Casablanca.
- Onglets de la plateforme : "Discussions" (messagerie & dossiers), "Photos & Médias" (ajout et galerie des photos/documents), "Calendrier" (permanences et échéances), "Tableau KPIs" (indicateurs & export CSV), "Assistant IA & FAQ" (questions et analyses), "ESTEM" (informations campus).
Réponds de manière structurée, concise et directement exploitable. Si on te fournit un contexte de dossiers ou une image, appuie-toi précisément dessus.`;

app.post('/api/ai/chat', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Clé GEMINI_API_KEY non configurée sur le serveur. Configurez-la dans Settings > Secrets.',
    });
    return;
  }

  try {
    const { message, history, dossiersSummary, image } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'assistant'; text: string }>;
      dossiersSummary?: string;
      image?: { mimeType: string; data: string };
    };

    if (!message?.trim() && !image?.data) {
      res.status(400).json({ error: 'Un message ou une image est requis.' });
      return;
    }

    const contextBlock = dossiersSummary
      ? `\n\n[Contexte actuel des dossiers dans la plateforme]\n${dossiersSummary}`
      : '';

    const historyText =
      Array.isArray(history) && history.length > 0
        ? history
            .slice(-8)
            .map((h) => `${h.role === 'user' ? 'Utilisateur' : 'Assistant'} : ${h.text}`)
            .join('\n') + '\n\n'
        : '';

    const promptText = `${historyText}Question actuelle : ${message?.trim() || 'Analyse cette image dans le cadre d’un dossier de stage ESTEM.'}`;

    const input = image?.data
      ? [
          {
            type: 'image' as const,
            mime_type: image.mimeType || 'image/jpeg',
            data: image.data,
          },
          {
            type: 'text' as const,
            text: promptText,
          },
        ]
      : promptText;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input,
      system_instruction: `${ESTEM_SYSTEM_INSTRUCTION}${contextBlock}`,
      store: false,
    });

    res.json({
      reply: interaction.output_text || 'Aucune réponse générée.',
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/draft-reply', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Clé GEMINI_API_KEY non configurée sur le serveur. Configurez-la dans Settings > Secrets.',
    });
    return;
  }

  try {
    const { dossier, intent } = req.body as {
      dossier?: {
        id: string;
        name: string;
        filiere: string;
        entreprise: string;
        tuteur: string;
        start: string;
        end: string;
        status: string;
        messages: Array<{ from: string; text: string; time: string }>;
      };
      intent?: string;
    };

    if (!dossier) {
      res.status(400).json({ error: 'Dossier manquant.' });
      return;
    }

    const recentMsgs = (dossier.messages || [])
      .slice(-5)
      .map((m) => `[${m.from === 'admin' ? 'Guichet' : dossier.name} ${m.time}] ${m.text}`)
      .join('\n');

    const prompt = `Rédige un message court, poli et prêt à envoyer (style WhatsApp professionnel ESTEM, 2 à 4 phrases max, sans objet d'email ni guillemets superflus) pour l'étudiant suivant :
- ID : ${dossier.id}
- Nom : ${dossier.name}
- Filière : ${dossier.filiere}
- Entreprise : ${dossier.entreprise}
- Tuteur : ${dossier.tuteur}
- Période : ${dossier.start} au ${dossier.end}
- Statut actuel : ${dossier.status}
- Intention demandée : ${intent || 'Réponse adaptée au statut actuel et aux derniers messages'}

Derniers échanges :
${recentMsgs || 'Aucun message précédent.'}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction: ESTEM_SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    res.json({
      draft: (interaction.output_text || '').trim(),
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/ai/audit-dossier', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Clé GEMINI_API_KEY non configurée sur le serveur. Configurez-la dans Settings > Secrets.',
    });
    return;
  }

  try {
    const { dossier } = req.body as {
      dossier?: {
        id: string;
        name: string;
        phone: string;
        email: string;
        filiere: string;
        entreprise: string;
        tuteur: string;
        start: string;
        end: string;
        status: string;
        photoUrl?: string;
        messages: Array<{ from: string; text: string }>;
      };
    };

    if (!dossier) {
      res.status(400).json({ error: 'Dossier manquant.' });
      return;
    }

    const prompt = `Analyse ce dossier de stage ESTEM et renvoie un audit structuré en français :
- ID : ${dossier.id}
- Étudiant : ${dossier.name}
- Email : ${dossier.email}
- Tél : ${dossier.phone}
- Filière : ${dossier.filiere}
- Entreprise : ${dossier.entreprise}
- Tuteur : ${dossier.tuteur}
- Dates : ${dossier.start} -> ${dossier.end}
- Statut : ${dossier.status}
- Photo profil présente : ${dossier.photoUrl ? 'Oui' : 'Non'}
- Nombre d'échanges : ${dossier.messages?.length ?? 0}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction: ESTEM_SYSTEM_INSTRUCTION,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            verdict: {
              type: 'string',
              description: 'Synthèse courte (1 phrase) de la conformité du dossier.',
            },
            pointsForts: {
              type: 'array',
              items: { type: 'string' },
              description: 'Éléments déjà validés dans le dossier.',
            },
            manquants: {
              type: 'array',
              items: { type: 'string' },
              description: 'Éléments manquants ou à vérifier.',
            },
            prochaineAction: {
              type: 'string',
              description: 'Action concrète recommandée pour le gestionnaire.',
            },
          },
          required: ['verdict', 'pointsForts', 'manquants', 'prochaineAction'],
        },
      },
    });

    const jsonText = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(jsonText);
    res.json({ audit: parsed });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(__dirname, 'dist'));

  if (isProd) {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ESTEM Stages server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
