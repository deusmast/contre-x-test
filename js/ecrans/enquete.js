// Enquête « Le serveur 12 » : 1 · fouiller la salle, 2 · remettre la nuit dans l'ordre, 3 · programme (pièce « enq »), 4 · lire le disque.
(function () {
  var HORLOGE = '<svg viewBox="0 0 1376 768" aria-hidden="true" style="position:absolute;left:0;top:0;width:100%;height:100%"><circle cx="1095.7" cy="161.7" r="51" fill="#E7E1CF"/><g stroke="#16130F" stroke-width="4" stroke-linecap="round"><line x1="1095.7" y1="123.7" x2="1095.7" y2="114.7"/><line x1="1114.7" y1="128.8" x2="1119.2" y2="121.0"/><line x1="1128.6" y1="142.7" x2="1136.4" y2="138.2"/><line x1="1133.7" y1="161.7" x2="1142.7" y2="161.7"/><line x1="1128.6" y1="180.7" x2="1136.4" y2="185.2"/><line x1="1114.7" y1="194.6" x2="1119.2" y2="202.4"/><line x1="1095.7" y1="199.7" x2="1095.7" y2="208.7"/><line x1="1076.7" y1="194.6" x2="1072.2" y2="202.4"/><line x1="1062.8" y1="180.7" x2="1055.0" y2="185.2"/><line x1="1057.7" y1="161.7" x2="1048.7" y2="161.7"/><line x1="1062.8" y1="142.7" x2="1055.0" y2="138.2"/><line x1="1076.7" y1="128.8" x2="1072.2" y2="121.0"/><line x1="1095.7" y1="161.7" x2="1098.2" y2="137.8"/><line x1="1095.7" y1="161.7" x2="1133.7" y2="149.3"/></g></svg>';
  var ZONES = [
    ["porte", "L'armoire", "La porte du serveur n'a aucune trace de forçage.", "Pas forcée. Donc quelqu'un avait le droit d'entrer. Ou le prétendait.", [41, 11, 26, 68]],
    ["bureau", "Le bureau", "Une tasse de café, encore pleine. Froide.", "On ne laisse pas un café plein. Sauf si on part vite.", [13, 50, 29, 35]],
    ["sol", "Le sol", "Des traces de petites chenilles. Plus vieilles que ta sonde.", "Ce ne sont pas les tiennes. Continue.", [44, 80, 22, 18]],
    ["horloge", "L'horloge", "Arrêtée sur 00:12.", "Douze minutes après minuit. Retiens ça.", [73, 10, 14, 37]]
  ];
  var EV = ["Un badge ouvre la porte du couloir.", "Quelqu'un entre dans la salle.", "L'alarme est coupée depuis l'intérieur de la salle.", "Le serveur 12 est ouvert, sans déclencher l'alarme.", "Un dossier devient entièrement blanc."];
  var MELANGE = [3, 0, 4, 2, 1];
  var INDICES = { 1: "Commence par les quatre zones.", 2: "Pense à une visite : d'abord la porte, puis la personne, puis ce qu'elle fait." };
  var RELIRE = ["instruction", "executer", "sequence", "bug", "programme"];

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function monter(racine, actions) {
    var S = { phase: 1, seen: {}, seq: [], fb: "", hint: false, echo: "Ne touche à rien avant d'avoir regardé.", beat: 0, mauvais: 0, clue: "Quatre zones à examiner." };
    var timers = [];
    function plus(ms, fn) { timers.push(setTimeout(fn, ms)); }
    var dejaDit = null;   // la voix d'une réplique ne se rejoue pas à chaque rafraîchissement
    function quitter() { timers.forEach(clearTimeout); timers = []; if (window.Voix) Voix.arreter(); Sons.fermer(); actions.retour(); }

    function cadre(titreEtape, contenu, imgEcho) {
      racine.innerHTML = "";
      var page = el("div", "piece"); racine.appendChild(page);
      var barre = el("div", "piece-barre"); var g = el("div", "barre-gauche");
      var q = el("button", "quitter", "← DOSSIER"); q.type = "button"; q.addEventListener("click", quitter); g.appendChild(q);
      g.appendChild(el("h1", null, "Affaire 1 · Enquête · Le serveur 12")); barre.appendChild(g);
      var d = el("div", "enq-droite-barre"); d.appendChild(el("span", "enq-etape", titreEtape));
      var son = el("button", "enq-son", Sons.muet ? "SON : NON" : "SON : OUI"); son.type = "button";
      son.addEventListener("click", function () { Sons.muet = !Sons.muet; son.textContent = Sons.muet ? "SON : NON" : "SON : OUI"; });
      d.appendChild(son); barre.appendChild(d); page.appendChild(barre);
      var corps = el("div", "enq-corps"); page.appendChild(corps);
      var main = el("div", "zone enq-main"); corps.appendChild(main);
      var cote = el("div", "colonne"); corps.appendChild(cote);
      var radio = el("div", "enq-radio"); radio.appendChild(el("div", "enq-radio-titre", "ÉCHO · RADIO")); radio.appendChild(el("div", "enq-radio-texte", "« " + S.echo + " »")); cote.appendChild(radio);
      if (window.Voix && S.echo !== dejaDit) { dejaDit = S.echo; Voix.dire(S.echo); }
      var im = el("img", "enq-echo"); im.src = imgEcho || "assets/echo_base.webp"; im.alt = "Écho"; cote.appendChild(im);
      contenu(main, cote);
      return { main: main, cote: cote };
    }

    function aide(cote) {
      if (S.phase >= 3) return;
      var b = el("button", "btn second", "Demander un indice"); b.type = "button";
      b.addEventListener("click", function () { S.hint = true; render(); }); cote.appendChild(b);
      if (S.hint) cote.appendChild(el("div", "aide-texte", INDICES[S.phase]));
    }
    function bandeau(main) { if (S.fb) main.appendChild(el("div", "enq-fb", "!  " + S.fb)); }

    // ---------- 1 · la salle
    function phase1() {
      cadre("ÉTAPE 1 / 3", function (main, cote) {
        main.appendChild(el("h2", "enq-titre", "1 · Fouille la salle"));
        main.appendChild(el("p", "note-petite", "Touche les quatre zones de la salle. Regarde avant d'agir."));
        var salle = el("div", "enq-salle");
        var im = el("img"); im.src = "assets/decor_salle_serveur12.webp"; im.alt = "La salle du serveur 12 : un bureau, une armoire ouverte, une horloge"; salle.appendChild(im);
        var h = el("div", "enq-horloge"); h.innerHTML = HORLOGE; salle.appendChild(h);
        ZONES.forEach(function (z) {
          var on = !!S.seen[z[0]], p = z[4];
          var b = el("button", "enq-zone" + (on ? " vue" : "")); b.type = "button"; b.setAttribute("aria-label", z[1]);
          b.style.left = p[0] + "%"; b.style.top = p[1] + "%"; b.style.width = p[2] + "%"; b.style.height = p[3] + "%";
          b.appendChild(el("span", null, (on ? "✓ " : "") + z[1]));
          b.addEventListener("click", function () { Sons.jouer("tick"); S.seen[z[0]] = true; S.clue = z[2]; S.echo = z[3]; render(); });
          salle.appendChild(b);
        });
        main.appendChild(salle);
        var c = el("div", "enq-indice", S.clue); c.setAttribute("aria-live", "polite"); main.appendChild(c);
        if (Object.keys(S.seen).length === ZONES.length) {
          var go = el("button", "btn principal", "Reconstituer la nuit"); go.type = "button";
          go.addEventListener("click", function () { Sons.jouer("radio"); S.phase = 2; S.hint = false; S.echo = "Une nuit, c'est une suite. Remets-la dans l'ordre."; render(); });
          main.appendChild(go);
        }
        aide(cote);
      });
    }

    // ---------- 2 · l'ordre des événements
    function phase2() {
      cadre("ÉTAPE 2 / 3", function (main, cote) {
        main.appendChild(el("h2", "enq-titre", "2 · Reconstitue la nuit"));
        main.appendChild(el("p", "note-petite", "Le journal est en désordre. Touche les événements dans l'ordre où ils se sont passés."));
        var deux = el("div", "enq-deux"); main.appendChild(deux);
        var gch = el("div", "enq-frags"); gch.appendChild(el("div", "etiquette", "FRAGMENTS")); deux.appendChild(gch);
        MELANGE.filter(function (i) { return S.seq.indexOf(i) < 0; }).forEach(function (i, k) {
          var b = el("button", "enq-frag", EV[i]); b.type = "button"; b.style.transform = "rotate(" + (k % 2 ? 0.6 : -0.6) + "deg)";
          b.addEventListener("click", function () {
            if (i !== S.seq.length) { Sons.jouer("stamp", 0.45); S.mauvais++; S.fb = "Impossible à ce moment-là. Qu'est-ce qui devait se passer avant ?"; S.echo = "Non. Réfléchis. On ne fait rien dans une salle avant d'y être."; render(); return; }
            S.seq.push(i); S.fb = ""; Sons.jouer("tick");
            if (S.seq.length === EV.length) {
              Sons.jouer("ok"); S.echo = "Voilà la nuit. Maintenant, le programme."; render();
              plus(1600, function () { phase3(); });
            } else render();
          });
          gch.appendChild(b);
        });
        var jr = el("div", "enq-journal" + (S.mauvais && S.fb ? " secoue" : "")); jr.appendChild(el("div", "enq-radio-titre", "JOURNAL DE LA NUIT")); deux.appendChild(jr);
        EV.forEach(function (e, i) { var l = el("div", "enq-slot"); l.appendChild(el("span", "n", String(i + 1))); l.appendChild(el("span", null, S.seq[i] !== undefined ? EV[S.seq[i]] : "")); jr.appendChild(l); });
        bandeau(main); aide(cote);
      });
    }

    // ---------- 3 · le programme (même moteur que les pièces)
    var stats = { rates: 0, aide: 0 };
    function phase3() {
      S.phase = 3;
      EcranPiece.monter(racine, window.PIECES.enq, {
        onQuitter: quitter,
        onResolue: function (p, st) { stats = st; },
        apresSucces: function () { revele(); },
        libelleSuite: "Lire le disque"
      });
    }

    // ---------- 4 · le disque
    function revele() {
      S.phase = 4; S.beat = 1; S.echo = "Lis-moi ce qu'il y a sur le disque."; Sons.jouer("dread");
      function dessiner() {
        cadre("PIÈCE À CONVICTION", function (main, cote) {
          var noir = el("div", "enq-disque"); main.classList.add("enq-main-noir");
          noir.appendChild(el("div", "enq-disque-titre", "DISQUE LU · DERNIÈRE OUVERTURE"));
          noir.appendChild(el("div", "enq-disque-texte", "00:12 · ouvert DE L'INTÉRIEUR\nbadge utilisé : N. FERRAND"));
          if (S.beat >= 2) noir.appendChild(el("div", "enq-disque-statut", "Statut du badge : titulaire disparue depuis 41 jours."));
          if (S.beat >= 3) noir.appendChild(el("div", "enq-disque-tampon", "Disparue"));
          main.appendChild(noir);
          if (S.beat >= 4) {
            var classee = stats.aide < 3 && stats.rates <= 4;
            var v = el("div", "enq-verdict"); v.appendChild(el("div", "enq-liaison", "LIAISON COUPÉE."));
            v.appendChild(el("div", "enq-verdict-titre", classee ? "Affaire classée" : "Affaire à revoir"));
            if (!classee) {
              v.appendChild(el("p", null, "Tu as eu besoin de beaucoup d'aide sur le programme. Pas de note : relis simplement ces fiches avant l'affaire suivante."));
              var l = el("div", "enq-relire"); RELIRE.forEach(function (id) { l.appendChild(el("span", null, FICHES[id].mot)); }); v.appendChild(l);
            } else v.appendChild(el("p", null, "Tu as lu un vrai programme, trouvé un bug et rouvert le dossier. Une preuve entre dans ton Dossier."));
            var bt = el("button", "btn jaune", "Retour au dossier"); bt.type = "button"; bt.addEventListener("click", quitter); v.appendChild(bt);
            main.appendChild(v);
          }
        }, "assets/echo_esquive.webp");
      }
      dessiner();
      plus(2600, function () { S.beat = 2; S.echo = "Ferrand..."; Sons.jouer("tick"); dessiner(); });
      plus(4800, function () {
        S.beat = 3; S.echo = "Ce badge. Pose-le. Pose-le, s'il te plaît."; Sons.jouer("stamp", 0.7);
        Sauvegarde.ajouterPreuve("badge_ferrand"); dessiner();
      });
      plus(8200, function () {
        S.beat = 4; S.echo = "..."; Sons.jouer("radio");
        Sauvegarde.resoudre("enq", null);
        Sauvegarde.noter("enq", { revoir: !(stats.aide < 3 && stats.rates <= 4) });
        dessiner();
      });
    }

    function render() { if (S.phase === 1) phase1(); else if (S.phase === 2) phase2(); }
    render();
  }
  window.EcranEnquete = { monter: monter };
})();
