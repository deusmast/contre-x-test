// Journal de test : temps par pièce, lancers ratés, aides, avis en un clic.
// Écran caché : Ctrl+Alt+J (ou ajouter #journal à l'adresse) → résumé à copier ou télécharger.
(function () {
  var VERSION_JEU = "v0.1";
  var suivi = null;   // pièce en cours : { id, t0, cache, cacheDepuis }

  document.addEventListener("visibilitychange", function () {
    if (!suivi) return;
    if (document.hidden) suivi.cacheDepuis = Date.now();
    else if (suivi.cacheDepuis) { suivi.cache += Date.now() - suivi.cacheDepuis; suivi.cacheDepuis = null; }
  });

  function secondes() {
    if (!suivi) return 0;
    var fin = suivi.cacheDepuis || Date.now();
    return Math.max(0, Math.round((fin - suivi.t0 - suivi.cache) / 1000));
  }

  var J = {
    debut: function (id) { suivi = { id: id, t0: Date.now(), cache: 0, cacheDepuis: null, lancers: 0 }; },
    lancer: function () { if (suivi) suivi.lancers++; },
    secondes: secondes,
    // pièce réussie : renvoie l'entrée du journal (pour y rattacher l'avis)
    reussite: function (id, stats) {
      var e = { piece: id, issue: "reussie", temps: secondes(), lancers: suivi ? suivi.lancers : 0, rates: stats.rates, aide: stats.aide, date: new Date().toISOString() };
      suivi = null;
      return Sauvegarde.journalAjouter(e);
    },
    // le joueur quitte sans avoir réussi
    abandon: function (stats) {
      if (!suivi) return;
      var t = secondes();
      if (suivi.lancers > 0 || t >= 10) Sauvegarde.journalAjouter({ piece: suivi.id, issue: "quittee", temps: t, lancers: suivi.lancers, rates: stats ? stats.rates : 0, aide: stats ? stats.aide : 0, date: new Date().toISOString() });
      suivi = null;
    },
    avis: function (entree, v) { Sauvegarde.journalAvis(entree, v); },

    // ---- texte du résumé (tous les joueurs, ou un seul si on le précise)
    resume: function (seul) {
      var L = [];
      L.push("JOURNAL DE TEST — Contre X, Le dossier Écho " + VERSION_JEU);
      L.push("Date : " + new Date().toLocaleString("fr-FR"));
      L.push("Appareil : " + (navigator.maxTouchPoints > 0 ? "tactile" : "souris") + " | écran " + window.innerWidth + "x" + window.innerHeight);
      L.push("(temps = temps réellement passé sur la pièce, onglet visible ; aide = niveau le plus haut utilisé 0 à 3)");
      (seul ? [seul] : Sauvegarde.tousLesProfils()).forEach(function (p) {
        L.push(""); L.push("=== Joueur : " + p.nom + " ===");
        var j = p.journal || [];
        if (!j.length) { L.push("(aucune pièce jouée)"); return; }
        j.forEach(function (e) {
          var m = Math.floor(e.temps / 60), s = e.temps % 60;
          L.push(e.piece + " | " + (e.issue === "reussie" ? "réussie" : "quittée") + " | " + m + " min " + (s < 10 ? "0" : "") + s + " s | lancers " + e.lancers + " (ratés " + e.rates + ") | aide " + e.aide + " | avis : " + (e.avis || "—"));
        });
        var avis = { facile: 0, bien: 0, dur: 0 };
        j.forEach(function (e) { if (avis[e.avis] != null) avis[e.avis]++; });
        L.push("Avis : trop facile " + avis.facile + ", bien " + avis.bien + ", trop dur " + avis.dur);
      });
      return L.join("\n");
    },

    // ---- envoi vers un formulaire Google (voir data/envoi.js)
    cible: function () {
      try {
        var u = new URL(window.ENVOI_LIEN), champ = null;
        u.searchParams.forEach(function (v, k) { if (!champ && k.indexOf("entry.") === 0) champ = k; });
        if (u.protocol !== "https:" || u.hostname !== "docs.google.com" || !champ || !/\/viewform$/.test(u.pathname)) return null;
        return { url: u.origin + u.pathname.replace(/viewform$/, "formResponse"), champ: champ };
      } catch (e) { return null; }
    },
    // Le navigateur ne peut pas lire la réponse de Google : « parti » ne prouve pas « bien reçu ».
    envoyer: function (profil) {
      var c = J.cible();
      if (!c || navigator.onLine === false) return Promise.reject(new Error("envoi impossible"));
      var corps = new URLSearchParams(); corps.append(c.champ, J.resume(profil));
      return fetch(c.url, { method: "POST", mode: "no-cors", body: corps });
    },

    // ---- écran caché
    ouvrir: function () {
      if (document.getElementById("journal-voile")) return;
      var voile = document.createElement("div"); voile.id = "journal-voile"; voile.className = "journal-voile";
      var boite = document.createElement("div"); boite.className = "journal-boite";
      var h = document.createElement("h2"); h.textContent = "Journal de test"; boite.appendChild(h);
      var ta = document.createElement("textarea"); ta.readOnly = true; ta.value = J.resume(); boite.appendChild(ta);
      var ligne = document.createElement("div"); ligne.className = "actions";
      var info = document.createElement("span"); info.className = "journal-info";
      function bouton(txt, cls, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "btn " + cls; b.textContent = txt; b.addEventListener("click", fn); ligne.appendChild(b); return b; }
      bouton("Copier", "jaune", function () {
        ta.select();
        var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
        if (!ok && navigator.clipboard) { navigator.clipboard.writeText(ta.value).then(function () { info.textContent = "Copié."; }, function () { info.textContent = "Copie impossible : sélectionne le texte à la main."; }); return; }
        info.textContent = ok ? "Copié." : "Copie impossible : sélectionne le texte à la main.";
      });
      bouton("Télécharger", "second", function () {
        try {
          var blob = new Blob([ta.value], { type: "text/plain;charset=utf-8" });
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
          a.download = "journal-test-contrex.txt"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
          info.textContent = "Fichier téléchargé.";
        } catch (e) { info.textContent = "Téléchargement impossible : utilise Copier."; }
      });
      bouton("Fermer", "second", function () { fermer(); });
      ligne.appendChild(info); boite.appendChild(ligne);
      voile.appendChild(boite); document.body.appendChild(voile);
      function fermer() { if (voile.parentNode) voile.parentNode.removeChild(voile); document.removeEventListener("keydown", esc); }
      function esc(ev) { if (ev.key === "Escape") fermer(); }
      document.addEventListener("keydown", esc);
    }
  };

  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey && ev.altKey && (ev.key === "j" || ev.key === "J" || ev.code === "KeyJ")) { ev.preventDefault(); J.ouvrir(); }
  });
  document.addEventListener("DOMContentLoaded", function () { if (location.hash === "#journal") J.ouvrir(); });
  window.addEventListener("hashchange", function () { if (location.hash === "#journal") J.ouvrir(); });

  window.Journal = J;
})();
