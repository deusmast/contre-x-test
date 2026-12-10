// Intro animée (validée, 26 s) : chronologie reprise de la maquette IntroAnim.
(function () {
  var DUREE = 26;
  var VOIX = ["assets/voix/echo_intro_1.wav?v=20261210", "assets/voix/echo_intro_2.wav", "assets/voix/echo_intro_3.wav"];   // ?v : la voix 1 a été refaite (« Toi ? »)
  var VOIX_A = [12.6, 15.0, 17.2];
  var TEXTES = {
    l1: ["Un serveur vient d'être ouvert de l'intérieur.", 4.8, 30],
    l2: ["Aucune alarme. Aucune trace.", 6.8, 30],
    l3: ["Il ne reste qu'un petit robot, endormi au bout du couloir.", 8.2, 30],
    r1: ["Toi ? Tu m'entends ?", 12.6, 11.5],
    r2: ["Tu es au poste de contrôle.", 15.0, 14],
    r3: ["Moi, je suis sur place. La sonde, ce sera tes mains.", 17.2, 11]
  };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function fade(t, a, b, c, d) { return clamp((t - a) / (b - a)) * (1 - clamp((t - c) / (d - c))); }

  function monter(racine, onFini) {
    racine.innerHTML = "";
    var vue = el("div", "scene-hote"); racine.appendChild(vue);
    var sc = el("div", "scene intro"); vue.appendChild(sc);
    function ajuster() { var k = Math.min(window.innerWidth / 1280, window.innerHeight / 800); sc.style.transform = "translate(-50%,-50%) scale(" + k + ")"; }
    ajuster(); window.addEventListener("resize", ajuster);

    // décor + vidéo
    var decor = el("div", "i-decor"); var video = document.createElement("video");
    video.src = "assets/couloir_boucle_web.mp4"; video.poster = "assets/decor_couloir.webp"; video.muted = true; video.loop = true; video.playsInline = true; video.preload = "auto";
    decor.appendChild(video); sc.appendChild(decor);

    var minuit = el("div", "i-minuit", "MINUIT."); sc.appendChild(minuit);
    var sonde = el("img", "i-sonde"); sonde.src = "assets/sonde_endormie.webp"; sonde.alt = "La sonde"; sc.appendChild(sonde);

    var carte = el("div", "i-carte"); carte.appendChild(el("div", "i-onglet", "DOSSIER N°12 · MINUIT"));
    var l = { l1: el("div", "i-ligne"), l2: el("div", "i-ligne"), l3: el("div", "i-ligne dbl") };
    carte.appendChild(l.l1); carte.appendChild(l.l2); carte.appendChild(l.l3); sc.appendChild(carte);

    var radio = el("div", "i-radio");
    var tete = el("div", "i-radio-tete"); tete.appendChild(el("div", "i-radio-titre", "LIAISON RADIO CHIFFRÉE · ÉCHO"));
    var barres = el("div", "i-barres"), bs = []; for (var i = 0; i < 4; i++) { var b = el("div", "i-barre"); bs.push(b); barres.appendChild(b); }
    tete.appendChild(barres); radio.appendChild(tete);
    var corps = el("div", "i-radio-corps"); var pastille = el("div", "i-pastille"); var ei = el("img"); ei.src = "assets/echo_base.webp"; ei.alt = "Écho"; pastille.appendChild(ei);
    var texte = el("div", "i-radio-texte"); var r = { r1: el("div", "i-ligne"), r2: el("div", "i-ligne"), r3: el("div", "i-ligne dbl") };
    texte.appendChild(r.r1); texte.appendChild(r.r2); texte.appendChild(r.r3);
    corps.appendChild(pastille); corps.appendChild(texte); radio.appendChild(corps); sc.appendChild(radio);

    var logo = el("div", "i-logo"); var rang = el("div", "i-logo-rang");
    var contre = el("div", "i-contre", "Contre"); var x = el("div", "i-x", "X"); rang.appendChild(contre); rang.appendChild(x);
    var sub = el("div", "i-sub", "Le dossier Écho"); logo.appendChild(rang); logo.appendChild(sub); sc.appendChild(logo);

    var coin = el("div", "i-coin");
    var btnRejouer = el("button", "i-btn-petit", "↻ REJOUER"); btnRejouer.type = "button"; btnRejouer.style.display = "none";
    var btnPasser = el("button", "i-btn-petit", "PASSER →"); btnPasser.type = "button";
    coin.appendChild(btnRejouer); coin.appendChild(btnPasser); sc.appendChild(coin);
    var btnSuite = el("button", "i-continuer", "Continuer"); btnSuite.type = "button"; btnSuite.style.display = "none"; sc.appendChild(btnSuite);

    var attente = el("div", "i-attente");
    var lg = el("div", "i-logo-rang"); lg.appendChild(el("div", "i-contre petit", "Contre")); lg.appendChild(el("div", "i-x petit", "X")); attente.appendChild(lg);
    attente.appendChild(el("div", "i-attente-txt", "INTRODUCTION · 26 SECONDES"));
    var bSon = el("button", "i-btn-grand", "▶ Lancer, avec le son"); bSon.type = "button";
    var bSilence = el("button", "i-btn-sec", "Lancer sans le son"); bSilence.type = "button";
    attente.appendChild(bSon); attente.appendChild(bSilence); sc.appendChild(attente);

    // préchargement des voix (impossible si la page est ouverte sans serveur : texte seul)
    var voixBuf = Promise.all(VOIX.map(Radio.charger));

    var raf = null, ctxAudio = null, t0 = 0, fini = false, lancee = false;
    function taper(cle, t) { var d = TEXTES[cle]; return d[0].slice(0, Math.max(0, Math.floor((t - d[1]) * d[2]))); }

    function image(t) {
      var flick = (t > 4.2 && t < 4.34) || (t > 4.55 && t < 4.66) || (t > 5.1 && t < 5.18);
      decor.style.opacity = clamp((t - 2.8) / 1.4);
      decor.style.transition = t < 0.2 ? "none" : "transform 27s linear";
      decor.style.transform = "scale(" + (t < 0.2 ? 1 : 1.14) + ")";
      decor.style.filter = "brightness(" + (flick ? 0.45 : 1) + ")";
      minuit.style.opacity = fade(t, 0.4, 1.2, 2.4, 3.2);
      carte.style.opacity = fade(t, 4.6, 5.0, 11.4, 11.9);
      l.l1.textContent = taper("l1", t); l.l2.textContent = taper("l2", t); l.l3.textContent = taper("l3", t);
      sonde.style.opacity = clamp((t - 8.8) / 0.8);
      radio.style.opacity = fade(t, 12.2, 12.5, 22.4, 22.8);
      r.r1.textContent = taper("r1", t); r.r2.textContent = taper("r2", t); r.r3.textContent = taper("r3", t);
      bs[0].style.height = (6 + Math.round(8 * Math.abs(Math.sin(t * 7)))) + "px";
      bs[1].style.height = (8 + Math.round(10 * Math.abs(Math.sin(t * 9 + 1)))) + "px";
      bs[2].style.height = (6 + Math.round(12 * Math.abs(Math.sin(t * 5 + 2)))) + "px";
      bs[3].style.height = (4 + Math.round(14 * Math.abs(Math.sin(t * 11 + 3)))) + "px";
      contre.style.opacity = clamp((t - 23.1) / 0.3);
      var tamp = t >= 23.3;
      x.style.opacity = tamp ? 1 : 0; x.style.transform = "rotate(" + (tamp ? -8 : 4) + "deg) scale(" + (tamp ? 1 : 2.6) + ")";
      sub.style.opacity = clamp((t - 24.2) / 0.6);
    }

    function arreterSon() { try { if (ctxAudio) ctxAudio.close(); } catch (e) {} ctxAudio = null; }
    function jouerSon() {
      var ctx = Radio.ctx(); if (!ctx) return; ctxAudio = ctx;
      var now = ctx.currentTime, master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220;
      var drone = ctx.createGain(); drone.gain.setValueAtTime(0.0001, now);
      drone.gain.linearRampToValueAtTime(0.16, now + 2.5); drone.gain.setValueAtTime(0.16, now + 24.0); drone.gain.linearRampToValueAtTime(0.0001, now + 25.8);
      lp.connect(drone); drone.connect(master);
      [55, 55.7, 82.4].forEach(function (f, i) {
        var o = ctx.createOscillator(); o.type = i === 2 ? "triangle" : "sawtooth"; o.frequency.value = f;
        var g = ctx.createGain(); g.gain.value = i === 2 ? 0.25 : 0.5; o.connect(g); g.connect(lp); o.start(now); o.stop(now + 26);
      });
      var len = Math.floor(ctx.sampleRate * 0.4), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      function click(at, dur, vol, freq) {
        var s = ctx.createBufferSource(); s.buffer = buf; var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = freq;
        var g = ctx.createGain(); g.gain.setValueAtTime(vol, now + at); g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
        s.connect(bp); bp.connect(g); g.connect(master); s.start(now + at); s.stop(now + at + dur + 0.05);
      }
      function tone(at, dur, f, vol, type) {
        var o = ctx.createOscillator(); o.type = type || "sine"; o.frequency.value = f;
        var g = ctx.createGain(); g.gain.setValueAtTime(vol, now + at); g.gain.exponentialRampToValueAtTime(0.0001, now + at + dur);
        o.connect(g); g.connect(master); o.start(now + at); o.stop(now + at + dur + 0.05);
      }
      click(4.2, 0.08, 0.25, 2500); click(4.55, 0.06, 0.25, 2200); click(5.1, 0.05, 0.2, 2800);
      [4.9, 5.2, 5.5, 5.8, 6.1, 6.9, 7.2, 7.5, 8.3, 8.6, 8.9, 9.2, 9.5, 9.8].forEach(function (a) { click(a, 0.03, 0.08, 1800); });
      tone(11.9, 0.12, 1046, 0.22, "square"); tone(12.12, 0.18, 1318, 0.22, "square");
      click(12.3, 0.3, 0.18, 3000); click(22.5, 0.25, 0.15, 3000);
      var entree = Radio.chaineRadio(ctx, master);
      var hiss = ctx.createBufferSource(); hiss.buffer = buf; hiss.loop = true;
      var hbp = ctx.createBiquadFilter(); hbp.type = "bandpass"; hbp.frequency.value = 2200;
      var hg = ctx.createGain(); hg.gain.setValueAtTime(0.0001, now); hg.gain.setValueAtTime(0.0001, now + 12.3); hg.gain.linearRampToValueAtTime(0.035, now + 12.6);
      hg.gain.setValueAtTime(0.035, now + 22.0); hg.gain.linearRampToValueAtTime(0.0001, now + 22.4);
      hiss.connect(hbp); hbp.connect(hg); hg.connect(master); hiss.start(now); hiss.stop(now + 26);
      voixBuf.then(function (bufs) {
        bufs.forEach(function (ab, i) {
          if (!ab) return;
          ctx.decodeAudioData(ab.slice(0), function (dec) {
            if (ctxAudio !== ctx) return;
            var at = now + VOIX_A[i]; if (ctx.currentTime > at + 0.2) return;
            var s = ctx.createBufferSource(); s.buffer = dec; s.connect(entree); s.start(Math.max(at, ctx.currentTime));
          }, function () {});
        });
      });
      tone(23.3, 0.35, 90, 0.7, "sine"); click(23.3, 0.12, 0.5, 900);
    }

    function terminer() {
      if (fini) return; fini = true;
      cancelAnimationFrame(raf); arreterSon(); window.removeEventListener("resize", ajuster);
      onFini();
    }
    function boucle() {
      var t = (performance.now() - t0) / 1000;
      if (t >= DUREE) { image(DUREE); btnSuite.style.display = ""; btnRejouer.style.display = ""; btnSuite.focus(); return; }
      image(t); raf = requestAnimationFrame(boucle);
    }
    function lancer(avecSon) {
      if (window.Sons) Sons.muet = !avecSon;   // « sans le son » vaut aussi pour la suite (voix d'Écho)
      attente.style.display = "none"; lancee = true;
      arreterSon(); cancelAnimationFrame(raf);
      btnSuite.style.display = "none"; btnRejouer.style.display = "none";
      video.currentTime = 0; var p = video.play(); if (p && p.catch) p.catch(function () {});
      if (avecSon) jouerSon();
      t0 = performance.now(); raf = requestAnimationFrame(boucle);
    }
    bSon.addEventListener("click", function () { lancer(true); });
    bSilence.addEventListener("click", function () { lancer(false); });
    btnRejouer.addEventListener("click", function () { lancer(true); });
    btnPasser.addEventListener("click", terminer);
    btnSuite.addEventListener("click", terminer);
    image(0);
  }
  window.EcranIntro = { monter: monter };
})();
