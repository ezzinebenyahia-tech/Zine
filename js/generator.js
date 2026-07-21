import { trameProgramme, GROUPES_UTILISATEUR } from './data/splits.js';
import { exercicesDisponibles } from './data/exercises.js';

const SCHEMAS = {
  prise_de_masse: {
    compound: { series: 4, reps: '6-10', repos: '90-120s' },
    isolation: { series: 3, reps: '10-12', repos: '60-90s' },
  },
  seche: {
    compound: { series: 3, reps: '10-12', repos: '60-75s' },
    isolation: { series: 3, reps: '12-15', repos: '45-60s' },
  },
  maintien: {
    compound: { series: 3, reps: '8-12', repos: '75-90s' },
    isolation: { series: 3, reps: '10-12', repos: '60s' },
  },
  recomposition: {
    compound: { series: 4, reps: '8-10', repos: '90s' },
    isolation: { series: 3, reps: '10-12', repos: '60s' },
  },
};

const CAP_EXERCICES_PAR_JOUR = { debutant: 6, intermediaire: 8, avance: 10 };

function musclesPrioritaires(groupesPrioritaires) {
  const set = new Set();
  (groupesPrioritaires || []).forEach((cle) => {
    const groupe = GROUPES_UTILISATEUR[cle];
    if (groupe) groupe.muscles.forEach((m) => set.add(m));
  });
  return set;
}

function ajusterSeriesSelonNiveau(series, niveau, prioritaire) {
  let s = series;
  if (niveau === 'debutant') s = Math.max(2, s - 1);
  if (niveau === 'avance' && prioritaire) s += 1;
  return s;
}

function choisirExercice(muscle, equipement, type, dejaUtilises, exclureIds = new Set()) {
  const options = exercicesDisponibles(muscle, equipement).filter((e) => e.type === type);
  const disponibles = options.filter((e) => !exclureIds.has(e.id));
  if (disponibles.length === 0) return null;
  const nonUtilises = disponibles.filter((e) => !dejaUtilises.has(e.id));
  const choix = (nonUtilises.length > 0 ? nonUtilises : disponibles)[0];
  dejaUtilises.add(choix.id);
  exclureIds.add(choix.id);
  return choix;
}

function construireExercice(def, objectif, niveau, prioritaire) {
  const schema = SCHEMAS[objectif][def.type];
  return {
    id: def.id,
    nom: def.nom,
    muscle: def.muscle,
    type: def.type,
    series: ajusterSeriesSelonNiveau(schema.series, niveau, prioritaire),
    reps: schema.reps,
    repos: schema.repos,
    prioritaire,
  };
}

function genererExercicesJour(jour, profil, prioritaires, utilisesParMuscle) {
  const { equipement, objectif, niveau } = profil;
  const exercices = [];
  const idsJour = new Set();

  jour.muscles.forEach((muscle) => {
    const estPrioritaire = prioritaires.has(muscle);
    const dejaUtilises = utilisesParMuscle.get(muscle) || new Set();
    utilisesParMuscle.set(muscle, dejaUtilises);

    const inclureCompound = jour.accent === 'compound' || !exercicesDisponibles(muscle, equipement).some((e) => e.type === 'isolation');
    if (inclureCompound) {
      const compound = choisirExercice(muscle, equipement, 'compound', dejaUtilises, idsJour);
      if (compound) exercices.push(construireExercice(compound, objectif, niveau, estPrioritaire));
    }

    const isolation = choisirExercice(muscle, equipement, 'isolation', dejaUtilises, idsJour);
    if (isolation) exercices.push(construireExercice(isolation, objectif, niveau, estPrioritaire));

    if (estPrioritaire) {
      const isolationBonus = choisirExercice(muscle, equipement, 'isolation', dejaUtilises, idsJour);
      if (isolationBonus) exercices.push(construireExercice(isolationBonus, objectif, niveau, true));
    }

    if (!exercices.some((e) => e.muscle === muscle)) {
      // Aucun exercice trouvé pour ce muscle avec cet équipement : on retente sans filtre de type
      const secours = choisirExercice(muscle, equipement, 'compound', dejaUtilises, idsJour) || choisirExercice(muscle, equipement, 'isolation', dejaUtilises, idsJour);
      if (secours) exercices.push(construireExercice(secours, objectif, niveau, estPrioritaire));
    }
  });

  return exercices;
}

function plafonnerExercices(exercices, niveau) {
  const cap = CAP_EXERCICES_PAR_JOUR[niveau] ?? 8;
  if (exercices.length <= cap) return exercices;

  const tries = [...exercices].sort((a, b) => {
    if (a.prioritaire !== b.prioritaire) return a.prioritaire ? -1 : 1;
    if (a.type !== b.type) return a.type === 'compound' ? -1 : 1;
    return 0;
  });
  return tries.slice(0, cap);
}

function boosterFrequencePrioritaires(semaine, prioritaires, profil, utilisesParMuscle) {
  const { equipement, joursParSemaine, objectif, niveau } = profil;
  if (joursParSemaine < 3) return;

  const objectifFrequence = Math.min(2, joursParSemaine);

  prioritaires.forEach((muscle) => {
    const joursAvecMuscle = semaine.filter((j) => j.exercices.some((e) => e.muscle === muscle));
    if (joursAvecMuscle.length >= objectifFrequence) return;

    const candidats = semaine
      .filter((j) => !j.exercices.some((e) => e.muscle === muscle))
      .sort((a, b) => a.exercices.length - b.exercices.length);

    for (const jour of candidats) {
      if (joursAvecMuscle.length >= objectifFrequence) break;
      const cap = CAP_EXERCICES_PAR_JOUR[niveau] ?? 8;
      if (jour.exercices.length >= cap) continue;

      const dejaUtilises = utilisesParMuscle.get(muscle) || new Set();
      utilisesParMuscle.set(muscle, dejaUtilises);
      const idsJour = new Set(jour.exercices.map((e) => e.id).filter(Boolean));
      const bonus = choisirExercice(muscle, equipement, 'isolation', dejaUtilises, idsJour) || choisirExercice(muscle, equipement, 'compound', dejaUtilises, idsJour);
      if (bonus) {
        jour.exercices.push(construireExercice(bonus, objectif, niveau, true));
        joursAvecMuscle.push(jour);
      }
    }
  });
}

export function genererProgramme(profil) {
  const trame = trameProgramme(profil.joursParSemaine);
  const prioritaires = musclesPrioritaires(profil.groupesPrioritaires);
  const utilisesParMuscle = new Map();

  const semaine = trame.map((jour) => ({
    nom: jour.nom,
    accent: jour.accent,
    exercices: plafonnerExercices(genererExercicesJour(jour, profil, prioritaires, utilisesParMuscle), profil.niveau),
  }));

  boosterFrequencePrioritaires(semaine, prioritaires, profil, utilisesParMuscle);

  return { semaine };
}

export function genererConseils(profil) {
  const conseils = [];

  conseils.push('Bois régulièrement de l\'eau tout au long de la journée, surtout autour de tes séances.');
  conseils.push('Vise 7 à 9h de sommeil par nuit : c\'est pendant le repos que le muscle se construit et récupère.');

  if (profil.objectif === 'prise_de_masse') {
    conseils.push('Surplus calorique modéré : pèse-toi 1x/semaine, ajuste les calories si tu prends plus de 0,5 kg/semaine (pour limiter le gras superflu).');
    conseils.push('Priorise la surcharge progressive : essaie d\'augmenter le poids ou les répétitions à chaque séance.');
  } else if (profil.objectif === 'seche') {
    conseils.push('Garde les protéines élevées à chaque repas pour préserver ta masse musculaire en déficit.');
    conseils.push('Ajoute 2 à 3 séances de cardio (marche rapide, vélo, LISS/HIIT) par semaine en plus du programme pour accélérer la perte de gras.');
  } else if (profil.objectif === 'maintien') {
    conseils.push('Garde une routine stable : les calories de maintien servent à consolider tes acquis, pas de restriction inutile.');
  } else if (profil.objectif === 'recomposition') {
    conseils.push('La recomposition est lente : sois patient, la balance ne bougera pas beaucoup mais ta composition corporelle changera.');
  }

  if (profil.niveau === 'debutant') {
    conseils.push('Concentre-toi sur la technique avant la charge. N\'hésite pas à filmer tes séries pour vérifier ton exécution.');
  } else if (profil.niveau === 'avance') {
    conseils.push('Pense à programmer une semaine de décharge (volume/intensité réduits) toutes les 6 à 8 semaines.');
  }

  if (profil.equipement === 'poids_du_corps') {
    conseils.push('Sans matériel, joue sur les tempos lents, les pauses et les variantes unilatérales pour continuer à progresser.');
  }

  return conseils;
}
