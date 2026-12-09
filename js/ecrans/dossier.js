// Écran central : le Dossier (chemises des affaires, pièces et tampons, fiches, preuves).
(function () {
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // Une pièce est jouable si elle existe ET si la précédente est résolue (dans l'ordre de l'affaire).
  function etat(etapes, i) {
    var e = etapes[i], existe = !!window.PIECES[e.id];
    if (!existe) return "avenir";
    if (Sauvegarde.resolue(e.id)) return "resolue";
    var prec = i === 0 ? null : etapes[i - 1];
    if (!prec || Sauvegarde.resolue(prec.id)) return "ouverte";
    return "verrouillee";
  }
  function libelle(e, i, etapes) {
    if (e.type === "entrainement") { var n = etapes.slice(0, i + 1).filter(function (x) { return x.type === "entrainement"; }).length; return "ENTRAÎNEMENT " + n; }
    if (e.type === "enquete") return "ENQUÊTE";
    var p = etapes.slice(0, i + 1).filter(function (x) { return x.type === "piece"; }).length; return "PIÈCE " + p;
  }

  function monter(racine, actions) {
    var profil = Sauvegarde.actif(), aff = window.AFFAIRES[0], etapes = aff.etapes;
    racine.innerHTML = "";
    var page = el("div", "dossier"); racine.appendChild(page);

    var haut = el("div", "dossier-haut");
    haut.appendChild(EcranProfil.logo(false));
    var nbRes = etapes.filter(function (e) { return Sauvegarde.resolue(e.id); }).length;
    haut.appendChild(el("div", "dossier-agent", "BADGE : RECRUE · NUIT 1 · " + nbRes + " PIÈCE" + (nbRes > 1 ? "S" : "") + " RÉSOLUE" + (nbRes > 1 ? "S" : "") + " SUR " + etapes.length));
    page.appendChild(haut);

    var grille = el("div", "dossier-grille"); page.appendChild(grille);
    var gauche = el("div", "colonne"); grille.appendChild(gauche);

    // prochaine pièce à jouer
    var suivante = -1;
    for (var i = 0; i < etapes.length; i++) { var s = etat(etapes, i); if (s === "ouverte") { suivante = i; break; } }

    var mission = el("div", "mission"); gauche.appendChild(mission);
    if (suivante >= 0) {
      var p = window.PIECES[etapes[suivante].id];
      mission.appendChild(el("div", "mission-onglet", libelle(etapes[suivante], suivante, etapes) + " · CE SOIR"));
      mission.appendChild(el("h1", null, p.titre));
      var cadre = el("div", "mission-image"); var v = document.createElement("video");
      v.src = "assets/couloir_boucle_web.mp4"; v.poster = "assets/decor_couloir.webp"; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      cadre.appendChild(v); var eh = el("img", "mission-echo"); eh.src = "assets/echo_base.webp"; eh.alt = "Écho"; cadre.appendChild(eh); mission.appendChild(cadre);
      var rb = el("div", "radio-pointille"); rb.appendChild(el("div", "etiquette", "ÉCHO · RADIO"));
      rb.appendChild(el("div", null, "« " + p.radio + " »")); mission.appendChild(rb);
      var bt = el("button", "btn principal", nbRes ? "Reprendre : " + p.titre : "Commencer la nuit"); bt.type = "button";
      bt.addEventListener("click", function () { Sauvegarde.marquer("messageVu"); actions.ouvrirPiece(etapes[suivante].id); });
      mission.appendChild(bt);
    } else {
      var fini = nbRes === etapes.length;
      mission.appendChild(el("div", "mission-onglet", "AFFAIRE 1"));
      mission.appendChild(el("h1", null, fini ? "Affaire classée" : "À suivre"));
      mission.appendChild(el("p", "note-petite", fini ? "Toutes les pièces de l'affaire 1 sont résolues. La nuit 2 arrive dans une prochaine version de test." : "L'affaire 1 est classée. Les affaires suivantes arrivent dans une prochaine version de test."));
      if (fini) { var rf = el("div", "radio-pointille"); rf.appendChild(el("div", "etiquette", "ÉCHO · RADIO")); rf.appendChild(el("div", null, "« Dors un peu. Demain, on apprend à se souvenir. »")); mission.appendChild(rf); }
    }

    // pièces de l'affaire 1
    var blocP = el("div"); gauche.appendChild(blocP);
    blocP.appendChild(el("div", "etiquette", "AFFAIRE 1 · " + aff.nom.toUpperCase()));
    var rang = el("div", "pieces"); blocP.appendChild(rang);
    etapes.forEach(function (e, i) {
      var st = etat(etapes, i);
      var b = el("button", "piece-puce " + st); b.type = "button";
      b.appendChild(el("span", "puce-lib", libelle(e, i, etapes)));
      if (st === "resolue" || st === "ouverte") {
        b.appendChild(el("span", "puce-titre", e.titre));
        if (st === "resolue") b.appendChild(el("span", "puce-tampon", "✓ RÉSOLU"));
        b.addEventListener("click", function () { actions.ouvrirPiece(e.id); });
      } else {
        b.disabled = true; b.appendChild(el("span", "censure")); b.appendChild(el("span", "censure court"));
        b.setAttribute("aria-label", libelle(e, i, etapes) + " : pas encore disponible");
      }
      rang.appendChild(b);
    });

    // affaires
    var blocA = el("div"); gauche.appendChild(blocA);
    blocA.appendChild(el("div", "etiquette", "TES AFFAIRES"));
    var chem = el("div", "chemises"); blocA.appendChild(chem);
    window.AFFAIRES.forEach(function (a) {
      var c = el("div", "chemise" + (a.num === 1 ? " ouverte" : ""));
      c.appendChild(el("div", "etiquette", "AFFAIRE " + a.num));
      if (a.num === 1) { c.appendChild(el("div", "chemise-titre", a.notion)); }
      else { c.appendChild(el("span", "censure")); c.appendChild(el("span", "censure court")); }
      chem.appendChild(c);
    });

    // colonne droite : fiches + preuves
    var droite = el("div", "colonne droite"); grille.appendChild(droite);
    var fiches = el("div", "carte-fiches"); droite.appendChild(fiches);
    fiches.appendChild(el("h2", null, "Mes fiches"));
    fiches.appendChild(el("p", "note-petite", "Chaque idée comprise ajoute une fiche à ton fichier."));
    profil.fiches.forEach(function (id, n) {
      var f = window.FICHES[id]; if (!f) return;
      var c = el("div", "fiche-carte"); c.appendChild(el("div", "etiquette", "FICHE N°" + (n + 1)));
      c.appendChild(el("div", "mot", f.mot)); c.appendChild(el("p", null, f.sens)); fiches.appendChild(c);
    });
    if (!profil.fiches.length) { var vide = el("div", "fiche-vide"); vide.appendChild(el("span", "censure")); fiches.appendChild(vide); }
    // ce que tu sais d'Écho (se remplit au fil des pièces)
    if (window.ECHO_FICHE) {
      var fe = el("div", "carte-fiches petite fiche-echo"); droite.appendChild(fe);
      var teteE = el("div", "fiche-echo-tete"); var imE = el("img"); imE.src = "assets/echo_base.webp"; imE.alt = "";
      teteE.appendChild(imE); teteE.appendChild(el("h2", null, "Ce que tu sais d'Écho")); fe.appendChild(teteE);
      var ul = el("ul", "fiche-echo-liste");
      window.ECHO_FICHE.forEach(function (l) {
        var connu = !l.apres || Sauvegarde.resolue(l.apres), li = el("li");
        if (connu) li.textContent = l.texte; else { li.appendChild(el("span", "censure")); li.setAttribute("aria-label", "pas encore découvert"); }
        ul.appendChild(li);
      });
      fe.appendChild(ul);
    }
    var pr = el("div", "carte-fiches petite"); droite.appendChild(pr);
    pr.appendChild(el("h2", null, "Preuves"));
    if (!profil.preuves.length) pr.appendChild(el("p", "note-petite", "Aucune preuve pour l'instant. Elles arrivent avec les révélations de l'enquête."));
    profil.preuves.forEach(function (id) {
      var pv = window.PREUVES[id]; if (!pv) return;
      var c = el("div", "preuve"); c.appendChild(el("div", "etiquette", "PREUVE")); c.appendChild(el("div", "preuve-titre", pv.titre)); c.appendChild(el("p", null, pv.texte)); pr.appendChild(c);
    });

    var pied = el("div", "dossier-pied"); droite.appendChild(pied);
    var bChg = el("button", "btn second petit", "Changer de joueur"); bChg.type = "button";
    bChg.addEventListener("click", actions.changerJoueur);
    var bRev = el("button", "btn second petit", "Revoir l'intro"); bRev.type = "button";
    bRev.addEventListener("click", actions.revoirIntro);
    var bRec = el("button", "btn second petit", "Recommencer"); bRec.type = "button";
    bRec.addEventListener("click", function () {
      confirmer("Recommencer à zéro ?", "Toutes les pièces résolues et les fiches de " + profil.nom + " seront effacées. Cette action est définitive.", "Oui, tout effacer", function () { Sauvegarde.recommencer(); actions.rafraichir(); });
    });
    pied.appendChild(bChg); pied.appendChild(bRev); pied.appendChild(bRec);

    // envoi du journal de test (seulement si un destinataire est réglé et qu'il y a quelque chose à envoyer)
    if (window.Journal && Journal.cible() && profil.journal && profil.journal.length) {
      var envoi = el("div", "envoi");
      var bEnv = el("button", "btn second", "Envoyer mon journal de test"); bEnv.type = "button";
      var info = el("p", "note-petite"); info.setAttribute("role", "status");
      bEnv.addEventListener("click", function () {
        confirmer("Envoyer ton journal ?", "Ton prénom, tes temps, tes essais et tes avis seront envoyés à la personne qui t'a donné le jeu.", "Oui, envoyer", function () {
          bEnv.disabled = true; info.textContent = "Envoi…";
          Journal.envoyer(profil).then(
            function () { info.textContent = "Journal envoyé. Merci !"; },
            function () { bEnv.disabled = false; info.textContent = "Pas parti. Vérifie la connexion, puis réessaie."; });
        }, "Pas maintenant");
      });
      envoi.appendChild(bEnv); envoi.appendChild(info); droite.insertBefore(envoi, pied);
    }
  }

  // Fenêtre de confirmation (jamais d'effacement en un seul clic)
  function confirmer(titre, texte, libOui, onOui, libNon) {
    var fond = el("div", "modale-fond"); var m = el("div", "modale"); m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.appendChild(el("h2", null, titre)); m.appendChild(el("p", null, texte));
    var a = el("div", "actions");
    var non = el("button", "btn jaune", libNon || "Non, garder"); non.type = "button";
    var oui = el("button", "btn second", libOui); oui.type = "button";
    function fermer() { document.body.removeChild(fond); }
    non.addEventListener("click", fermer); oui.addEventListener("click", function () { fermer(); onOui(); });
    fond.addEventListener("keydown", function (e) { if (e.key === "Escape") fermer(); });
    a.appendChild(non); a.appendChild(oui); m.appendChild(a); fond.appendChild(m); document.body.appendChild(fond); non.focus();
  }

  window.EcranDossier = { monter: monter };
})();
