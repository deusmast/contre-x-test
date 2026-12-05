// Affaire 1 · Enquête · Le serveur 12 — étape 3 : le programme (11 ordres, une porte, un virage, un bug caché)
window.PIECES = window.PIECES || {};
window.PIECES.enq = {
  id: "enq", affaire: 1, numero: 0, etiquette: "Enquête", titre: "Le serveur 12", mode: "TOUCHER",
  plan: ["R......", "######.", "######D", "######S"], direction: "E", reveillee: true, afficher_direction: true,
  etiquettes_cases: { "0,0": "ENTRÉE", "6,3": "SERVEUR 12" },
  affichage_mode: "programme",
  programme: [
    { uid: 1, bloc: "avancer" }, { uid: 2, bloc: "avancer" }, { uid: 3, bloc: "avancer" }, { uid: 4, bloc: "avancer" }, { uid: 5, bloc: "avancer" }, { uid: 6, bloc: "avancer" },
    { uid: 7, bloc: "tourner_droite" }, { uid: 8, bloc: "ouvrir_porte" }, { uid: 9, bloc: "avancer" }, { uid: 10, bloc: "avancer" }, { uid: 11, bloc: "avancer" }
  ],
  lignes_fixes: 0, lignes_max: 12, entourer: [8],
  titre_code: "LE PROGRAMME DE LA SONDE, EN VRAI PYTHON",
  legende: "Dernière étape : la sonde doit atteindre le serveur 12. Le programme est écrit, mais il cache un bug.",
  blocs: ["avancer", "tourner_droite", "ouvrir_porte"],
  radio: "La sonde est prête. Le programme est écrit, mais quelque chose cloche. Trouve-le.",
  idee: { titre: "Rappel", etapes: ["Instruction", "Séquence", "Bug"], texte: "Tout ce que tu as appris sert ici : une suite d'ordres, dans le bon ordre, et un bug à trouver." },
  indication: "Lance la sonde, observe où elle s'arrête, corrige.",
  echecs: {
    vide: "Le programme est vide.",
    mur: "La sonde heurte un mur à la ligne {ligne}.",
    porte: "La porte est fermée à la ligne {ligne}. Le bug est peut-être plus haut.",
    court: "Elle s'est arrêtée avant le serveur 12. Il manque encore quelque chose.",
    trop: "La sonde était arrivée, puis elle a continué : il y a un ordre en trop."
  },
  aides: [
    "Regarde où la sonde s'arrête. Que faut-il faire avant ce moment ?",
    "La porte est ouverte trop tôt : la sonde n'est pas encore devant.",
    "La ligne 8 est entourée : ouvrir_porte() doit venir après avancer(), quand la sonde est juste devant la porte."
  ],
  succes: "Ça marche ! La sonde est devant le serveur 12.",
  fiche: null
};
