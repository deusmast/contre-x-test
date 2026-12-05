// Sauvegarde dans le navigateur (localStorage), un profil par joueur.
// Protégée : si le stockage est absent, plein ou abîmé, le jeu continue (en mémoire) sans planter.
(function () {
  var CLE = "contrex.sauvegarde";
  var VERSION = 1;
  var donnees = null;
  var persistant = true;

  function vide() { return { v: VERSION, actif: null, profils: {} }; }

  function charger() {
    if (donnees) return donnees;
    var brut = null;
    try { brut = window.localStorage.getItem(CLE); } catch (e) { persistant = false; }
    var d = null;
    if (brut) {
      try { d = JSON.parse(brut); } catch (e) { d = null; }
      if (!(d && d.v === VERSION && d.profils && typeof d.profils === "object")) {
        // sauvegarde illisible : on la met de côté (jamais effacée) et on repart d'une neuve
        d = null;
        try { window.localStorage.setItem(CLE + ".abimee", brut); } catch (e) {}
      }
    }
    donnees = d || vide();
    return donnees;
  }
  function enregistrer() {
    try { window.localStorage.setItem(CLE, JSON.stringify(donnees)); }
    catch (e) { persistant = false; }
  }
  function nettoyerNom(n) { return String(n || "").replace(/\s+/g, " ").trim().slice(0, 20); }
  function cleDe(nom) { return nom.toLowerCase(); }

  var S = {
    persistant: function () { charger(); return persistant; },
    noms: function () { var d = charger(); return Object.keys(d.profils).map(function (k) { return d.profils[k].nom; }); },
    actif: function () {
      var d = charger(), p = d.actif && d.profils[d.actif] ? d.profils[d.actif] : null;
      if (p) { p.pieces = p.pieces || {}; p.fiches = p.fiches || []; p.preuves = p.preuves || []; }   // anciens profils : champs ajoutés
      return p;
    },
    creer: function (nom) {
      var n = nettoyerNom(nom); if (!n) return null;
      var d = charger(), k = cleDe(n);
      if (!d.profils[k]) d.profils[k] = { nom: n, cree: Date.now(), introVue: false, messageVu: false, pieces: {}, fiches: [], preuves: [] };
      d.actif = k; enregistrer(); return d.profils[k];
    },
    choisir: function (nom) {
      var d = charger(), k = cleDe(nettoyerNom(nom));
      if (!d.profils[k]) return null; d.actif = k; enregistrer(); return d.profils[k];
    },
    quitterProfil: function () { var d = charger(); d.actif = null; enregistrer(); },
    marquer: function (champ) { var p = S.actif(); if (!p) return; p[champ] = true; enregistrer(); },
    resolue: function (id) { var p = S.actif(); return !!(p && p.pieces[id] && p.pieces[id].resolue); },
    resoudre: function (id, ficheId) {
      var p = S.actif(); if (!p) return;
      var e = p.pieces[id] || (p.pieces[id] = { resolue: false, fois: 0 });
      e.resolue = true; e.fois++;
      if (ficheId && p.fiches.indexOf(ficheId) < 0) p.fiches.push(ficheId);
      enregistrer();
    },
    noter: function (id, champs) {   // infos en plus sur une pièce (ex. enquête « à revoir »)
      var p = S.actif(); if (!p) return;
      var e = p.pieces[id] || (p.pieces[id] = { resolue: false, fois: 0 });
      for (var k in champs) e[k] = champs[k]; enregistrer();
    },
    ajouterPreuve: function (id) {
      var p = S.actif(); if (!p) return;
      if (p.preuves.indexOf(id) < 0) { p.preuves.push(id); enregistrer(); }
    },
    recommencer: function () {   // efface la progression du profil actif (garde le prénom ET le journal de test)
      var p = S.actif(); if (!p) return;
      p.pieces = {}; p.fiches = []; p.preuves = []; p.introVue = false; p.messageVu = false; enregistrer();
    },
    // --- journal de test (jamais effacé par « Recommencer »)
    journalAjouter: function (entree) {
      var p = S.actif(); if (!p) return null;
      p.journal = p.journal || []; p.journal.push(entree);
      if (p.journal.length > 500) p.journal.shift();
      enregistrer(); return entree;
    },
    journalAvis: function (entree, avis) { if (entree) { entree.avis = avis; enregistrer(); } },
    tousLesProfils: function () { var d = charger(); return Object.keys(d.profils).map(function (k) { return d.profils[k]; }); }
  };
  window.Sauvegarde = S;
})();
