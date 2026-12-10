// Affaire 1 · Pièce 4 · Le programme qui déraille (le bug : ouvrir_porte() trop tôt)
window.PIECES = window.PIECES || {};
window.PIECES.p4 = {
  id: "p4", affaire: 1, numero: 4, etiquette: "Pièce 4", titre: "Le programme qui déraille", mode: "TOUCHER",
  plan: ["R..DS"], direction: "E", reveillee: true,
  etiquettes_cases: { "0,0": "ENTRÉE" },
  affichage_mode: "programme",
  programme: [
    { uid: 1, bloc: "avancer" }, { uid: 2, bloc: "ouvrir_porte" }, { uid: 3, bloc: "avancer" }, { uid: 4, bloc: "avancer" }, { uid: 5, bloc: "avancer" }
  ],
  lignes_fixes: 0, lignes_max: 7, entourer: [2],
  titre_code: "LE PROGRAMME DÉJÀ ÉCRIT, EN VRAI PYTHON",
  blocs: ["avancer", "ouvrir_porte"],
  radio: "Quelqu'un a déjà écrit les ordres. Mais la sonde se cogne. Une erreur, ce n'est pas une faute. C'est un indice.",
  idee: { titre: "L'idée en image", etapes: ["Ça casse", "On cherche", "On corrige"], texte: "Comme un détective : l'endroit où ça casse est un indice, mais le coupable est parfois plus tôt dans l'histoire." },
  indication: "Lance la sonde et observe où ça casse. Tu peux déplacer ↑ ↓ ou retirer ✕ une ligne.",
  echecs: {
    vide: "Le programme est vide. Ajoute des ordres.",
    porte: "La sonde se cogne à la porte fermée. Le bug est peut-être plus haut : à quel moment ouvres-tu la porte ?",
    court: "Elle s'est arrêtée avant le serveur. Regarde le programme : il manque un ordre."
  },
  aides: [
    "Regarde où la sonde s'arrête. Que faut-il faire avant ce moment ?",
    "Où est la sonde quand tu lui dis d'ouvrir la porte ? Est-elle déjà devant ?",
    "La ligne 2 est entourée : la porte est ouverte trop tôt, la sonde n'est pas encore devant. Déplace-la avec les flèches ↑ ↓ : elle doit venir après deux pas."
  ],
  succes: "Ça marche ! Tu as trouvé le bug et tu l'as corrigé.",
  fin_radio: "Une erreur, c'est un indice. Tu viens de le prouver.",
  trouve: "Le Greffe, par haut-parleur : « Visite non inscrite. »",
  trouve_voix: "Visite non inscrite.",
  fiche: "bug"
};
