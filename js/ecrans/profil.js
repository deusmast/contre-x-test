// Écran de démarrage : qui joue ? (plusieurs testeurs possibles, un prénom chacun)
(function () {
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function logo(grand) {
    var r = el("div", "logo" + (grand ? " grand" : ""));
    r.appendChild(el("div", "logo-contre", "Contre")); r.appendChild(el("div", "logo-x", "X")); return r;
  }

  function monter(racine, onChoisi) {
    racine.innerHTML = "";
    var page = el("div", "profil"); racine.appendChild(page);
    page.appendChild(logo(true));
    page.appendChild(el("div", "profil-sous", "LE DOSSIER ÉCHO"));

    var carte = el("div", "carte-grande"); page.appendChild(carte);
    carte.appendChild(el("div", "etiquette", "POSTE DE CONTRÔLE · QUI JOUE ?"));

    var noms = Sauvegarde.noms();
    if (noms.length) {
      var liste = el("div", "profil-liste");
      noms.forEach(function (n) {
        var b = el("button", "btn jaune", n); b.type = "button";
        b.addEventListener("click", function () { Sauvegarde.choisir(n); onChoisi(); });
        liste.appendChild(b);
      });
      carte.appendChild(liste);
      carte.appendChild(el("div", "etiquette", "OU UN NOUVEAU JOUEUR"));
    }

    var form = el("form", "profil-form");
    var champ = el("input"); champ.type = "text"; champ.maxLength = 20; champ.placeholder = "Ton prénom"; champ.setAttribute("aria-label", "Ton prénom"); champ.autocomplete = "off";
    var ok = el("button", "btn principal", "Commencer"); ok.type = "submit";
    form.appendChild(champ); form.appendChild(ok); carte.appendChild(form);
    var note = el("div", "note-petite", "Ton prénom reste secret. Le jeu le garde pour plus tard (et pour retrouver ta progression sur cet ordinateur).");
    carte.appendChild(note);
    if (!Sauvegarde.persistant()) {
      carte.appendChild(el("div", "alerte-petite", "Attention : ce navigateur ne peut pas enregistrer. Ta progression sera perdue à la fermeture."));
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!Sauvegarde.creer(champ.value)) { champ.focus(); return; }
      onChoisi();
    });
    if (!noms.length) champ.focus();
  }
  window.EcranProfil = { monter: monter, logo: logo };
})();
