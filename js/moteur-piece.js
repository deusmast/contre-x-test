// Moteur de pièce : logique pure (aucun affichage). Il « joue » la suite d'ordres
// et renvoie, ligne par ligne, où est la sonde. L'affichage rejoue ensuite ces étapes.
(function () {
  var DIRS = ["N", "E", "S", "O"];
  var DELTA = { N: [0, -1], E: [1, 0], S: [0, 1], O: [-1, 0] };

  function lirePlan(piece) {
    var portes = {}, depart = null, serveur = null, murs = {};
    piece.plan.forEach(function (ligne, y) {
      ligne.split("").forEach(function (c, x) {
        var k = x + "," + y;
        if (c === "R") depart = { x: x, y: y };
        if (c === "S") serveur = { x: x, y: y };
        if (c === "D") portes[k] = false;       // false = fermée
        if (c === "#") murs[k] = true;
      });
    });
    return { largeur: piece.plan[0].length, hauteur: piece.plan.length, depart: depart, serveur: serveur, portes: portes, murs: murs };
  }

  // sequence = liste d'identifiants de blocs, ex. ["avancer","avancer","ouvrir_porte"]
  function simuler(piece, sequence) {
    var p = lirePlan(piece);
    var etat = { x: p.depart.x, y: p.depart.y, dir: piece.direction || "E", eveillee: !!piece.reveillee };
    var portes = JSON.parse(JSON.stringify(p.portes));
    var etapes = [];
    var raison = null;
    var depart = null;
    var cible = null;   // case en cause quand la sonde échoue (porte fermée, mur)

    function instantane(i, note) {
      return { ligne: i, x: etat.x, y: etat.y, dir: etat.dir, eveillee: etat.eveillee, portes: JSON.parse(JSON.stringify(portes)), note: note || null };
    }

    depart = instantane(-1);
    for (var i = 0; i < sequence.length && !raison; i++) {
      var b = sequence[i];
      if (b === "demarrer") {
        etat.eveillee = true;
      } else if (!etat.eveillee) {
        raison = "endormie";
      } else if (b === "tourner_droite") {
        etat.dir = DIRS[(DIRS.indexOf(etat.dir) + 1) % 4];
      } else if (b === "ouvrir_porte") {
        var d = DELTA[etat.dir], k = (etat.x + d[0]) + "," + (etat.y + d[1]);
        if (k in portes) portes[k] = true;       // sinon : rien ne se passe
      } else if (b === "avancer" && p.serveur && etat.x === p.serveur.x && etat.y === p.serveur.y) {
        raison = "trop"; cible = { x: etat.x, y: etat.y };   // elle était arrivée : ordre en trop
      } else if (b === "avancer") {
        var dd = DELTA[etat.dir], nx = etat.x + dd[0], ny = etat.y + dd[1], nk = nx + "," + ny;
        if (nx < 0 || ny < 0 || nx >= p.largeur || ny >= p.hauteur || p.murs[nk]) { raison = "mur"; cible = (nx < 0 || ny < 0 || nx >= p.largeur || ny >= p.hauteur) ? { x: etat.x, y: etat.y } : { x: nx, y: ny }; }
        else if (nk in portes && !portes[nk]) { raison = "porte"; cible = { x: nx, y: ny }; }
        else { etat.x = nx; etat.y = ny; }
      }
      etapes.push(instantane(i, raison));
    }

    var reussi = !raison && (piece.objectif === "reveil" ? etat.eveillee : (etat.x === p.serveur.x && etat.y === p.serveur.y));
    if (!reussi && !raison) { raison = sequence.length ? "court" : "vide"; if (raison === "court" && p.serveur) cible = { x: p.serveur.x, y: p.serveur.y }; }
    return { reussi: reussi, raison: reussi ? null : raison, ligneFautive: (raison && raison !== "court" && raison !== "vide") ? etapes.length - 1 : null, cible: cible, etapes: etapes, depart: depart };
  }

  (typeof window !== "undefined" ? window : globalThis).MoteurPiece = { lirePlan: lirePlan, simuler: simuler };
  if (typeof module !== "undefined") module.exports = { lirePlan: lirePlan, simuler: simuler };
})();
