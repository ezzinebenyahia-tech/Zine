import { profilNutritionnel } from './calc.js';
import { genererProgramme, genererConseils } from './generator.js';

const TOTAL_ETAPES = 6;

const LABELS_MUSCLES = {
  pecs: 'Pectoraux',
  dos: 'Dos',
  epaules: 'Épaules',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quadriceps: 'Quadriceps',
  ischios: 'Ischios',
  fessiers: 'Fessiers',
  mollets: 'Mollets',
  abdos: 'Abdominaux',
};

const LABELS_ACCENT = {
  compound: 'Séance principale',
  accessoire: 'Séance accessoire',
};

const MAX_PRIORITAIRES = 3;

let etapeActuelle = 1;

const form = document.getElementById('wizard-form');
const steps = Array.from(document.querySelectorAll('.step'));
const progressBar = document.getElementById('progress-bar');
const stepIndicator = document.getElementById('step-indicator');
const btnPrecedent = document.getElementById('btn-precedent');
const btnSuivant = document.getElementById('btn-suivant');
const btnGenerer = document.getElementById('btn-generer');
const wizardSection = document.getElementById('wizard');
const resultatsSection = document.getElementById('resultats');
const joursOutput = document.getElementById('jours-output');
const prioriteErreur = document.getElementById('priorite-erreur');

function majAffichageEtape() {
  steps.forEach((step) => {
    step.classList.toggle('active', Number(step.dataset.step) === etapeActuelle);
  });
  progressBar.style.width = `${(etapeActuelle / TOTAL_ETAPES) * 100}%`;
  stepIndicator.textContent = `Étape ${etapeActuelle} / ${TOTAL_ETAPES}`;
  btnPrecedent.disabled = etapeActuelle === 1;
  btnSuivant.hidden = etapeActuelle === TOTAL_ETAPES;
  btnGenerer.hidden = etapeActuelle !== TOTAL_ETAPES;
}

function etapeEstValide(step) {
  const requis = step.querySelectorAll('[required]');
  for (const champ of requis) {
    if (!champ.reportValidity()) return false;
  }
  return true;
}

btnSuivant.addEventListener('click', () => {
  const stepActuelle = steps[etapeActuelle - 1];
  if (!etapeEstValide(stepActuelle)) return;
  etapeActuelle = Math.min(TOTAL_ETAPES, etapeActuelle + 1);
  majAffichageEtape();
  wizardSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

btnPrecedent.addEventListener('click', () => {
  etapeActuelle = Math.max(1, etapeActuelle - 1);
  majAffichageEtape();
});

const rangeJours = form.querySelector('input[name="joursParSemaine"]');
rangeJours.addEventListener('input', () => {
  joursOutput.textContent = `${rangeJours.value} jours / semaine`;
});

const cochesPrioritaires = form.querySelectorAll('input[name="groupesPrioritaires"]');
cochesPrioritaires.forEach((champ) => {
  champ.addEventListener('change', () => {
    const cochees = Array.from(cochesPrioritaires).filter((c) => c.checked);
    if (cochees.length > MAX_PRIORITAIRES) {
      champ.checked = false;
      prioriteErreur.hidden = false;
    } else {
      prioriteErreur.hidden = true;
    }
  });
});

btnGenerer.addEventListener('click', () => {
  const stepActuelle = steps[etapeActuelle - 1];
  if (!etapeEstValide(stepActuelle)) return;

  const profil = lireProfil();
  const nutrition = profilNutritionnel(profil);
  const programme = genererProgramme(profil);
  const conseils = genererConseils(profil);

  afficherResultats(nutrition, programme, conseils);

  wizardSection.hidden = true;
  resultatsSection.hidden = false;
  resultatsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.getElementById('btn-recommencer').addEventListener('click', () => {
  form.reset();
  etapeActuelle = 1;
  majAffichageEtape();
  joursOutput.textContent = '4 jours / semaine';
  resultatsSection.hidden = true;
  wizardSection.hidden = false;
  wizardSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

function lireProfil() {
  const fd = new FormData(form);
  return {
    sexe: fd.get('sexe'),
    age: Number(fd.get('age')),
    poidsKg: Number(fd.get('poidsKg')),
    tailleCm: Number(fd.get('tailleCm')),
    niveauActivite: fd.get('niveauActivite'),
    objectif: fd.get('objectif'),
    niveau: fd.get('niveau'),
    joursParSemaine: Number(fd.get('joursParSemaine')),
    equipement: fd.get('equipement'),
    groupesPrioritaires: fd.getAll('groupesPrioritaires'),
  };
}

function afficherResultats(nutrition, programme, conseils) {
  document.getElementById('stat-calories').textContent = nutrition.objectifCalorique;
  document.getElementById('stat-proteines').textContent = nutrition.macros.proteinesG;
  document.getElementById('stat-glucides').textContent = nutrition.macros.glucidesG;
  document.getElementById('stat-lipides').textContent = nutrition.macros.lipidesG;

  document.getElementById('detail-metabolisme').textContent =
    `Métabolisme de base : ${nutrition.bmr} kcal · Dépense totale (TDEE) : ${nutrition.tdee} kcal · IMC : ${nutrition.imc}`;
  document.getElementById('detail-hydratation').textContent =
    `Hydratation conseillée : environ ${nutrition.hydratation} L par jour`;

  const listeConseils = document.getElementById('liste-conseils');
  listeConseils.replaceChildren();
  conseils.forEach((conseil) => {
    const li = document.createElement('li');
    li.textContent = conseil;
    listeConseils.appendChild(li);
  });

  const container = document.getElementById('programme-semaine');
  container.replaceChildren();

  programme.semaine.forEach((jour) => {
    container.appendChild(construireCarteJour(jour));
  });
}

function construireCarteJour(jour) {
  const carte = document.createElement('article');
  carte.className = 'jour-card';

  const header = document.createElement('div');
  header.className = 'jour-header';

  const titre = document.createElement('h4');
  titre.textContent = jour.nom;

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = LABELS_ACCENT[jour.accent] ?? '';

  header.append(titre, badge);
  carte.appendChild(header);

  const table = document.createElement('table');
  table.className = 'exercices';

  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>Exercice</th><th>Groupe</th><th>Séries</th><th>Reps</th><th>Repos</th></tr>';
  table.appendChild(thead);

  const tbody = document.createElement('tbody');
  jour.exercices.forEach((ex) => {
    const tr = document.createElement('tr');

    const tdNom = document.createElement('td');
    tdNom.textContent = ex.nom;
    if (ex.prioritaire) {
      const tag = document.createElement('span');
      tag.className = 'tag-prioritaire';
      tag.textContent = 'priorité';
      tdNom.appendChild(tag);
    }

    const tdMuscle = document.createElement('td');
    tdMuscle.textContent = LABELS_MUSCLES[ex.muscle] ?? ex.muscle;

    const tdSeries = document.createElement('td');
    tdSeries.textContent = ex.series;

    const tdReps = document.createElement('td');
    tdReps.textContent = ex.reps;

    const tdRepos = document.createElement('td');
    tdRepos.textContent = ex.repos;

    tr.append(tdNom, tdMuscle, tdSeries, tdReps, tdRepos);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  carte.appendChild(table);

  return carte;
}

majAffichageEtape();
