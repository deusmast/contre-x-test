// Petits sons simples générés en code (tic, réussite, échec, tampon, radio, tension). Sons définitifs plus tard.
(function () {
  var ac = null, S = { muet: false };
  function tone(at, dur, f, vol, type) {
    var x = ac, now = x.currentTime, o = x.createOscillator(), g = x.createGain();
    o.type = type || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(vol, now + at); g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
    o.connect(g); g.connect(x.destination); o.start(now + at); o.stop(now + at + dur + 0.05);
  }
  // Un seul son de tampon (choc sourd + claque de papier), dosé par la force : 1 = résolu, ~0.7 = preuve, ~0.45 = échec.
  function tampon(force) {
    var x = ac, now = x.currentTime, f = force || 1;
    var o = x.createOscillator(), g = x.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(120, now); o.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    g.gain.setValueAtTime(0.55 * f, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    o.connect(g); g.connect(x.destination); o.start(now); o.stop(now + 0.35);
    var n = Math.floor(x.sampleRate * 0.07), buf = x.createBuffer(1, n, x.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var src = x.createBufferSource(), fl = x.createBiquadFilter(), gn = x.createGain();
    src.buffer = buf; fl.type = "bandpass"; fl.frequency.value = 1800; fl.Q.value = 0.8;
    gn.gain.setValueAtTime(0.35 * f, now); gn.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    src.connect(fl); fl.connect(gn); gn.connect(x.destination); src.start(now);
  }
  S.jouer = function (kind, force) {
    if (S.muet) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!ac) ac = new AC();
      if (ac.state === "suspended") ac.resume();
      if (kind === "tick") tone(0, 0.05, 1400, 0.06, "square");
      if (kind === "ok") { tone(0, 0.12, 660, 0.12); tone(0.1, 0.22, 990, 0.12); }
      if (kind === "fail") { tone(0, 0.18, 160, 0.2, "sawtooth"); tone(0.16, 0.3, 110, 0.2, "sawtooth"); }
      if (kind === "stamp") tampon(force);
      if (kind === "cale") { tone(0, 0.09, 140, 0.18, "sawtooth"); tone(0.08, 0.09, 105, 0.16, "sawtooth"); tone(0.16, 0.2, 70, 0.14, "sawtooth"); }   // moteur de la sonde qui cale
      if (kind === "radio") { tone(0, 0.1, 1046, 0.1, "square"); tone(0.2, 0.16, 1318, 0.1, "square"); }
      if (kind === "dread") { tone(0, 2.4, 55, 0.25, "sawtooth"); tone(0, 2.4, 58, 0.2, "sawtooth"); }
    } catch (e) {}
  };
  S.fermer = function () { try { if (ac) ac.close(); } catch (e) {} ac = null; };
  window.Sons = S;
})();
