// Affaire 1 · Entraînement 3 · Deux indices : un ordre manquant (avancer avant la porte) et un ordre en trop (tourner_droite)
window.PIECES = window.PIECES || {};
window.PIECES.e3 = {
  id: "e3", affaire: 1, numero: 3, etiquette: "Entraînement 3", titre: "Deux indices", mode: "TOUCHER",
  plan: ["R...", "###.", "###.", "###D", "###S"], direction: "E", reveillee: true, afficher_direction: true,
  etiquettes_cases: { "0,0": "ENTRÉE" },
  affichage_mode: "programme",
  programme: [
    { uid: 1, bloc: "avancer" }, { uid: 2, bloc: "avancer" }, { uid: 3, bloc: "avancer" }, { uid: 4, bloc: "tourner_droite" },
    { uid: 5, bloc: "avancer" }, { uid: 6, bloc: "tourner_droite" }, { uid: 7, bloc: "ouvrir_porte" }, { uid: 8, bloc: "avancer" }, { uid: 9, bloc: "avancer" }
  ],
  lignes_fixes: 0, lignes_max: 11, entourer: [6, 7],
  titre_code: "LE PROGRAMME DE L'AUTRE, EN VRAI PYTHON",
  legende: "Ce programme comporte deux fautes. Lance-le, regarde où ça casse, corrige, recommence.",
  blocs: ["avancer", "tourner_droite", "ouvrir_porte"],
  radio: "Ce programme-là est à lui. Il a laissé deux fautes. Exprès, peut-être.",
  idee: { titre: "À toi de jouer", etapes: ["Lancer", "Observer", "Corriger", "Relancer"], texte: "Il y a deux bugs. Quand tu en as réparé un, relance : le deuxième apparaîtra." },
  indication: "Lance la sonde, observe où ça casse, corrige, puis recommence.",
  echecs: {
    vide: "Le programme est vide.",
    mur: "La sonde heurte un mur à la ligne {ligne}. Regarde ce qui précède.",
    porte: "La porte est fermée à la ligne {ligne}. Que faut-il faire avant d'avancer ?",
    court: "Elle s'est arrêtée avant le serveur. Il manque encore quelque chose.",
    trop: "La sonde était arrivée, puis elle a continué : il y a un ordre en trop."
  },
  aides: [
    "Lance et regarde où ça casse, puis recommence.",
    "Un des bugs est avant la porte.",
    "Les deux lignes sont entourées : le tourner_droite() en trop fait cogner la sonde, et il manque un avancer() avant ouvrir_porte()."
  ],
  succes: "Ça marche ! Les deux bugs sont corrigés.",
  fin_radio: "… Continue.",
  trouve: "Sur le mur de la dernière salle : un X, tamponné à l'encre.",
  reutilise: "bug"
};
