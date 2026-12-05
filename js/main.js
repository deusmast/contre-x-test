// Enchaînement : démarrage (profil) → intro (la première fois) → Dossier ↔ pièce.
document.addEventListener("DOMContentLoaded", function () {
  var racine = document.getElementById("app");

  function profil() { EcranProfil.monter(racine, apresProfil); }
  function apresProfil() {
    var p = Sauvegarde.actif();
    if (p && !p.introVue) intro(); else dossier();
  }
  function intro() {
    EcranIntro.monter(racine, function () { Sauvegarde.marquer("introVue"); dossier(); });
  }
  function dossier() {
    EcranDossier.monter(racine, {
      ouvrirPiece: piece,
      changerJoueur: function () { Sauvegarde.quitterProfil(); profil(); },
      revoirIntro: intro,
      rafraichir: dossier
    });
  }
  function piece(id) {
    var donnees = window.PIECES[id]; if (!donnees) return dossier();
    if (id === "enq") return EcranEnquete.monter(racine, { retour: dossier });
    EcranPiece.monter(racine, donnees, {
      onQuitter: dossier,
      onResolue: function (p) { Sauvegarde.resoudre(p.id, p.fiche); }
    });
  }

  if (Sauvegarde.actif()) apresProfil(); else profil();
});
