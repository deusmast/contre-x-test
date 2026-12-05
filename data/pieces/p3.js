// Affaire 1 · Pièce 3 · Le couloir verrouillé (source : docs/08-palier-1-missions.md)
// Plan : R = départ de la sonde, D = porte fermée, S = serveur, . = sol, # = mur
window.PIECES = window.PIECES || {};
window.PIECES.p3 = {
  id: "p3",
  affaire: 1,
  numero: 3,
  etiquette: "Pièce 3",
  titre: "Le couloir verrouillé",
  mode: "TOUCHER",
  plan: ["R..DS"],   // 5 cases : départ, sol, sol, porte, serveur
  direction: "E",
  reveillee: true,
  blocs: ["avancer", "ouvrir_porte"],
  emplacements_max: 5,
  radio: "La porte du serveur est fermée. Aide-la à passer, ordre après ordre.",
  idee: {
    titre: "L'idée en image",
    etapes: ["Casser les œufs", "Mélanger", "Cuire"],
    texte: "Comme une recette : si on change l'ordre, ça ne marche plus. La sonde fait exactement ce qu'on lui dit, dans l'ordre."
  },
  etiquettes: { D: "PORTE", S: "SERVEUR" },
  echecs: {
    vide:   "Ajoute d'abord quelques ordres.",
    porte:  "La sonde s'arrête devant la porte fermée. Que faut-il faire avant d'avancer ?",
    mur:    "La sonde heurte un mur. Regarde bien la carte.",
    court:  "Elle s'est arrêtée avant le serveur. Il manque des ordres."
  },
  aides: [
    "Regarde où se trouve la porte. Combien de pas la sonde doit-elle faire avant de l'atteindre ?",
    "Pour arriver devant la porte : avancer(), avancer(). Ensuite, que faut-il faire avant de pouvoir passer ?",
    "avancer(), avancer(), ouvrir_porte(), avancer(), avancer(). L'ordre compte : sans ouvrir la porte, la sonde reste bloquée devant."
  ],
  succes: "Ça marche ! La sonde a atteint le serveur.",
  fin_radio: "Pas mal, Recrue. La porte est ouverte, mais quelqu'un est passé avant nous.",
  trouve: "Au sol, près de la porte : un badge. Initiales : N. F.",
  fiche: "sequence"
};
