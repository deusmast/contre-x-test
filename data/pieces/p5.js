// Affaire 1 · Pièce 5 · L'alarme (8 ordres avec la porte, ou 10 ordres en la contournant)
window.PIECES = window.PIECES || {};
window.PIECES.p5 = {
  id: "p5", affaire: 1, numero: 5, etiquette: "Pièce 5", titre: "L'alarme", mode: "TOUCHER",
  plan: ["R...", ".##.", ".##D", "...S"], direction: "E", reveillee: true, afficher_direction: true,
  etiquettes_cases: { "0,0": "ENTRÉE" },
  chemin: ["1,0", "2,0", "3,0", "3,1", "3,2"],
  legende: "Les blocs noirs sont des murs. Le rond jaune montre où la sonde regarde. Une porte fermée s'ouvre quand la sonde est juste devant.",
  alarme: true,
  blocs: ["avancer", "tourner_droite", "ouvrir_porte"], emplacements_max: 10,
  radio: "Une alarme se déclenche dans deux minutes. Tu as trois ordres de plus à donner cette fois. Réfléchis avant de lancer.",
  idee: { titre: "L'idée en image", etapes: ["Regarder", "Prévoir", "Lancer"], texte: "Comme un itinéraire avant de partir : on regarde la carte, on prévoit tout le trajet, et seulement ensuite on démarre." },
  echecs: {
    vide: "Ton programme est vide. Ajoute des ordres.",
    mur: "La sonde heurte un mur à la ligne {ligne}. Suis ton trajet sur la carte jusque-là.",
    porte: "La porte est fermée à la ligne {ligne}. Que faut-il faire avant d'avancer ?",
    trop: "La sonde était arrivée, puis elle a continué : il y a un ordre en trop."
  },
  aides: [
    "Avant de toucher un ordre, suis le chemin avec ton doigt. Compte les pas jusqu'au virage, puis jusqu'à la porte.",
    "Le chemin le plus court est dessiné en pointillés sur la carte. Transforme-le en ordres, case après case.",
    "avancer() 3 fois, tourner_droite(), avancer(), ouvrir_porte() juste devant la porte, puis avancer() 2 fois. Soit 8 ordres. Ce n'est pas le seul chemin possible."
  ],
  succes: "Ça marche ! La sonde a atteint le serveur avant l'alarme.",
  succes_sans_porte: "Bien vu : tu as contourné la porte ! Plus long, mais ça marche.",
  fin_radio: "Propre. Tu as pensé avant de lancer. C'est rare.",
  question: { texte: "Pourquoi tu m'as choisi ?", reponse: "Plus tard." },
  fiche: "programme"
};
