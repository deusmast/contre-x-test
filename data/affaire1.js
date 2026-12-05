// Affaire 1 : l'ordre des pièces (source : docs/09-palier-1-entrainement.md).
// Une pièce sans fichier de données dans PIECES est « à venir » (affichée censurée).
window.AFFAIRES = [
  { num: 1, nom: "La porte ouverte", notion: "Donner des ordres",
    etapes: [
      { id: "p1",  type: "piece",         titre: "La sonde endormie" },
      { id: "p2",  type: "piece",         titre: "Le virage" },
      { id: "p3",  type: "piece",         titre: "Le couloir verrouillé" },
      { id: "e1",  type: "entrainement",  titre: "La ronde" },
      { id: "p4",  type: "piece",         titre: "Le programme qui déraille" },
      { id: "e2",  type: "entrainement",  titre: "Le programme coupé" },
      { id: "p5",  type: "piece",         titre: "L'alarme" },
      { id: "e3",  type: "entrainement",  titre: "Deux indices" },
      { id: "enq", type: "enquete",       titre: "Le serveur 12" }
    ] },
  { num: 2, nom: "Les coffres", notion: "Garder en mémoire", etapes: [] },
  { num: 3, nom: "La bifurcation", notion: "Décider", etapes: [] },
  { num: 4, nom: "Le tapis sans fin", notion: "Répéter", etapes: [] },
  { num: 5, nom: "L'atelier", notion: "Réutiliser", etapes: [] }
];
