// Trames d'entraînement hebdomadaires par nombre de jours disponibles.
// Chaque jour: { nom, muscles: [...], accent: 'compound' | 'accessoire' }
// 'accent' influence le choix des exercices (compounds lourds vs travail d'isolation/pompe).

export const TRAMES = {
  2: [
    { nom: 'Full Body A', muscles: ['quadriceps', 'pecs', 'dos', 'epaules', 'abdos'], accent: 'compound' },
    { nom: 'Full Body B', muscles: ['ischios', 'fessiers', 'dos', 'pecs', 'biceps', 'triceps'], accent: 'compound' },
  ],
  3: [
    { nom: 'Full Body A', muscles: ['quadriceps', 'pecs', 'dos', 'epaules', 'abdos'], accent: 'compound' },
    { nom: 'Full Body B', muscles: ['ischios', 'fessiers', 'dos', 'pecs', 'biceps', 'triceps'], accent: 'compound' },
    { nom: 'Full Body C', muscles: ['quadriceps', 'epaules', 'dos', 'pecs', 'mollets', 'abdos'], accent: 'accessoire' },
  ],
  4: [
    { nom: 'Haut du corps A', muscles: ['pecs', 'dos', 'epaules', 'biceps', 'triceps'], accent: 'compound' },
    { nom: 'Bas du corps A', muscles: ['quadriceps', 'ischios', 'fessiers', 'mollets', 'abdos'], accent: 'compound' },
    { nom: 'Haut du corps B', muscles: ['pecs', 'dos', 'epaules', 'biceps', 'triceps'], accent: 'accessoire' },
    { nom: 'Bas du corps B', muscles: ['quadriceps', 'ischios', 'fessiers', 'mollets', 'abdos'], accent: 'accessoire' },
  ],
  5: [
    { nom: 'Push (pecs/épaules/triceps)', muscles: ['pecs', 'epaules', 'triceps'], accent: 'compound' },
    { nom: 'Pull (dos/biceps)', muscles: ['dos', 'biceps', 'abdos'], accent: 'compound' },
    { nom: 'Legs (jambes)', muscles: ['quadriceps', 'ischios', 'fessiers', 'mollets'], accent: 'compound' },
    { nom: 'Haut du corps (accessoire)', muscles: ['epaules', 'biceps', 'triceps', 'abdos'], accent: 'accessoire' },
    { nom: 'Bas du corps (accessoire)', muscles: ['quadriceps', 'ischios', 'fessiers', 'abdos'], accent: 'accessoire' },
  ],
  6: [
    { nom: 'Push A', muscles: ['pecs', 'epaules', 'triceps'], accent: 'compound' },
    { nom: 'Pull A', muscles: ['dos', 'biceps'], accent: 'compound' },
    { nom: 'Legs A', muscles: ['quadriceps', 'ischios', 'fessiers', 'mollets'], accent: 'compound' },
    { nom: 'Push B', muscles: ['pecs', 'epaules', 'triceps', 'abdos'], accent: 'accessoire' },
    { nom: 'Pull B', muscles: ['dos', 'biceps', 'abdos'], accent: 'accessoire' },
    { nom: 'Legs B', muscles: ['quadriceps', 'ischios', 'fessiers', 'mollets'], accent: 'accessoire' },
  ],
};

// Regroupements affichés à l'utilisateur -> muscles réels
export const GROUPES_UTILISATEUR = {
  pecs: { label: 'Pectoraux', muscles: ['pecs'] },
  dos: { label: 'Dos', muscles: ['dos'] },
  epaules: { label: 'Épaules', muscles: ['epaules'] },
  bras: { label: 'Bras (biceps/triceps)', muscles: ['biceps', 'triceps'] },
  jambes: { label: 'Jambes', muscles: ['quadriceps', 'ischios', 'fessiers', 'mollets'] },
  abdos: { label: 'Abdominaux', muscles: ['abdos'] },
};

export function trameProgramme(joursParSemaine) {
  const jours = Math.min(6, Math.max(2, joursParSemaine));
  return TRAMES[jours];
}
