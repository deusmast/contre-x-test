// Affaire 1 · Entraînement 2 · Le programme coupé : lire une séquence déjà écrite et la terminer
window.PIECES = window.PIECES || {};
window.PIECES.e2 = {
  id: "e2", affaire: 1, numero: 2, etiquette: "Entraînement 2", titre: "Le programme coupé", mode: "TOUCHER",
  plan: ["R..", "##.", "##D", "##S"], direction: "E", reveillee: true, afficher_direction: true,
  etiquettes_cases: { "0,0": "ENTRÉE", "2,3": "ARMOIRE RÉSEAU" },
  affichage_mode: "programme",
  programme: [
    { uid: 1, bloc: "avancer" }, { uid: 2, bloc: "avancer" }, { uid: 3, bloc: "tourner_droite" }, { uid: 4, bloc: "avancer" }
  ],
  lignes_fixes: 4, lignes_max: 7,
  titre_code: "UN BOUT DE PROGRAMME, EN VRAI PYTHON (LES 4 PREMIÈRES LIGNES SONT DÉJÀ LÀ)",
  legende: "Les 4 premières lignes sont déjà écrites : tu ne peux pas les changer. À toi d'écrire la suite jusqu'à l'armoire réseau.",
  blocs: ["avancer", "tourner_droite", "ouvrir_porte"],
  radio: "J'ai récupéré un bout de programme. Il s'arrête au milieu du chemin. Termine-le.",
  idee: { titre: "À toi de jouer", etapes: ["Lire", "Comprendre", "Terminer"], texte: "Rien de nouveau : avant d'écrire la suite, lance le début et regarde où la sonde s'arrête." },
  indication: "Lance d'abord le début, puis ajoute les ordres qui manquent.",
  echecs: {
    vide: "Le programme est vide. Ajoute des ordres.",
    porte: "La sonde s'arrête devant la porte fermée à la ligne {ligne}. Que faut-il faire avant d'avancer ?",
    mur: "La sonde heurte un mur à la ligne {ligne}.",
    court: "Elle s'est arrêtée avant l'armoire réseau. Il manque des ordres.",
    trop: "La sonde était arrivée, puis elle a continué : il y a un ordre en trop."
  },
  aides: [
    "Lance d'abord : regarde où la sonde s'arrête.",
    "Il reste une porte sur le chemin.",
    "Ajoute ouvrir_porte(), puis avancer() 2 fois. Le début fait déjà avancer, avancer, tourner, avancer : la sonde est juste devant la porte."
  ],
  succes: "Ça marche ! La sonde a atteint l'armoire réseau.",
  fin_radio: "Tu lis déjà les programmes des autres. C'est la moitié du métier.",
  reutilise: "sequence"
};
