// Écran d'une pièce : affiche les données d'une pièce et rejoue la simulation pas à pas.
// Deux façons de jouer, selon la pièce :
//   - « suite d'ordres » : on remplit des emplacements (toucher ou glisser) ;
//   - « programme » (affichage_mode: "programme") : un programme est déjà écrit, on déplace / retire / ajoute des lignes.
(function () {
  var IMG = { eveillee: "assets/sonde_reveillee.webp", endormie: "assets/sonde_endormie.webp", bloquee: "assets/sonde_bloquee.webp", reussite: "assets/sonde_reussite.webp" };
  var FLECHE = { N: "↑", E: "→", S: "↓", O: "←" };
  var GAP = 8, HAUT = 78;
  var ECHECS_PAR_DEFAUT = {
    vide: "Ajoute d'abord quelques ordres.",
    mur: "La sonde heurte un mur à la ligne {ligne}. Suis ton trajet sur la carte jusque-là.",
    porte: "La porte est fermée à la ligne {ligne}. Que faut-il faire avant d'avancer ?",
    trop: "La sonde était arrivée, puis elle a continué : il y a un ordre en trop.",
    court: "Elle s'est arrêtée avant le serveur. Il manque des ordres.",
    endormie: "La sonde dort encore. Il faut d'abord la démarrer."
  };

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function attendre(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function monter(racine, piece, opts) {
    opts = opts || {};
    var plan = MoteurPiece.lirePlan(piece);
    var prog = piece.affichage_mode === "programme";
    var local = piece.affichage === "local";
    var maxOrdres = prog ? (piece.lignes_max || 8) : piece.emplacements_max;
    var S = { seq: [], uid: [], fixes: prog ? (piece.lignes_fixes || 0) : 0, aide: 0, rates: 0, enCours: false, fini: false, aidesVues: {} };
    function depart() {
      S.seq = []; S.uid = [];
      if (prog) piece.programme.forEach(function (l) { S.seq.push(l.bloc); S.uid.push(l.uid); });
    }
    var prochainUid = 100;
    depart();
    if (window.Journal) Journal.debut(piece.id);
    if (window.Voix) Voix.dire(piece.radio);   // voix d'Écho, si elle est enregistrée (data/voix.js)

    racine.innerHTML = "";
    var page = el("div", "piece"); racine.appendChild(page);

    // --- barre du haut
    var barre = el("div", "piece-barre");
    var gb = el("div", "barre-gauche");
    if (opts.onQuitter) { var q = el("button", "quitter", "← DOSSIER"); q.type = "button"; q.addEventListener("click", function () { if (window.Journal) Journal.abandon({ rates: S.rates, aide: S.aide }); if (window.Voix) Voix.arreter(); opts.onQuitter(); }); gb.appendChild(q); }
    gb.appendChild(el("h1", null, "Affaire " + piece.affaire + " · " + (piece.etiquette || "Pièce " + piece.numero) + " · " + piece.titre));
    barre.appendChild(gb);
    var modes = el("div", "modes");
    ["TOUCHER", "COMPLÉTER", "ÉCRIRE"].forEach(function (m) { modes.appendChild(el("span", m === piece.mode ? "actif" : "", m)); });
    barre.appendChild(modes); page.appendChild(barre);

    var corps = el("div", "piece-corps"); page.appendChild(corps);

    // --- colonne gauche : radio + idée en image
    var gauche = el("div", "colonne"); corps.appendChild(gauche);
    var radio = el("div", "radio");
    radio.appendChild(el("div", "etiquette", "ÉCHO · RADIO"));
    radio.appendChild(el("p", null, "« " + piece.radio + " »"));
    gauche.appendChild(radio);
    var idee = el("div", "carte");
    idee.appendChild(el("div", "etiquette", piece.idee.titre.toUpperCase()));
    var rec = el("div", "recette");
    piece.idee.etapes.forEach(function (t, i) { if (i) rec.appendChild(el("div", "fl", "›")); rec.appendChild(el("div", null, t)); });
    idee.appendChild(rec); idee.appendChild(el("p", null, piece.idee.texte));
    gauche.appendChild(idee);

    // --- colonne centrale : jeu
    var zone = el("div", "zone"); corps.appendChild(zone);

    var casesDom = {}, robot = null, robotImg = null, cap = null, plateau = null, scene = null, alarme = null;
    // « terrain » = le message (échec ou réussite) juste au-dessus de la carte, là où le regard suit la sonde
    var terrain = el("div", "terrain"); zone.appendChild(terrain);
    var retourBox = el("div"); retourBox.setAttribute("role", "status"); retourBox.setAttribute("aria-live", "polite"); terrain.appendChild(retourBox);
    if (local) {
      scene = el("div", "scene-locale"); scene.appendChild(el("div", "etiquette", piece.lieu || ""));
      robotImg = el("img"); robotImg.alt = "La sonde"; scene.appendChild(robotImg); terrain.appendChild(scene);
    } else {
      var haut = el("div", "plateau-rang");
      plateau = el("div", "plateau");
      plateau.style.gridTemplateColumns = "repeat(" + plan.largeur + ",minmax(0,1fr))";
      plateau.style.maxWidth = (plan.largeur * 150) + "px";
      plateau.style.flex = "1 1 " + Math.min(plan.largeur * 90, 420) + "px";
      piece.plan.forEach(function (ligne, y) {
        ligne.split("").forEach(function (c, x) {
          var d = el("div", "case"), k = x + "," + y;
          if (c === "#") d.classList.add("mur");
          if (c === "D") d.classList.add("porte");
          if (c === "S") { d.classList.add("serveur"); d.textContent = (piece.etiquettes && piece.etiquettes.S) || (piece.etiquettes_cases && piece.etiquettes_cases[k]) || "SERVEUR"; }
          else if (piece.etiquettes_cases && piece.etiquettes_cases[k]) d.textContent = piece.etiquettes_cases[k];
          casesDom[k] = d; plateau.appendChild(d);
        });
      });
      robot = el("div", "robot"); robotImg = el("img"); robotImg.alt = "La sonde"; cap = el("span", "cap");
      robot.appendChild(robotImg); robot.appendChild(cap); plateau.appendChild(robot);
      haut.appendChild(plateau);
      if (piece.legende || piece.alarme) {
        var cote = el("div", "plateau-cote");
        if (piece.alarme) { alarme = el("div", "alarme", "Alarme dans 2 min"); cote.appendChild(alarme); }
        if (piece.legende) { var lg = el("div", "legende"); lg.appendChild(el("b", null, "LA CARTE")); lg.appendChild(el("div", null, piece.legende)); cote.appendChild(lg); }
        haut.appendChild(cote);
      }
      terrain.appendChild(haut);
    }


    var suite = null;
    if (!prog) {
      var blocSuite = el("div");
      blocSuite.appendChild(el("div", "etiquette", "TA SUITE D'ORDRES (TOUCHE UN ORDRE POUR LE RETIRER)"));
      suite = el("div", "suite"); suite.style.gridTemplateColumns = "repeat(" + (maxOrdres <= 5 ? maxOrdres : 5) + ",minmax(0,1fr))";
      if (maxOrdres < 5) suite.style.maxWidth = (maxOrdres * 170) + "px";
      suite.style.marginTop = "8px"; blocSuite.appendChild(suite); zone.appendChild(blocSuite);
    }

    var code = el("div", "code"); zone.appendChild(code);

    var blocPal = el("div");
    blocPal.appendChild(el("div", "etiquette", prog ? "AJOUTER UN ORDRE À LA FIN" : "LES ORDRES POSSIBLES : TOUCHE OU GLISSE POUR AJOUTER"));
    var palette = el("div", "palette"); palette.style.marginTop = "8px";
    var boutonsBloc = [];
    piece.blocs.forEach(function (id) {
      var b = el("button", "bloc"); b.type = "button";
      b.appendChild(el("b", null, BLOCS[id].label)); b.appendChild(el("small", null, BLOCS[id].code));
      if (prog) b.addEventListener("click", function () { ajouter(id); });
      else glisser(b, function () { return { type: "palette", id: id }; }, function () { ajouter(id); });
      b.dataset.bloc = id; boutonsBloc.push(b); palette.appendChild(b);
    });
    blocPal.appendChild(palette); zone.appendChild(blocPal);

    var actions = el("div", "actions");
    var btnLancer = el("button", "btn principal", "Lancer la sonde"); btnLancer.type = "button";
    var btnEffacer = el("button", "btn second", prog ? "Remettre le programme de départ" : "Tout effacer"); btnEffacer.type = "button";
    actions.appendChild(btnLancer); actions.appendChild(btnEffacer);
    var indic = el("div", "indic", piece.indication || ""); actions.appendChild(indic);
    zone.appendChild(actions);

    var fin = el("div", "fin"); zone.appendChild(fin);

    // --- colonne droite : aide en 3 marches
    var droite = el("div", "colonne aide"); corps.appendChild(droite);
    var tete = el("div", "aide-tete"); tete.appendChild(el("h2", null, "Besoin d'aide ?"));
    var echoImg = el("img"); echoImg.src = "assets/echo_base.webp"; echoImg.alt = "Écho"; tete.appendChild(echoImg);
    droite.appendChild(tete);
    droite.appendChild(el("div", "note", "Aucune pénalité. Prends autant d'aide que tu veux."));
    var boutonsAide = ["1 · Un indice", "2 · Un exemple", "3 · La solution expliquée"].map(function (t, i) {
      var b = el("button", null, t); b.type = "button";
      b.addEventListener("click", function () { montrerAide(i + 1); });
      droite.appendChild(b); return b;
    });
    var aideTexte = el("div"); droite.appendChild(aideTexte);

    // --- affichage
    function positionner(etat) {
      if (local) return;
      var W = plan.largeur;
      robot.style.width = "calc((100% - " + (GAP * (W - 1)) + "px)/" + W + ")";
      robot.style.height = HAUT + "px";
      robot.style.left = "calc((100% - " + (GAP * (W - 1)) + "px)/" + W + "*" + etat.x + " + " + (GAP * etat.x) + "px)";
      robot.style.top = (etat.y * (HAUT + GAP)) + "px";
      cap.textContent = FLECHE[etat.dir];
      cap.style.display = piece.afficher_direction ? "" : "none";
      for (var k in etat.portes) {
        var d = casesDom[k]; if (!d) continue;
        d.classList.toggle("ouverte", !!etat.portes[k]);
        d.textContent = etat.portes[k] ? "PORTE OUVERTE" : "PORTE FERMÉE";
      }
    }
    function majPointilles() {
      for (var k in casesDom) casesDom[k].classList.remove("pointille");
      if (S.aide >= 2 && !S.fini && piece.chemin) piece.chemin.forEach(function (k) { if (casesDom[k]) casesDom[k].classList.add("pointille"); });
    }
    function majSuite() {
      if (suite) {
        suite.innerHTML = "";
        for (var i = 0; i < maxOrdres; i++) {
          var id = S.seq[i], e;
          if (id) {
            e = el("button", "emplacement plein"); e.type = "button";
            e.appendChild(el("span", null, BLOCS[id].label)); e.appendChild(el("small", null, BLOCS[id].code));
            (function (idx) { glisser(e, function () { return { type: "slot", idx: idx }; }, function () { retirer(idx); }); })(i);
            e.disabled = S.enCours || S.fini;
          } else e = el("div", "emplacement", String(i + 1));
          suite.appendChild(e);
        }
      }
      majCode(null, null);
      var plein = S.seq.length >= maxOrdres;
      boutonsBloc.forEach(function (b) {
        b.disabled = plein || S.enCours || S.fini;
        b.classList.toggle("pulse", !!piece.pulse && !S.seq.length && !S.fini);
        b.classList.toggle("surligne", piece.aide3 === "bloc" && S.aide >= 3 && !S.fini);
      });
      btnLancer.disabled = S.enCours || S.fini; btnEffacer.disabled = S.enCours;
      indic.textContent = (S.fini || retourBox.firstChild) ? "" : (piece.indication || (S.seq.length + " ordre(s). Relis tout avant de lancer."));
    }
    function majCode(courante, fautive, clignote) {
      code.innerHTML = "";
      code.appendChild(el("div", "titre", piece.titre_code || (prog ? "LE PROGRAMME, EN VRAI PYTHON" : "TON PROGRAMME, EN VRAI PYTHON")));
      if (!S.seq.length) { var l0 = el("div", "ligne"); l0.appendChild(el("span", "n", "1")); l0.appendChild(el("span", "t", "# rien pour l'instant")); code.appendChild(l0); return; }
      S.seq.forEach(function (id, i) {
        var entouree = prog && S.aide >= 3 && !S.fini && piece.entourer && piece.entourer.indexOf(S.uid[i]) >= 0;
        var l = el("div", "ligne" + (i === courante ? " courante" : "") + (i === fautive ? " fautive" + (clignote ? " clignote" : "") : "") + (entouree ? " entouree" : ""));
        l.appendChild(el("span", "n", String(i + 1)));
        l.appendChild(el("span", "t", BLOCS[id].code));
        if (prog) {
          if (i < S.fixes) l.appendChild(el("span", "deja", "déjà écrit"));
          else {
            var bonus = el("span", "outils");
            [["↑", "Monter la ligne", function () { deplacer(i, -1); }, i <= S.fixes], ["↓", "Descendre la ligne", function () { deplacer(i, 1); }, i >= S.seq.length - 1], ["✕", "Retirer la ligne", function () { retirer(i); }, false]].forEach(function (o) {
              var b = el("button", o[0] === "✕" ? "outil retire" : "outil", o[0]); b.type = "button"; b.setAttribute("aria-label", o[1] + " " + (i + 1));
              b.disabled = S.enCours || S.fini || o[3]; b.addEventListener("click", o[2]); bonus.appendChild(b);
            });
            l.appendChild(bonus);
          }
        }
        code.appendChild(l);
      });
    }
    function message(type, texte, plus) {
      retourBox.innerHTML = ""; if (!type) { indic.textContent = piece.indication || ""; return; }
      if (type === "echec") {   // Écho parle, en grand, au-dessus de la carte (docs/16, écran 6e)
        plus = plus || {};
        var er = el("div", "echec-radio" + (plus.statique ? " statique" : ""));
        var ei = el("img"); ei.src = "assets/echo_base.webp"; ei.alt = ""; er.appendChild(ei);
        var eb = el("div"); eb.appendChild(el("div", "echec-radio-titre", "ÉCHO · RADIO"));
        eb.appendChild(el("div", "echec-radio-texte", texte));
        if (plus.ligne && texte.indexOf("ligne") < 0) eb.appendChild(el("div", "echec-radio-ligne", "Regarde la ligne " + plus.ligne + " de ton programme."));
        if (plus.premier) eb.appendChild(el("div", "echec-radio-plus", "« Tu vois ? Elle s'est arrêtée là où ça cloche. Le reste, c'est à toi. »"));
        er.appendChild(eb); retourBox.appendChild(er); indic.textContent = "";
        var rc = terrain.getBoundingClientRect();
        if (rc.top < 0 || rc.top > window.innerHeight * 0.6) terrain.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      var r = el("div", "retour " + type);
      r.appendChild(el("div", "pastille", type === "ok" ? "✓" : "!")); r.appendChild(el("div", null, texte));
      retourBox.appendChild(r); indic.textContent = "";
    }
    function etatSonde(nom) { robotImg.src = IMG[nom]; }
    function remettre() {
      if (!local) positionner(MoteurPiece.simuler(piece, []).depart);
      etatSonde(piece.reveillee ? "eveillee" : "endormie");
      if (robot) robot.classList.remove("secoue");
      message(null); majCode(null, null);
      for (var h in casesDom) casesDom[h].classList.remove("halo");
      Array.prototype.forEach.call(zone.querySelectorAll(".tampon-indice"), function (t) { t.parentNode.classList.remove("a-indice"); t.parentNode.removeChild(t); });
      if (alarme) { alarme.classList.remove("sonne"); }
    }
    function montrerAide(n) {
      S.aide = Math.max(S.aide, n); S.aidesVues[n] = true;
      boutonsAide.forEach(function (b, i) { b.classList.toggle("vu", i + 1 <= S.aide); });
      aideTexte.innerHTML = ""; aideTexte.appendChild(el("div", "aide-texte", piece.aides[n - 1]));
      majPointilles(); majSuite();
    }
    function halo(cible) { if (!cible) return; var d = casesDom[cible.x + "," + cible.y]; if (d) d.classList.add("halo"); }
    // tampon rouge « INDICE » sur la case où la sonde s'est arrêtée (ou sur la sonde, faute de case)
    function tamponIndice(cible) {
      var hote = (cible && casesDom[cible.x + "," + cible.y]) || robot || scene; if (!hote) return;
      hote.classList.add("a-indice"); hote.appendChild(el("span", "tampon-indice", "Indice"));
    }
    function texteEchec(raison, ligne) {
      var t = (piece.echecs && piece.echecs[raison]) || ECHECS_PAR_DEFAUT[raison] || ECHECS_PAR_DEFAUT.court;
      return t.replace("{ligne}", ligne);
    }

    // --- glisser-déposer (souris et doigt) ; le clavier garde Entrée / Espace
    function glisser(elt, source, tap) {
      elt.style.touchAction = "none";
      elt.addEventListener("click", function (e) { if (e.detail === 0) tap(); });
      elt.addEventListener("pointerdown", function (e) {
        if (S.enCours || S.fini || elt.disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
        var dep = { x: e.clientX, y: e.clientY }, ghost = null, drag = false, src = source();
        function slots() { return Array.prototype.slice.call(suite.children); }
        function cibleIdx(x, y) {
          var r = suite.getBoundingClientRect();
          if (x < r.left - 24 || x > r.right + 24 || y < r.top - 24 || y > r.bottom + 24) return -1;
          var best = 0, bd = 1e9;
          slots().forEach(function (c, i) { var b = c.getBoundingClientRect(), d = Math.hypot(x - (b.left + b.width / 2), y - (b.top + b.height / 2)); if (d < bd) { bd = d; best = i; } });
          return best;
        }
        function marquer(i) { slots().forEach(function (c, k) { c.classList.toggle("cible", k === i); }); }
        function bouger(ev) {
          if (!drag && Math.hypot(ev.clientX - dep.x, ev.clientY - dep.y) > 8) {
            drag = true; ghost = elt.cloneNode(true); ghost.classList.add("fantome"); ghost.style.width = elt.offsetWidth + "px"; document.body.appendChild(ghost);
          }
          if (drag) { ghost.style.left = (ev.clientX - ghost.offsetWidth / 2) + "px"; ghost.style.top = (ev.clientY - ghost.offsetHeight / 2) + "px"; marquer(cibleIdx(ev.clientX, ev.clientY)); }
        }
        function fin(ev) {
          document.removeEventListener("pointermove", bouger); document.removeEventListener("pointerup", fin); document.removeEventListener("pointercancel", annule);
          if (ghost) document.body.removeChild(ghost); marquer(-1);
          if (!drag) { tap(); return; }
          var i = cibleIdx(ev.clientX, ev.clientY);
          if (src.type === "palette") { if (i >= 0 && S.seq.length < maxOrdres) { S.seq.splice(Math.min(i, S.seq.length), 0, src.id); remettre(); majSuite(); } }
          else if (i < 0) retirer(src.idx);                                   // lâché hors de la suite : on retire
          else { var id = S.seq.splice(src.idx, 1)[0]; S.seq.splice(Math.min(i, S.seq.length), 0, id); remettre(); majSuite(); }
        }
        function annule() { document.removeEventListener("pointermove", bouger); document.removeEventListener("pointerup", fin); document.removeEventListener("pointercancel", annule); if (ghost) document.body.removeChild(ghost); marquer(-1); }
        document.addEventListener("pointermove", bouger); document.addEventListener("pointerup", fin); document.addEventListener("pointercancel", annule);
      });
    }

    // --- actions
    function ajouter(id) {
      if (S.enCours || S.fini || S.seq.length >= maxOrdres) return;
      S.seq.push(id); S.uid.push(prochainUid++); remettre(); majSuite();
    }
    function retirer(i) {
      if (S.enCours || S.fini || i < S.fixes) return;
      S.seq.splice(i, 1); S.uid.splice(i, 1); remettre(); majSuite();
    }
    function deplacer(i, d) {
      var j = i + d; if (S.enCours || S.fini || i < S.fixes || j < S.fixes || j >= S.seq.length) return;
      var a = S.seq[i]; S.seq[i] = S.seq[j]; S.seq[j] = a; var u = S.uid[i]; S.uid[i] = S.uid[j]; S.uid[j] = u;
      remettre(); majSuite();
    }
    btnEffacer.addEventListener("click", function () {
      if (prog) depart(); else { S.seq = []; S.uid = []; }
      remettre(); majSuite();
    });

    btnLancer.addEventListener("click", async function () {
      if (S.enCours || S.fini) return;
      if (!S.seq.length) { message("echec", texteEchec("vide", 0), { statique: true }); return; }
      remettre(); S.enCours = true; majSuite();
      if (window.Journal) Journal.lancer();
      if (alarme) alarme.classList.add("sonne");
      var res = MoteurPiece.simuler(piece, S.seq);
      for (var i = 0; i < res.etapes.length; i++) {
        var et = res.etapes[i];
        majCode(et.ligne, null);
        if (et.eveillee && local) etatSonde("eveillee");
        if (!et.note) positionner(et); else positionner(res.etapes[i - 1] || res.depart);
        await attendre(700);
      }
      S.enCours = false;
      if (alarme) alarme.classList.remove("sonne");
      if (res.reussi) reussite(res); else echec(res);
    });

    function reussite(res) {
      S.fini = true; majCode(null, null); etatSonde("reussite");
      var dernier = res.etapes.length ? res.etapes[res.etapes.length - 1] : res.depart, nbOuvertes = 0, nbPortes = 0;
      for (var k in dernier.portes) { nbPortes++; if (dernier.portes[k]) nbOuvertes++; }
      var contourne = piece.succes_sans_porte && nbPortes > 0 && nbOuvertes === 0;
      message("ok", contourne ? piece.succes_sans_porte : piece.succes);
      if (alarme) { alarme.textContent = "Alarme évitée"; alarme.classList.add("evitee"); }
      var st = el("div", "tampon", "Résolu"); zone.appendChild(st);
      if (window.Sons) { Sons.jouer("stamp", 1); if (piece.trouve) setTimeout(function () { Sons.jouer("stamp", 0.7); }, 900); }
      fin.innerHTML = "";
      var echo = el("div", "radio"); echo.appendChild(el("div", "etiquette", "ÉCHO · RADIO")); echo.appendChild(el("p", null, "« " + (piece.fin_radio || "") + " »"));
      if (piece.fin_radio) fin.appendChild(echo);
      if (window.Voix) setTimeout(function () {
        Voix.dire(piece.fin_radio || "", function () { if (piece.trouve_voix) setTimeout(function () { Voix.dire(piece.trouve_voix); }, 400); });
      }, 700);
      if (piece.question) {
        var qb = el("button", "btn second", piece.question.texte); qb.type = "button";
        qb.addEventListener("click", function () {
          qb.disabled = true; echoImg.src = "assets/echo_esquive.webp"; if (window.Voix) Voix.dire(piece.question.reponse);
          var r = el("div", "radio"); r.appendChild(el("div", "etiquette", "ÉCHO · RADIO")); r.appendChild(el("p", null, "« " + piece.question.reponse + " »"));
          fin.insertBefore(r, qb.nextSibling);
        });
        fin.appendChild(qb);
      }
      if (piece.trouve) { var tr = el("div", "trouve"); tr.appendChild(el("span", "etiquette", "À VERSER AU DOSSIER")); tr.appendChild(el("div", null, piece.trouve)); fin.appendChild(tr); }
      var fid = piece.fiche || piece.reutilise;
      if (fid && FICHES[fid]) {
        var f = FICHES[fid], fiche = el("div", "fiche");
        fiche.appendChild(el("div", "etiquette", piece.fiche ? "NOUVELLE FICHE" : "TU VIENS D'UTILISER"));
        fiche.appendChild(el("div", "mot", f.mot)); fiche.appendChild(el("p", null, f.sens)); fin.appendChild(fiche);
      }
      var stats = { rates: S.rates, aide: S.aide, aidesVues: S.aidesVues };
      if (opts.onResolue) opts.onResolue(piece, stats);
      if (window.Journal) {
        var entreeJ = Journal.reussite(piece.id, stats);
        var av = el("div", "avis"); av.appendChild(el("div", "etiquette", "POUR LES TESTEURS · CETTE PIÈCE ÉTAIT…"));
        var rangee = el("div", "avis-boutons");
        [["facile", "Trop facile"], ["bien", "Bien"], ["dur", "Trop dur"]].forEach(function (o) {
          var b = el("button", "btn second", o[1]); b.type = "button";
          b.addEventListener("click", function () {
            Journal.avis(entreeJ, o[0]);
            Array.prototype.forEach.call(rangee.children, function (x) { x.classList.remove("choisi"); }); b.classList.add("choisi");
          });
          rangee.appendChild(b);
        });
        av.appendChild(rangee); fin.appendChild(av);
      }
      var rejouer = el("button", "btn second", "Rejouer la pièce"); rejouer.type = "button";
      rejouer.addEventListener("click", function () { monter(racine, piece, opts); });
      var ligneBtn = el("div", "actions");
      if (opts.apresSucces) {
        var suiv = el("button", "btn jaune", opts.libelleSuite || "Continuer"); suiv.type = "button";
        suiv.addEventListener("click", function () { opts.apresSucces(stats); }); ligneBtn.appendChild(suiv);
      } else {
        if (opts.suivante) { var sv = el("button", "btn principal", opts.suivante.libelle); sv.type = "button"; sv.addEventListener("click", opts.suivante.aller); ligneBtn.appendChild(sv); }
        if (opts.onQuitter) { var retourD = el("button", opts.suivante ? "btn second" : "btn jaune", "Retour au dossier"); retourD.type = "button"; retourD.addEventListener("click", opts.onQuitter); ligneBtn.appendChild(retourD); }
        ligneBtn.appendChild(rejouer);
      }
      fin.appendChild(ligneBtn);
      majSuite(); majPointilles();
    }

    function echec(res) {
      S.rates++;
      if (res.raison === "porte" || res.raison === "mur") etatSonde("bloquee");
      if (robot) { robot.classList.remove("secoue"); void robot.offsetWidth; robot.classList.add("secoue"); }
      if (window.Sons) { Sons.jouer("cale"); setTimeout(function () { Sons.jouer("stamp", 0.5); }, 300); }
      halo(res.cible);
      var dern = res.etapes.length ? res.etapes[res.etapes.length - 1] : res.depart;
      var surSonde = res.raison === "court" || !res.cible || (dern && res.cible.x === dern.x && res.cible.y === dern.y);
      tamponIndice(surSonde ? null : res.cible);   // sur la case qui bloque, ou sur la sonde elle-même
      var profilJ = window.Sauvegarde && Sauvegarde.actif(), premier = !!(profilJ && !profilJ.premierIndiceVu);
      if (premier) { Sauvegarde.marquer("premierIndiceVu"); if (window.Voix) setTimeout(function () { Voix.dire("Tu vois ? Elle s'est arrêtée là où ça cloche. Le reste, c'est à toi."); }, 600); }
      var numLigne = res.ligneFautive != null ? res.ligneFautive + 1 : null;
      message("echec", texteEchec(res.raison, (res.ligneFautive != null ? res.ligneFautive : 0) + 1), { ligne: numLigne, premier: premier });
      if (S.rates > 4 && S.aide === 0) montrerAide(1);   // aide automatique après 4 essais ratés
      majSuite();
      if (res.ligneFautive != null) majCode(null, res.ligneFautive, true);
    }

    remettre(); majSuite();
  }

  window.EcranPiece = { monter: monter };
})();
