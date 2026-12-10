// Joue la voix d'une réplique si son fichier est prêt (data/voix.js), avec l'effet radio. Sinon : texte seul, sans erreur.
// Une seule voix à la fois ; respecte le choix « sans le son » (Sons.muet).
(function () {
  var ctx = null, courante = null, cache = {};
  function cle(t) { return String(t || "").replace(/[«»“”"'’…\.\s,;:!?-]/g, "").toLowerCase(); }
  var index = {};
  (window.VOIX_LISTE || []).forEach(function (v) { index[cle(v.t)] = v; });

  function trouver(texte) { var v = index[cle(texte)]; return v && v.pret ? v : null; }
  function contexte() {
    if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  // Prépare (télécharge et décode) une voix. Renvoie une promesse du son décodé, ou null.
  function preparer(texte) {
    var v = trouver(texte); if (!v) return Promise.resolve(null);
    if (cache[v.f]) return cache[v.f];
    var c = contexte(); if (!c) return Promise.resolve(null);
    cache[v.f] = Radio.charger("assets/voix/" + v.f + ".wav?v=20261210").then(function (buf) {
      if (!buf) return null;
      return new Promise(function (ok) { c.decodeAudioData(buf, ok, function () { ok(null); }); });
    });
    return cache[v.f];
  }
  function arreter() { if (courante) { var s = courante; courante = null; s.annulee = true; try { s.onended = null; s.stop(); } catch (e) {} } }
  // Joue la réplique. Renvoie une promesse { duree } au démarrage (duree = 0 si pas de voix) ; fin() est appelé à la fin.
  function dire(texte, fin) {
    arreter();
    var v = trouver(texte);
    if (!v || (window.Sons && Sons.muet)) { if (fin) fin(); return Promise.resolve({ duree: 0 }); }
    return preparer(texte).then(function (son) {
      if (!son || (window.Sons && Sons.muet)) { if (fin) fin(); return { duree: 0 }; }
      var c = contexte(), s = c.createBufferSource(), fait = false; s.buffer = son;
      s.connect(v.radio === false ? c.destination : Radio.chaineRadio(c, c.destination));
      function termine() { if (fait || s.annulee) return; fait = true; if (courante === s) courante = null; if (fin) fin(); }
      s.onended = termine;
      setTimeout(termine, son.duration * 1000 + 1500);   // filet : même si le navigateur bloque le son, le jeu ne reste jamais coincé
      courante = s; s.start();
      return { duree: son.duration };
    });
  }
  window.Voix = { dire: dire, preparer: preparer, arreter: arreter, existe: function (t) { return !!trouver(t); } };
})();
