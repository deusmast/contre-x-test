// Voix d'Écho : effet radio appliqué à la lecture (les fichiers restent propres).
(function () {
  function ctx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    return AC ? new AC() : null;
  }
  function courbe(k) { var n = 256, c = new Float32Array(n); for (var i = 0; i < n; i++) { var x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); } return c; }

  // Chaîne « radio » : graves et aigus coupés, légère saturation. Renvoie l'entrée à brancher.
  function chaineRadio(c, sortie) {
    var hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 450;
    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2800;
    var sat = c.createWaveShaper(); sat.curve = courbe(6);
    var g = c.createGain(); g.gain.value = 1.5;
    hp.connect(lp); lp.connect(sat); sat.connect(g); g.connect(sortie);
    return hp;
  }
  // Charge un fichier voix. Renvoie null si impossible (ex. page ouverte sans serveur) : on affiche alors le texte seul.
  function charger(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { return null; });
  }
  // Joue une voix seule (preuves, répliques) avec l'effet radio.
  function jouerVoix(url) {
    var c = ctx(); if (!c) return;
    charger(url).then(function (buf) {
      if (!buf) return;
      c.decodeAudioData(buf, function (ab) {
        var s = c.createBufferSource(); s.buffer = ab; s.connect(chaineRadio(c, c.destination)); s.start();
      }, function () {});
    });
  }
  window.Radio = { ctx: ctx, chaineRadio: chaineRadio, charger: charger, jouerVoix: jouerVoix, courbe: courbe };
})();
