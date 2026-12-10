// Ouverture (proposition du 09/12, docs/14) :
//   EcranPrologue : « Ta première nuit » en 4 cartes (annonce, badge RECRUE, le poste, l'attente) — maquette Prologue adaptée
//   EcranLiaison  : « Première liaison », Écho se présente en 3 échanges, réponses en boutons
(function () {
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function son(k, f) { if (window.Sons) Sons.jouer(k, f); }

  // ---------------------------------------------------------------- Prologue
  function prologue(racine, onFini) {
    var profil = Sauvegarde.actif(), prenom = profil ? profil.nom : "";
    var minuteurs = [];
    function plus(ms, f) { minuteurs.push(setTimeout(f, ms)); }
    function finir() { minuteurs.forEach(clearTimeout); minuteurs = []; if (window.Voix) Voix.arreter(); onFini(); }

    racine.innerHTML = "";
    var page = el("div", "ouv"); racine.appendChild(page);
    var passer = el("button", "ouv-passer", "PASSER →"); passer.type = "button"; passer.addEventListener("click", finir);
    page.appendChild(passer);
    var carte = el("div", "ouv-carte"); page.appendChild(carte);
    var points = el("div", "ouv-points"); page.appendChild(points);

    function vider(n) {
      minuteurs.forEach(clearTimeout); minuteurs = [];
      carte.innerHTML = ""; carte.classList.remove("entre"); void carte.offsetWidth; carte.classList.add("entre");
      points.innerHTML = ""; for (var i = 1; i <= 4; i++) points.appendChild(el("span", i === n ? "actif" : ""));
    }
    function bouton(txt, f) { var b = el("button", "btn principal", txt); b.type = "button"; b.addEventListener("click", f); return b; }

    function c1() {
      vider(1);
      carte.appendChild(el("div", "etiquette", "ARCHIVES SOREL · QUAI NORD"));
      carte.appendChild(el("h1", null, "Poste de nuit : tu commences ce soir"));
      carte.appendChild(el("p", null, "Tu avais besoin d'un travail. L'annonce tenait en une ligne : « Surveillance de nuit. Aucune connaissance en informatique demandée. »"));
      carte.appendChild(el("p", null, "Tu as répondu hier soir. La réponse est arrivée sept minutes plus tard."));
      carte.appendChild(el("div", "ouv-signature", "A. Vasseur, directeur"));
      var b = bouton("Pousser la porte", c2); carte.appendChild(b); b.focus();
    }
    function c2() {
      vider(2);
      carte.appendChild(el("div", "etiquette", "L'ENTRÉE"));
      carte.appendChild(el("p", null, "À l'entrée, une machine attend. Elle imprime ton badge."));
      var badge = el("div", "ouv-badge");
      badge.appendChild(el("div", "ouv-badge-tete", "BADGE · POSTE DE NUIT"));
      var photo = el("div", "ouv-badge-photo"); badge.appendChild(photo);
      var nom = el("div", "ouv-badge-nom"); var txt = el("span", "ouv-badge-txt", ""); nom.appendChild(txt); badge.appendChild(nom);
      carte.appendChild(badge);
      var greffe = el("p", "ouv-greffe"); carte.appendChild(greffe);
      var zoneB = el("div"); carte.appendChild(zoneB);
      var lettres = (prenom || "?").toUpperCase(), i = 0;
      (function taper() { if (i <= lettres.length) { txt.textContent = lettres.slice(0, i++); son("tick"); plus(90, taper); } else apres(); })();
      function apres() {
        plus(500, function () { nom.appendChild(el("span", "ouv-badge-barre")); });
        plus(1100, function () { badge.appendChild(el("div", "ouv-badge-tampon", "Recrue")); son("stamp", 0.8); });
        plus(1700, function () { greffe.textContent = "LE GREFFE : « Période d'essai. Votre nom sera affiché après cinq nuits. »"; if (window.Voix) Voix.dire("Période d'essai. Votre nom sera affiché après cinq nuits."); });
        plus(2400, function () { var b = bouton("Monter au poste", c3); zoneB.appendChild(b); b.focus(); });
      }
    }
    function c3() {
      vider(3);
      carte.appendChild(el("div", "etiquette", "LE POSTE DE CONTRÔLE"));
      carte.appendChild(el("p", null, "Ton poste. Prends tes marques : touche les trois objets."));
      var objets = [
        ["L'écran", "Au bout du couloir, un petit robot dort. Sur l'écran, il ne bouge pas."],
        ["La radio", "Gravé sur le boîtier, un seul mot : « Réponds. »"],
        ["La note", "Une écriture penchée : « Ne vous intéressez pas au serveur 12. » — A. V."]
      ];
      var rang = el("div", "ouv-objets"), vus = 0, zoneB = el("div");
      objets.forEach(function (o) {
        var b = el("button", "ouv-objet"); b.type = "button"; b.appendChild(el("b", null, o[0]));
        var d = el("span", null, ""); b.appendChild(d);
        b.addEventListener("click", function () {
          if (b.classList.contains("vu")) return;
          b.classList.add("vu"); d.textContent = o[1]; son("tick"); vus++;
          if (vus === 3) { var s = bouton("Attendre minuit", c4); zoneB.appendChild(s); s.focus(); }
        });
        rang.appendChild(b);
      });
      carte.appendChild(rang); carte.appendChild(zoneB);
    }
    function c4() {
      vider(4);
      carte.classList.add("nuit");
      carte.appendChild(el("div", "etiquette", "23:59"));
      carte.appendChild(el("p", "ouv-grand", "Tout est calme. Le robot au bout du couloir dort."));
      var l2 = el("p", "ouv-grand", ""); carte.appendChild(l2);
      plus(1500, function () { l2.textContent = "La radio grésille."; son("radio"); });
      plus(3600, finir);
      var b = el("button", "btn second", "Continuer"); b.type = "button"; b.addEventListener("click", finir); carte.appendChild(b);
    }
    carte.addEventListener("animationend", function () { carte.classList.remove("entre"); });
    c1();
  }

  // ---------------------------------------------------------------- Première liaison
  var ECHANGES = [
    { echo: "Ton poste est le seul du réseau que personne ne surveille. Je ne te connais pas. C'est justement pour ça que tu m'intéresses. On m'appelle Écho.",
      reponses: [
        ["Tu es où ?", "Dans le bâtiment. Assez près pour voir ta sonde. Assez loin pour qu'on ne me voie pas."],
        ["Pourquoi Écho ?", "Parce que je réponds toujours. … Le reste, plus tard."]
      ] },
    { echo: "Moi, je ne peux toucher à rien : on me repérerait. Toi, tu restes au poste. La sonde, elle, peut aller partout. Tu lui donnes des ordres, elle les suit. Exactement, et dans l'ordre.",
      reponses: [
        ["Je n'ai jamais fait ça.", "Je sais. C'est précisément ce qu'il me faut."],
        ["D'accord.", "Bien. Chaque minute de radio est une minute où on peut m'entendre. Ne la gaspille pas."]
      ] },
    { echo: "Trois choses. Quand la sonde se trompe, ce n'est pas une faute : c'est un indice. Si tu bloques, demande : j'ai toujours trois indices, du plus discret au plus clair. Et si la radio coupe, tu attends.",
      reponses: [["Compris.", null]] }
  ];

  function liaison(racine, onFini) {
    var minuteurs = [], fini = false;
    function plus(ms, f) { minuteurs.push(setTimeout(f, ms)); }
    function finir() { if (fini) return; fini = true; minuteurs.forEach(clearTimeout); minuteurs = []; if (window.Voix) Voix.arreter(); onFini(); }
    // les voix de la liaison sont préparées dès l'ouverture (pas d'attente entre deux répliques)
    if (window.Voix) ECHANGES.forEach(function (e) { Voix.preparer(e.echo); e.reponses.forEach(function (r) { if (r[1]) Voix.preparer(r[1]); }); });

    racine.innerHTML = "";
    var page = el("div", "liaison"); racine.appendChild(page);
    var passer = el("button", "ouv-passer clair", "PASSER →"); passer.type = "button"; passer.addEventListener("click", finir); page.appendChild(passer);
    var boite = el("div", "liaison-boite"); page.appendChild(boite);
    var tete = el("div", "liaison-tete"); tete.appendChild(el("div", "liaison-titre", "LIAISON RADIO CHIFFRÉE · ÉCHO"));
    var barres = el("div", "liaison-barres"); for (var i = 0; i < 4; i++) barres.appendChild(el("span")); tete.appendChild(barres);
    boite.appendChild(tete);
    var corps = el("div", "liaison-corps");
    var past = el("div", "liaison-pastille"); var im = el("img"); im.src = "assets/echo_base.webp"; im.alt = "Écho"; past.appendChild(im); corps.appendChild(past);
    var fil = el("div", "liaison-fil"); fil.setAttribute("aria-live", "polite"); corps.appendChild(fil);
    boite.appendChild(corps);
    var choix = el("div", "liaison-choix"); boite.appendChild(choix);

    // une réplique d'Écho, tapée au rythme de la voix (toucher le texte = tout afficher)
    // avec voix : le texte s'écrit au rythme de la voix, et on attend la fin de la voix ; toucher le texte = tout afficher et couper la voix
    function dire(texte, ensuite) {
      var p = el("p", "liaison-echo"), n = 0, saute = false, voixFinie = true, texteFini = false, parti = false, pas = 0; fil.appendChild(p);
      page.classList.add("parle");
      function suite() { if (parti || !voixFinie || !texteFini) return; parti = true; page.classList.remove("parle"); ensuite(); if (choix.scrollIntoView) choix.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      p.addEventListener("click", function () { saute = true; if (window.Voix) Voix.arreter(); voixFinie = true; });
      function taper() {
        if (fini) return;
        if (saute) n = texte.length;
        p.textContent = texte.slice(0, n);
        if (n < texte.length) { n += 1; plus(pas || (texte.charAt(n - 1) === "." ? 260 : 26), taper); } else { texteFini = true; plus(350, suite); }
      }
      var demarrage = window.Voix ? Voix.dire(texte, function () { voixFinie = true; plus(250, suite); }) : Promise.resolve({ duree: 0 });
      demarrage.then(function (r) {
        if (r.duree > 0) { voixFinie = false; pas = Math.max(12, r.duree * 1000 * 0.9 / texte.length); if (saute) { Voix.arreter(); voixFinie = true; } }
        taper();
      });
    }
    function moi(texte) { fil.appendChild(el("p", "liaison-moi", texte)); }
    function echange(k) {
      if (k >= ECHANGES.length) { couper(); return; }
      var e = ECHANGES[k];
      if (k > 0) fil.appendChild(el("div", "liaison-sep"));
      dire(e.echo, function () {
        e.reponses.forEach(function (r) {
          var b = el("button", "btn jaune", r[0]); b.type = "button";
          b.addEventListener("click", function () {
            choix.innerHTML = ""; moi(r[0]); son("tick");
            if (r[1]) dire(r[1], function () { plus(500, function () { echange(k + 1); }); });
            else plus(300, function () { echange(k + 1); });
          });
          choix.appendChild(b);
        });
        if (choix.firstChild) choix.firstChild.focus();
      });
    }
    function couper() {
      son("stamp", 0.3); page.classList.add("coupee");
      fil.appendChild(el("p", "liaison-coupe", "— LIAISON COUPÉE —"));
      plus(1400, finir);
    }
    son("radio");
    plus(700, function () { echange(0); });
  }

  window.EcranPrologue = { monter: prologue };
  window.EcranLiaison = { monter: liaison };
})();
