// Base de données d'exercices.
// muscle: pecs | dos | epaules | biceps | triceps | quadriceps | ischios | fessiers | mollets | abdos
// type: compound | isolation
// equipement: sous-ensemble de ['salle', 'maison', 'poids_du_corps']

export const EXERCICES = [
  // PECS
  { id: 'developpe_couche_barre', nom: 'Développé couché barre', muscle: 'pecs', type: 'compound', equipement: ['salle'] },
  { id: 'developpe_couche_haltere', nom: 'Développé couché haltères', muscle: 'pecs', type: 'compound', equipement: ['salle', 'maison'] },
  { id: 'developpe_incline_haltere', nom: 'Développé incliné haltères', muscle: 'pecs', type: 'compound', equipement: ['salle', 'maison'] },
  { id: 'dips', nom: 'Dips (pecs)', muscle: 'pecs', type: 'compound', equipement: ['salle', 'poids_du_corps'] },
  { id: 'pompes', nom: 'Pompes', muscle: 'pecs', type: 'compound', equipement: ['salle', 'maison', 'poids_du_corps'] },
  { id: 'pompes_lestees', nom: 'Pompes lestées / pieds surélevés', muscle: 'pecs', type: 'compound', equipement: ['maison', 'poids_du_corps'] },
  { id: 'ecarte_couche', nom: 'Écarté couché haltères', muscle: 'pecs', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'pec_deck', nom: 'Pec deck / écarté machine', muscle: 'pecs', type: 'isolation', equipement: ['salle'] },
  { id: 'poulie_vis_a_vis', nom: 'Poulie vis-à-vis (crossover)', muscle: 'pecs', type: 'isolation', equipement: ['salle'] },

  // DOS
  { id: 'traction', nom: 'Tractions', muscle: 'dos', type: 'compound', equipement: ['salle', 'poids_du_corps'] },
  { id: 'tirage_vertical', nom: 'Tirage vertical poulie', muscle: 'dos', type: 'compound', equipement: ['salle'] },
  { id: 'rowing_barre', nom: 'Rowing barre', muscle: 'dos', type: 'compound', equipement: ['salle'] },
  { id: 'rowing_haltere', nom: 'Rowing haltère unilatéral', muscle: 'dos', type: 'compound', equipement: ['salle', 'maison'] },
  { id: 'tirage_horizontal', nom: 'Tirage horizontal poulie basse', muscle: 'dos', type: 'compound', equipement: ['salle'] },
  { id: 'souleve_terre', nom: 'Soulevé de terre', muscle: 'dos', type: 'compound', equipement: ['salle'] },
  { id: 'rowing_elastique', nom: 'Rowing élastique', muscle: 'dos', type: 'compound', equipement: ['maison', 'poids_du_corps'] },
  { id: 'superman', nom: 'Superman (lombaires)', muscle: 'dos', type: 'isolation', equipement: ['maison', 'poids_du_corps'] },
  { id: 'pull_over', nom: 'Pull-over haltère', muscle: 'dos', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'face_pull', nom: 'Face pull', muscle: 'dos', type: 'isolation', equipement: ['salle'] },

  // ÉPAULES
  { id: 'developpe_militaire', nom: 'Développé militaire barre', muscle: 'epaules', type: 'compound', equipement: ['salle'] },
  { id: 'developpe_epaule_haltere', nom: 'Développé épaules haltères', muscle: 'epaules', type: 'compound', equipement: ['salle', 'maison'] },
  { id: 'pike_pushup', nom: 'Pike push-up', muscle: 'epaules', type: 'compound', equipement: ['maison', 'poids_du_corps'] },
  { id: 'elevation_laterale', nom: 'Élévations latérales', muscle: 'epaules', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'elevation_frontale', nom: 'Élévations frontales', muscle: 'epaules', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'oiseau', nom: 'Oiseau (deltoïde postérieur)', muscle: 'epaules', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'elevation_laterale_elastique', nom: 'Élévations latérales élastique', muscle: 'epaules', type: 'isolation', equipement: ['maison', 'poids_du_corps'] },

  // BICEPS
  { id: 'curl_barre', nom: 'Curl barre', muscle: 'biceps', type: 'isolation', equipement: ['salle'] },
  { id: 'curl_haltere', nom: 'Curl haltères', muscle: 'biceps', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'curl_marteau', nom: 'Curl marteau', muscle: 'biceps', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'curl_pupitre', nom: 'Curl pupitre (Larry Scott)', muscle: 'biceps', type: 'isolation', equipement: ['salle'] },
  { id: 'curl_elastique', nom: 'Curl élastique', muscle: 'biceps', type: 'isolation', equipement: ['maison', 'poids_du_corps'] },
  { id: 'tractions_supination', nom: 'Tractions en supination', muscle: 'biceps', type: 'compound', equipement: ['salle', 'poids_du_corps'] },

  // TRICEPS
  { id: 'developpe_serre', nom: 'Développé couché prise serrée', muscle: 'triceps', type: 'compound', equipement: ['salle'] },
  { id: 'dips_triceps', nom: 'Dips prise serrée (triceps)', muscle: 'triceps', type: 'compound', equipement: ['salle', 'poids_du_corps'] },
  { id: 'pompes_diamant', nom: 'Pompes diamant', muscle: 'triceps', type: 'compound', equipement: ['maison', 'poids_du_corps'] },
  { id: 'extension_poulie', nom: 'Extension triceps à la poulie', muscle: 'triceps', type: 'isolation', equipement: ['salle'] },
  { id: 'extension_nuque', nom: 'Extension triceps nuque haltère', muscle: 'triceps', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'kickback', nom: 'Kickback triceps', muscle: 'triceps', type: 'isolation', equipement: ['salle', 'maison'] },

  // QUADRICEPS
  { id: 'squat_barre', nom: 'Squat barre', muscle: 'quadriceps', type: 'compound', equipement: ['salle'] },
  { id: 'presse_cuisses', nom: 'Presse à cuisses', muscle: 'quadriceps', type: 'compound', equipement: ['salle'] },
  { id: 'fentes', nom: 'Fentes marchées', muscle: 'quadriceps', type: 'compound', equipement: ['salle', 'maison', 'poids_du_corps'] },
  { id: 'squat_gobelet', nom: 'Squat gobelet haltère', muscle: 'quadriceps', type: 'compound', equipement: ['maison'] },
  { id: 'squat_bulgare', nom: 'Squat bulgare', muscle: 'quadriceps', type: 'compound', equipement: ['salle', 'maison', 'poids_du_corps'] },
  { id: 'squat_poids_du_corps', nom: 'Squat au poids du corps', muscle: 'quadriceps', type: 'compound', equipement: ['poids_du_corps'] },
  { id: 'leg_extension', nom: 'Leg extension', muscle: 'quadriceps', type: 'isolation', equipement: ['salle'] },
  { id: 'chair_squat_saute', nom: 'Squats sautés', muscle: 'quadriceps', type: 'compound', equipement: ['maison', 'poids_du_corps'] },

  // ISCHIOS
  { id: 'souleve_terre_jambes_tendues', nom: 'Soulevé de terre jambes tendues', muscle: 'ischios', type: 'compound', equipement: ['salle', 'maison'] },
  { id: 'leg_curl', nom: 'Leg curl', muscle: 'ischios', type: 'isolation', equipement: ['salle'] },
  { id: 'good_morning', nom: 'Good morning', muscle: 'ischios', type: 'compound', equipement: ['salle'] },
  { id: 'hip_thrust', nom: 'Hip thrust (ischios/fessiers)', muscle: 'ischios', type: 'compound', equipement: ['salle', 'maison'] },
  { id: 'nordic_curl', nom: 'Nordic curl assisté', muscle: 'ischios', type: 'isolation', equipement: ['poids_du_corps'] },

  // FESSIERS
  { id: 'hip_thrust_barre', nom: 'Hip thrust barre', muscle: 'fessiers', type: 'compound', equipement: ['salle'] },
  { id: 'fentes_arriere', nom: 'Fentes arrière', muscle: 'fessiers', type: 'compound', equipement: ['salle', 'maison', 'poids_du_corps'] },
  { id: 'abduction_hanche', nom: 'Abduction de hanche', muscle: 'fessiers', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'pont_fessier', nom: 'Pont fessier au sol', muscle: 'fessiers', type: 'isolation', equipement: ['maison', 'poids_du_corps'] },
  { id: 'donkey_kick', nom: 'Donkey kick', muscle: 'fessiers', type: 'isolation', equipement: ['maison', 'poids_du_corps'] },

  // MOLLETS
  { id: 'mollets_debout', nom: 'Mollets debout (machine/barre)', muscle: 'mollets', type: 'isolation', equipement: ['salle'] },
  { id: 'mollets_haltere', nom: 'Mollets debout haltères', muscle: 'mollets', type: 'isolation', equipement: ['salle', 'maison'] },
  { id: 'mollets_poids_du_corps', nom: 'Montées sur pointe de pieds', muscle: 'mollets', type: 'isolation', equipement: ['poids_du_corps'] },
  { id: 'mollets_assis', nom: 'Mollets assis', muscle: 'mollets', type: 'isolation', equipement: ['salle'] },

  // ABDOS
  { id: 'crunch', nom: 'Crunch', muscle: 'abdos', type: 'isolation', equipement: ['salle', 'maison', 'poids_du_corps'] },
  { id: 'releve_jambes', nom: 'Relevé de jambes suspendu', muscle: 'abdos', type: 'isolation', equipement: ['salle', 'poids_du_corps'] },
  { id: 'gainage', nom: 'Gainage planche', muscle: 'abdos', type: 'isolation', equipement: ['salle', 'maison', 'poids_du_corps'] },
  { id: 'gainage_lateral', nom: 'Gainage latéral', muscle: 'abdos', type: 'isolation', equipement: ['salle', 'maison', 'poids_du_corps'] },
  { id: 'russian_twist', nom: 'Russian twist', muscle: 'abdos', type: 'isolation', equipement: ['maison', 'poids_du_corps'] },
  { id: 'roulette_abdo', nom: 'Roulette abdominale', muscle: 'abdos', type: 'isolation', equipement: ['maison', 'poids_du_corps'] },
  { id: 'mountain_climber', nom: 'Mountain climber', muscle: 'abdos', type: 'compound', equipement: ['maison', 'poids_du_corps'] },
];

export function exercicesDisponibles(muscle, equipement) {
  return EXERCICES.filter((e) => e.muscle === muscle && e.equipement.includes(equipement));
}
