// Affaire 1 · Pièce 1 · La sonde endormie (docs/08 ; histoire : docs/12)
window.PIECES = window.PIECES || {};
window.PIECES.p1 = {
  id: "p1", affaire: 1, numero: 1, etiquette: "Pièce 1", titre: "La sonde endormie", mode: "TOUCHER",
  affichage: "local", lieu: "LOCAL TECHNIQUE", objectif: "reveil",
  plan: ["R"], direction: "E", reveillee: false,
  blocs: ["demarrer"], emplacements_max: 1, pulse: true, aide3: "bloc",
  radio: "Bien. Je n'ai pas le temps d'être poli. Une sonde dort dans le local technique. Réveille-la.",
  idee: { titre: "L'idée en image", etapes: ["Un bouton", "Une action"], texte: "Comme la télécommande d'une télé : tu appuies sur un bouton, il se passe une chose. Ici, un bouton est un ordre." },
  indication: "Touche le bloc, puis lance la sonde.",
  echecs: { vide: "Ajoute d'abord l'ordre : touche le bloc « Démarrer »." },
  aides: [
    "Il n'y a qu'un seul bloc. Touche-le.",
    "Comme appuyer sur le bouton d'une télécommande : un bouton, une action.",
    "Touche le bloc « Démarrer » (il est surligné), puis « Lancer la sonde ». C'est tout."
  ],
  succes: "Ça marche ! La sonde est réveillée.",
  fin_radio: "Une sonde réveillée en moins d'une minute. Le Greffe a écrit “Recrue” sur ton badge ? C'est le mot de Vasseur. Moi, j'attendrai que tu aies un nom.",
  trouve: "Sur son flanc, une inscription apparaît : S-3.",
  fiche: "instruction"
};
