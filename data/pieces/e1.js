// Affaire 1 · Entraînement 1 · La ronde (docs/09). Solution : avancer ×3, tourner, avancer ×2, tourner, avancer ×3
window.PIECES = window.PIECES || {};
window.PIECES.e1 = {
  id: "e1", affaire: 1, numero: 1, etiquette: "Entraînement 1", titre: "La ronde", mode: "TOUCHER",
  plan: ["R...", "###.", "S..."], direction: "E", reveillee: true, afficher_direction: true,
  etiquettes_cases: { "0,0": "ENTRÉE", "3,1": "CAMÉRA" },
  chemin: ["1,0", "2,0", "3,0"],
  legende: "Le circuit fait un U. Le rond jaune montre où la sonde regarde.",
  blocs: ["avancer", "tourner_droite"], emplacements_max: 10,
  radio: "Avant d'aller plus loin, on vérifie que personne ne traîne. Fais faire le tour de l'étage à la sonde.",
  idee: { titre: "À toi de jouer", etapes: ["Compter les pas", "Tourner", "Recommencer"], texte: "Rien de nouveau : tu refais une séquence, plus longue. Compte les pas avant chaque virage." },
  echecs: {
    vide: "Ajoute d'abord quelques ordres.",
    mur: "La sonde heurte un mur à la ligne {ligne}. Compte les pas avant chaque virage.",
    trop: "La sonde était arrivée, puis elle a continué : il y a un ordre en trop."
  },
  aides: [
    "Compte les pas avant chaque virage.",
    "Le premier tronçon est dessiné en pointillés sur la carte.",
    "avancer() 3 fois, tourner_droite(), avancer() 2 fois, tourner_droite(), puis avancer() 3 fois."
  ],
  succes: "Ça marche ! La ronde est faite.",
  fin_radio: "Coupée de l'intérieur. Il connaissait l'étage.",
  trouve: "Au passage de la sonde : une caméra, éteinte.",
  reutilise: "sequence"
};
