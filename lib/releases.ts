// Sorties Grok copiées depuis la maquette (data.js), vérifiées le 13/12/2026.
// Chaque entrée a une source. Pas de source, pas d'entrée.

export type ReleaseType = "majeure" | "mineure" | "variante";

export type Release = {
  id: string;
  name: string;
  short: string;
  date: string;
  type: ReleaseType;
  summary: string;
  source: string;
  sourceLabel: string;
  note?: string;
  tag?: string;
  provisoire?: boolean;
  provisoireLabel?: string;
};

export type NextRelease = {
  name: string;
  label: string;
  text: string;
  source: string;
  sourceLabel: string;
};

function sourced<T extends { source: string; sourceLabel: string; name?: string; id?: string }>(
  rows: readonly T[],
): readonly T[] {
  for (const row of rows) {
    if (!row.source || !row.sourceLabel) {
      throw new Error(`Missing source: ${row.id ?? row.name ?? "?"}`);
    }
  }
  return rows;
}

export const RELEASES: readonly Release[] = sourced([
  {
    "id": "grok-1",
    "name": "Grok-1",
    "short": "1",
    "date": "2023-11-03",
    "type": "majeure",
    "summary": "Annonce de Grok en bêta, avec la connaissance en temps réel via X.",
    "source": "https://x.ai/news/grok",
    "sourceLabel": "xAI · Announcing Grok"
  },
  {
    "id": "grok-1-5",
    "name": "Grok-1.5",
    "short": "1.5",
    "date": "2024-03-28",
    "type": "majeure",
    "summary": "Contexte long de 128k tokens et meilleur raisonnement, pour les premiers testeurs sur X.",
    "source": "https://x.ai/news/grok-1.5",
    "sourceLabel": "xAI · Announcing Grok-1.5"
  },
  {
    "id": "grok-1-5v",
    "name": "Grok-1.5V",
    "short": "1.5V",
    "date": "2024-04-12",
    "type": "variante",
    "summary": "Aperçu du premier modèle vision (documents, schémas, photos). Jamais sorti publiquement.",
    "tag": "aperçu · jamais sorti",
    "source": "https://x.ai/news/grok-1.5v",
    "sourceLabel": "xAI · Grok-1.5 Vision Preview"
  },
  {
    "id": "grok-2",
    "name": "Grok-2",
    "short": "2",
    "date": "2024-08-13",
    "type": "majeure",
    "summary": "Sortie en bêta sur X, avec génération d'images annoncée plus tard dans le mois.",
    "source": "https://x.ai/news/grok-2",
    "sourceLabel": "xAI · Grok-2 Beta Release"
  },
  {
    "id": "grok-2-mini",
    "name": "Grok-2 mini",
    "short": "2m",
    "date": "2024-08-13",
    "type": "variante",
    "summary": "Petit frère de Grok-2, compromis entre vitesse et qualité, sorti en bêta le même jour.",
    "source": "https://x.ai/news/grok-2",
    "sourceLabel": "xAI · Grok-2 Beta Release"
  },
  {
    "id": "grok-3",
    "name": "Grok 3",
    "short": "3",
    "date": "2025-02-19",
    "type": "majeure",
    "summary": "Bêta entraînée sur Colossus, avec le mode Think et DeepSearch.",
    "note": "La page officielle est datée du 19 févr. 2025 ; certaines sources citent le 17.",
    "source": "https://x.ai/news/grok-3",
    "sourceLabel": "xAI · Grok 3 Beta"
  },
  {
    "id": "grok-3-mini",
    "name": "Grok 3 mini",
    "short": "3m",
    "date": "2025-02-19",
    "type": "variante",
    "summary": "Version plus légère et rapide de Grok 3, sortie en même temps, avec le raisonnement.",
    "source": "https://en.wikipedia.org/wiki/Grok_(chatbot)",
    "sourceLabel": "Wikipedia · Grok (chatbot)"
  },
  {
    "id": "grok-4",
    "name": "Grok 4",
    "short": "4",
    "date": "2025-07-09",
    "type": "majeure",
    "summary": "Utilisation native d'outils et recherche temps réel, pour SuperGrok, Premium+ et l'API.",
    "source": "https://x.ai/news/grok-4",
    "sourceLabel": "xAI · Grok 4"
  },
  {
    "id": "grok-4-heavy",
    "name": "Grok 4 Heavy",
    "short": "4H",
    "date": "2025-07-09",
    "type": "variante",
    "summary": "Version multi-agents de Grok 4, réservée au nouvel abonnement SuperGrok Heavy.",
    "source": "https://x.ai/news/grok-4",
    "sourceLabel": "xAI · Grok 4"
  },
  {
    "id": "grok-code-fast-1",
    "name": "Grok Code Fast 1",
    "short": "CF1",
    "date": "2025-08-28",
    "type": "variante",
    "summary": "Modèle de code rapide et économique, pensé pour le code agentique.",
    "source": "https://x.ai/news/grok-code-fast-1",
    "sourceLabel": "xAI · Grok Code Fast 1"
  },
  {
    "id": "grok-4-fast",
    "name": "Grok 4 Fast",
    "short": "4F",
    "date": "2025-09-19",
    "type": "variante",
    "summary": "Raisonnement à moindre coût, fenêtre de contexte jusqu'à 2M tokens.",
    "source": "https://x.ai/news/grok-4-fast",
    "sourceLabel": "xAI · Grok 4 Fast"
  },
  {
    "id": "grok-4-1",
    "name": "Grok 4.1",
    "short": "4.1",
    "date": "2025-11-17",
    "type": "mineure",
    "summary": "Déployé sur grok.com, X et mobile, centré sur le style et moins d'erreurs.",
    "source": "https://x.ai/news/grok-4-1",
    "sourceLabel": "xAI · Grok 4.1"
  },
  {
    "id": "grok-4-1-fast",
    "name": "Grok 4.1 Fast",
    "short": "4.1F",
    "date": "2025-11-19",
    "type": "variante",
    "summary": "Version rapide pour l'appel d'outils et les agents, avec l'Agent Tools API.",
    "source": "https://x.ai/news/grok-4-1-fast",
    "sourceLabel": "xAI · Grok 4.1 Fast"
  },
  {
    "id": "grok-4-20",
    "name": "Grok 4.20",
    "short": "4.20",
    "date": "2026-03-10",
    "type": "mineure",
    "summary": "Disponible sur l'API avec sa version multi-agent. Bêta publique annoncée par Musk le 17 févr. 2026.",
    "source": "https://docs.x.ai/docs/release-notes",
    "sourceLabel": "SpaceXSI Docs · Release notes"
  },
  {
    "id": "grok-4-3",
    "name": "Grok 4.3",
    "short": "4.3",
    "date": "2026-04-30",
    "type": "mineure",
    "summary": "Ouvert à tous via l'API, 1M tokens de contexte, prix réduit. Bêta dès le 17 avril.",
    "provisoire": true,
    "provisoireLabel": "date provisoire",
    "note": "Pas d'annonce officielle datée : 30 avril selon la presse (VentureBeat, 1er mai), bêta le 17 avril.",
    "source": "https://venturebeat.com/ai/xai-launches-grok-4-3-at-an-aggressively-low-price-and-a-new-fast-powerful-voice-cloning-suite",
    "sourceLabel": "VentureBeat · Grok 4.3"
  },
  {
    "id": "grok-build-0-1",
    "name": "Grok Build 0.1",
    "short": "B0.1",
    "date": "2026-05-19",
    "type": "variante",
    "summary": "Modèle de code derrière Grok Build, en accès anticipé sur l'API. Retiré le 19 nov. 2026.",
    "source": "https://docs.x.ai/docs/release-notes",
    "sourceLabel": "SpaceXSI Docs · Release notes"
  },
  {
    "id": "grok-4-5",
    "name": "Grok 4.5",
    "short": "4.5",
    "date": "2026-07-08",
    "type": "mineure",
    "summary": "Orienté code, agents et travail intellectuel, 500k tokens, premier modèle co-développé avec Cursor.",
    "note": "Date des release notes ; la page d'annonce x.ai est datée du 16 juil. 2026.",
    "source": "https://docs.x.ai/docs/release-notes",
    "sourceLabel": "SpaceXSI Docs · Release notes"
  },
  {
    "id": "grok-4-6",
    "name": "Grok 4.6",
    "short": "4.6",
    "date": "2026-08-12",
    "type": "mineure",
    "summary": "Modèle phare pour le code et le travail intellectuel, 500k tokens, quatre niveaux d'effort.",
    "source": "https://x.ai/news/grok-4-6",
    "sourceLabel": "xAI · Introducing Grok 4.6"
  },
  {
    "id": "grok-4-7",
    "name": "Grok 4.7",
    "short": "4.7",
    "date": "2026-09-21",
    "type": "mineure",
    "summary": "Amélioration nette par rapport à Grok 4.6, au même prix et à la même vitesse.",
    "source": "https://x.ai/news/grok-4-7",
    "sourceLabel": "xAI · Introducing Grok 4.7"
  }
] as Release[]);

export const NEXT_RELEASES: readonly NextRelease[] = sourced([
  {
    "name": "Grok 4.8",
    "label": "rumeur",
    "text": "Pas encore sorti au 12 déc. 2026 : aucune fiche, aucun identifiant API. Musk a parlé d'un test limité chez certains utilisateurs de Grok Bot et de « plusieurs variantes en bêta » (19 nov.).",
    "source": "https://news.sulat.com/2026/12/07/grok-4-8/",
    "sourceLabel": "Sulat · Grok 4.8"
  },
  {
    "name": "Grok 4.9",
    "label": "rumeur",
    "text": "Cité par Musk sur X le 14 sept. 2026 comme venant après 4.8. Aucune date.",
    "source": "https://frontierdot.com/blog/grok-model-release-timeline/",
    "sourceLabel": "FrontierDot · Timeline"
  },
  {
    "name": "Grok 5",
    "label": "provisoire",
    "text": "Officiellement « en cours d'entraînement ». Aucune date de sortie publiée.",
    "source": "https://techpilot.ai/grok-5/",
    "sourceLabel": "TechPilot · Grok 5"
  }
] as NextRelease[]);
