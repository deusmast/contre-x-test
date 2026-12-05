// Affaire 1 · Pièce 2 · Le virage
window.PIECES = window.PIECES || {};
window.PIECES.p2 = {
  id: "p2", affaire: 1, numero: 2, etiquette: "Pièce 2", titre: "Le virage", mode: "TOUCHER",
  plan: ["R..", "##.", "##S"], direction: "E", reveillee: true, afficher_direction: true,
  etiquettes_cases: { "0,0": "ENTRÉE" },
  legende: "La sonde part en haut à gauche. Le rond jaune montre où elle regarde : elle avance dans cette direction. Les blocs noirs sont des murs.",
  blocs: ["avancer", "tourner_droite"], emplacements_max: 6, aide3: "bloc",
  radio: "La sonde est réveillée. Elle voit le couloir mais ne sait pas où aller. Le serveur est au bout, après le virage.",
  idee: { titre: "L'idée en image", etapes: ["Avancez", "Avancez", "Tournez à droite"], texte: "Comme un GPS : il ne donne pas un seul ordre, il en donne plusieurs, les uns après les autres. L'ordinateur les exécute dans l'ordre." },
  echecs: {
    vide: "Ajoute d'abord quelques ordres : touche « Avancer » ou « Tourner à droite ».",
    mur: "Elle a avancé trop tôt : elle heurte le mur. Regarde la carte : où est le virage ?"
  },
  aides: [
    "Combien de pas la sonde doit-elle faire avant le virage ? Compte les cases de la carte.",
    "Avancer, avancer… puis ? Après le virage, il reste encore deux cases à parcourir.",
    "avancer(), avancer(), tourner_droite(), avancer(), avancer(). Après avoir tourné, la sonde regarde vers le bas : elle avance dans l'autre couloir."
  ],
  succes: "Ça marche ! La sonde est arrivée devant le serveur.",
  fin_radio: "Elle a passé le virage. Regarde bien le sol, derrière elle.",
  trouve: "Au sol : des traces de chenilles, plus anciennes que celles de ta sonde.",
  fiche: "executer"
};
