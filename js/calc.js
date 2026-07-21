// Calculs métaboliques : BMR (Mifflin-St Jeor), dépense calorique totale, objectif calorique, macros.

export const MULTIPLICATEURS_ACTIVITE = {
  sedentaire: { valeur: 1.2, label: 'Sédentaire (peu ou pas de sport)' },
  leger: { valeur: 1.375, label: 'Légèrement actif (sport 1 à 3x/semaine)' },
  modere: { valeur: 1.55, label: 'Modérément actif (sport 3 à 5x/semaine)' },
  actif: { valeur: 1.725, label: 'Très actif (sport 6 à 7x/semaine)' },
  tres_actif: { valeur: 1.9, label: 'Extrêmement actif (sport intense + travail physique)' },
};

export const OBJECTIFS = {
  prise_de_masse: {
    label: 'Prise de masse',
    facteurCalorique: 1.15,
    proteinesParKg: 1.8,
    ratioLipides: 0.25,
  },
  seche: {
    label: 'Sèche / perte de graisse',
    facteurCalorique: 0.8,
    proteinesParKg: 2.2,
    ratioLipides: 0.25,
  },
  maintien: {
    label: 'Maintien',
    facteurCalorique: 1.0,
    proteinesParKg: 2.0,
    ratioLipides: 0.28,
  },
  recomposition: {
    label: 'Recomposition corporelle',
    facteurCalorique: 0.95,
    proteinesParKg: 2.2,
    ratioLipides: 0.25,
  },
};

export function calculerBMR({ sexe, poidsKg, tailleCm, age }) {
  const base = 10 * poidsKg + 6.25 * tailleCm - 5 * age;
  return Math.round(sexe === 'homme' ? base + 5 : base - 161);
}

export function calculerTDEE(bmr, niveauActivite) {
  const mult = MULTIPLICATEURS_ACTIVITE[niveauActivite]?.valeur ?? 1.2;
  return Math.round(bmr * mult);
}

export function calculerObjectifCalorique(tdee, objectif) {
  const facteur = OBJECTIFS[objectif]?.facteurCalorique ?? 1.0;
  return Math.round(tdee * facteur);
}

export function calculerMacros(calories, poidsKg, objectif) {
  const config = OBJECTIFS[objectif] ?? OBJECTIFS.maintien;

  const proteinesG = Math.round(config.proteinesParKg * poidsKg);
  const proteinesKcal = proteinesG * 4;

  const lipidesKcal = calories * config.ratioLipides;
  const lipidesG = Math.round(lipidesKcal / 9);

  const glucidesKcal = Math.max(0, calories - proteinesKcal - lipidesKcal);
  const glucidesG = Math.round(glucidesKcal / 4);

  return { proteinesG, lipidesG, glucidesG };
}

export function calculerHydratation(poidsKg, niveauActivite) {
  const base = poidsKg * 0.035;
  const bonus = ['actif', 'tres_actif'].includes(niveauActivite) ? 0.5 : 0;
  return Math.round((base + bonus) * 10) / 10; // litres, arrondi à 0.1 L
}

export function calculerIMC(poidsKg, tailleCm) {
  const tailleM = tailleCm / 100;
  return Math.round((poidsKg / (tailleM * tailleM)) * 10) / 10;
}

export function profilNutritionnel(profil) {
  const bmr = calculerBMR(profil);
  const tdee = calculerTDEE(bmr, profil.niveauActivite);
  const objectifCalorique = calculerObjectifCalorique(tdee, profil.objectif);
  const macros = calculerMacros(objectifCalorique, profil.poidsKg, profil.objectif);
  const hydratation = calculerHydratation(profil.poidsKg, profil.niveauActivite);
  const imc = calculerIMC(profil.poidsKg, profil.tailleCm);

  return { bmr, tdee, objectifCalorique, macros, hydratation, imc };
}
