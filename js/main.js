// Enchaînement : démarrage (profil) → [1re fois : prologue → intro → première liaison] → Dossier ↔ pièces.
// Après une pièce réussie : « Pièce suivante » (ou retour au Dossier).
document.addEventListener("DOMContentLoaded", function () {
  var racine = document.getElementById("app");

  function profil() { EcranProfil.monter(racine, apresProfil); }
  function apresProfil() {
    var p = Sauvegarde.actif();
    if (p && !p.introVue) ouverture(); else dossier();
  }
  // prologue « Ta première nuit » → intro animée (validée) → Écho se présente → Dossier
  function ouverture() {
    EcranPrologue.monter(racine, function () {
      EcranIntro.monter(racine, function () {
        EcranLiaison.monter(racine, function () { Sauvegarde.marquer("introVue"); dossier(); });
      });
    });
  }
  function dossier() {
    EcranDossier.monter(racine, {
      ouvrirPiece: piece,
      changerJoueur: function () { Sauvegarde.quitterProfil(); profil(); },
      revoirIntro: ouverture,
      rafraichir: dossier
    });
  }
  // l'étape qui suit une pièce dans l'affaire (si elle existe)
  function suivanteDe(id) {
    var etapes = window.AFFAIRES[0].etapes;
    for (var i = 0; i < etapes.length - 1; i++) {
      if (etapes[i].id === id && window.PIECES[etapes[i + 1].id]) return etapes[i + 1];
    }
    return null;
  }
  function piece(id) {
    var donnees = window.PIECES[id]; if (!donnees) return dossier();
    if (id === "enq") return EcranEnquete.monter(racine, { retour: dossier });
    var sv = suivanteDe(id);
    EcranPiece.monter(racine, donnees, {
      onQuitter: dossier,
      onResolue: function (p) { Sauvegarde.resoudre(p.id, p.fiche); },
      suivante: sv ? { libelle: (sv.type === "enquete" ? "Ouvrir l'enquête : " : (sv.type === "entrainement" ? "Entraînement suivant : " : "Pièce suivante : ")) + sv.titre + " →", aller: function () { piece(sv.id); } } : null
    });
  }

  if (Sauvegarde.actif()) apresProfil(); else profil();
});
