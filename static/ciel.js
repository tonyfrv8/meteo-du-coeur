// Page Ciel du campus : le ciel du jour, les rayons de soleil, les mercis
{
  // Phrases proposées : écrites par l'équipe (à réécrire avec vos propres mots)
  const PHRASES = [
    "Je te connais pas, mais je pense à toi aujourd'hui.",
    "T'es pas seul sous la pluie, on est plusieurs.",
    "Après le grain, l'éclaircie. Courage.",
    "Ce soir, fais-toi un petit plaisir, tu l'as mérité.",
    "Courage pour aujourd'hui, ça va passer.",
    "Force à toi, sincèrement."
  ];
  const ORDRE = ["soleil", "nuageux", "pluie", "orage"];
  const SVG = "http://www.w3.org/2000/svg";

  let cible = null;
  let confirmationEnCours = false;
  let dernierResume = "";
  const fenetre = document.getElementById("fenetre");
  const texte = document.getElementById("texte-rayon");
  const infoRayon = document.getElementById("info-rayon");
  const boutonEnvoyer = document.getElementById("envoyer-rayon");

  // les phrases toutes prêtes
  const zonePhrases = document.getElementById("phrases");
  for (let i = 0; i < PHRASES.length; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "phrase";
    b.setAttribute("aria-pressed", "false");
    b.textContent = PHRASES[i];
    b.addEventListener("click", function () {
      texte.value = PHRASES[i];
      const toutes = zonePhrases.querySelectorAll(".phrase");
      for (let k = 0; k < toutes.length; k++) toutes[k].setAttribute("aria-pressed", toutes[k] === b ? "true" : "false");
    });
    zonePhrases.appendChild(b);
  }

  // petit générateur pseudo-aléatoire : le ciel ne bouge pas à chaque F5
  let graine = 7;
  function hasard() {
    graine = (graine * 16807) % 2147483647;
    return graine / 2147483647;
  }

  // ouvre la fenêtre pour envoyer un rayon à la personne n° id
  function ouvrirRayon(id) {
    cible = id;
    texte.value = "";
    const toutes = zonePhrases.querySelectorAll(".phrase");
    for (let k = 0; k < toutes.length; k++) toutes[k].setAttribute("aria-pressed", "false");
    infoRayon.textContent = "";
    boutonEnvoyer.disabled = false;
    fenetre.showModal();
  }

  // ---------- le bulletin du campus, comme à la télé ----------
  function bulletinCampus(c, total) {
    if (total === 0) return "Personne n'a encore partagé sa météo aujourd'hui. Lance-toi.";
    const gris = c.pluie + c.orage;
    if (c.orage >= 2 && c.orage * 3 >= total) return "Orages sur le campus aujourd'hui. Un rayon de soleil peut vraiment aider.";
    if (gris * 2 > total) return "Ciel chargé sur le campus aujourd'hui, avec pas mal d'averses.";
    if (c.soleil * 2 > total) {
      if (gris > 0) return "Beau temps sur le campus aujourd'hui, avec quelques averses par endroits.";
      return "Beau temps sur tout le campus aujourd'hui.";
    }
    return "Ciel partagé sur le campus : du soleil par endroits, des averses ailleurs.";
  }

  // ---------- le dessin du ciel ----------
  let dernieresDonnees = null;
  let vue = { gauche: 0, largeur: 1000 };

  function dessinerScene(donnees) {
    dernieresDonnees = donnees;
    const comptes = donnees.comptes;
    const scene = document.getElementById("scene");
    let total = 0;
    let dominante = "nuageux";
    let max = -1;
    for (let i = 0; i < ORDRE.length; i++) {
      total += comptes[ORDRE[i]];
      if (comptes[ORDRE[i]] > max) {
        max = comptes[ORDRE[i]];
        dominante = ORDRE[i];
      }
    }
    if (total === 0) dominante = "";
    // tout l'écran prend la couleur de la météo la plus partagée
    changerCiel(dominante);

    // si le dessin n'a pas encore de taille (page qui se ferme, onglet caché), on attend
    if (scene.clientWidth < 100 || scene.clientHeight < 100) return;

    // partie visible du dessin : sur téléphone, les côtés sont coupés
    const largeurVue = Math.min(1000, 360 * scene.clientWidth / Math.max(scene.clientHeight, 1));
    const gauche = 500 - largeurVue / 2;
    vue = { gauche: gauche, largeur: largeurVue };

    // le coucher de soleil derrière les montagnes, et des nuages flous
    let dessin = '<defs><linearGradient id="horizon" x1="0" y1="0" x2="0" y2="1">' +
                 '<stop offset="0" style="stop-color:var(--c3);stop-opacity:0"/>' +
                 '<stop offset="1" style="stop-color:var(--c3);stop-opacity:.85"/></linearGradient>' +
                 '<filter id="flou" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>' +
                 '<mask id="croissant"><rect x="0" y="0" width="1000" height="360" fill="#fff"/>' +
                 '<circle cx="' + (gauche + largeurVue - 52) + '" cy="40" r="17" fill="#000"/></mask></defs>' +
                 '<rect x="0" y="120" width="1000" height="230" fill="url(#horizon)"/>';

    // la nuit (heure de ton téléphone) : des étoiles et la lune
    const heure = new Date().getHours();
    graine = 11;
    if (heure >= 19 || heure < 6) {
      for (let i = 0; i < 50; i++) {
        const x = gauche + hasard() * largeurVue;
        const y = hasard() * 210;
        const r = (0.6 + hasard() * 1.3).toFixed(1);
        const scintille = hasard() < 0.3 ? " scintille" : "";
        dessin += '<circle class="etoile' + scintille + '" style="animation-delay:' + (hasard() * -3).toFixed(1) +
                  's" cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + r + '" opacity="' + (0.4 + hasard() * 0.5).toFixed(2) + '"/>';
      }
      dessin += '<circle cx="' + (gauche + largeurVue - 62) + '" cy="46" r="18" fill="#fff4d6" mask="url(#croissant)"/>';
    }

    const decor = [[0.12, 90, 60], [0.42, 70, 70], [0.75, 110, 64], [0.9, 60, 46], [0.3, 170, 50]];
    for (let i = 0; i < decor.length; i++) {
      const x = gauche + decor[i][0] * largeurVue, y = decor[i][1], r = decor[i][2];
      dessin += '<g fill="#ffffff" opacity=".16" filter="url(#flou)"><ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 0.35) + '"/>' +
                '<ellipse cx="' + (x + r * 0.35) + '" cy="' + (y - r * 0.18) + '" rx="' + (r * 0.5) + '" ry="' + (r * 0.3) + '"/></g>';
    }

    // le relief de l'île en ombre chinoise, avec le lagon devant
    dessin += '<path d="M0 318 Q140 300 240 308 L330 270 L372 282 L455 222 L515 262 L585 250 L688 292 ' +
              'L770 276 L830 286 L1000 312 L1000 360 L0 360 Z" fill="#120a2a" opacity=".88"/>' +
              '<path d="M0 340 Q250 330 500 340 T1000 338 L1000 360 L0 360 Z" fill="#4fe3cf" opacity=".22"/>';

    // la liste des icônes : toi, ceux qui attendent un rayon (on peut les toucher), puis les autres
    const reste = { soleil: comptes.soleil, nuageux: comptes.nuageux, pluie: comptes.pluie, orage: comptes.orage };
    const icones = [];
    if (donnees.ma_meteo && reste[donnees.ma_meteo] > 0) {
      icones.push({ meteo: donnees.ma_meteo, toi: true });
      reste[donnees.ma_meteo]--;
    }
    for (let i = 0; i < donnees.nuages.length; i++) {
      const n = donnees.nuages[i];
      icones.push({ meteo: n.meteo, id: n.id, rayons: n.rayons });
      if (reste[n.meteo] > 0) reste[n.meteo]--;
    }
    for (let i = 0; i < ORDRE.length; i++) {
      for (let k = 0; k < reste[ORDRE[i]]; k++) icones.push({ meteo: ORDRE[i] });
    }

    // on découpe le ciel en cases pour que les icônes ne se marchent pas dessus
    graine = 7;
    const nombre = Math.min(icones.length, 40);
    const colonnes = Math.max(3, Math.floor((largeurVue - 40) / 100));
    let lignes = 2;
    while (colonnes * lignes < nombre) lignes++;
    const largeurCase = (largeurVue - 40) / colonnes;
    // la bande du haut reste libre pour la lune et le soleil qui lance les rayons
    const hauteurCase = 166 / lignes;
    const cases = [];
    for (let l = 0; l < lignes; l++) {
      for (let c = 0; c < colonnes; c++) cases.push([c, l]);
    }
    // on mélange les cases (mélange de Fisher-Yates)
    for (let i = cases.length - 1; i > 0; i--) {
      const j = Math.floor(hasard() * (i + 1));
      const tmp = cases[i];
      cases[i] = cases[j];
      cases[j] = tmp;
    }
    for (let i = 0; i < nombre; i++) {
      const ic = icones[i];
      const taille = Math.min(70, largeurCase - 10, hauteurCase - 4) - Math.floor(hasard() * 10);
      const x = gauche + 20 + cases[i][0] * largeurCase + hasard() * (largeurCase - taille);
      const y = 66 + cases[i][1] * hauteurCase + hasard() * (hauteurCase - taille);
      const cx = (x + taille / 2).toFixed(0);
      const cy = (y + taille / 2).toFixed(0);
      const delai = (hasard() * -9).toFixed(1);
      const image = '<image href="/static/emoji/' + ic.meteo + '.webp" x="' + x.toFixed(0) + '" y="' + y.toFixed(0) +
                    '" width="' + taille + '" height="' + taille + '"/>';
      if (ic.id) {
        // un nuage qu'on peut toucher pour envoyer un rayon
        const sous = ic.meteo === "orage" ? "l'orage" : "la pluie";
        let etiquette = "Quelqu'un est sous " + sous + ". Envoyer un rayon de soleil.";
        if (ic.rayons > 0) etiquette += " Déjà " + ic.rayons + " rayon" + (ic.rayons > 1 ? "s" : "") + " reçu" + (ic.rayons > 1 ? "s" : "") + ".";
        dessin += '<g class="nuage-ciel flotte" style="animation-delay:' + delai + 's" tabindex="0" role="button" data-id="' + ic.id +
                  '" data-cx="' + cx + '" data-cy="' + cy + '" aria-label="' + etiquette + '">' +
                  '<circle class="halo" cx="' + cx + '" cy="' + cy + '" r="' + (taille * 0.62).toFixed(0) + '"/>' + image;
        if (ic.rayons > 0) {
          const bx = (x + taille - 4).toFixed(0), by = (y + 6).toFixed(0);
          dessin += '<g class="badge-rayon"><circle cx="' + bx + '" cy="' + by + '" r="12"/>' +
                    '<text x="' + bx + '" y="' + (Number(by) + 4.5) + '" text-anchor="middle">' + ic.rayons + '</text></g>';
        }
        dessin += '</g>';
      } else if (ic.toi) {
        // toi, dans le ciel avec les autres
        dessin += '<g class="flotte" style="animation-delay:' + delai + 's"><circle class="toi-rond" cx="' + cx + '" cy="' + cy +
                  '" r="' + (taille * 0.6).toFixed(0) + '"/>' + image +
                  '<text class="toi-texte" x="' + cx + '" y="' + (y + taille + 14).toFixed(0) + '" text-anchor="middle">toi</text></g>';
      } else {
        dessin += '<g class="flotte" style="animation-delay:' + delai + 's">' + image + '</g>';
      }
    }
    if (total === 0) {
      dessin += '<text x="500" y="140" text-anchor="middle" fill="#fff" font-size="' + Math.min(34, largeurVue / 19).toFixed(0) +
                '" font-family="Bricolage, sans-serif" font-weight="800">' +
                "Le ciel est encore vide aujourd'hui</text>";
    }
    scene.innerHTML = dessin;

    // le bulletin du campus et les chiffres du jour
    document.getElementById("bulletin-campus").textContent = bulletinCampus(comptes, total);
    if (total === 0) {
      document.getElementById("resume").textContent = "";
    } else {
      let phrase = total > 1 ? total + " étudiants ont partagé leur météo aujourd'hui." : "1 étudiant a partagé sa météo aujourd'hui.";
      const r = donnees.rayons_du_jour;
      if (r === 1) phrase += " 1 rayon de soleil est parti.";
      if (r > 1) phrase += " " + r + " rayons de soleil sont partis.";
      document.getElementById("resume").textContent = phrase;
    }
  }

  // toucher un nuage qui pleut (ou Entrée au clavier) ouvre la fenêtre du rayon
  const scene = document.getElementById("scene");
  scene.addEventListener("click", function (e) {
    const g = e.target.closest(".nuage-ciel");
    if (g) ouvrirRayon(Number(g.dataset.id));
  });
  scene.addEventListener("keydown", function (e) {
    const g = e.target.closest(".nuage-ciel");
    if (g && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      ouvrirRayon(Number(g.dataset.id));
    }
  });

  // l'animation du rayon : un soleil apparaît et lance un rayon jusqu'au nuage
  function animerRayon(id) {
    const g = scene.querySelector('.nuage-ciel[data-id="' + id + '"]');
    const bouge = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!g || !bouge) return Promise.resolve();
    const sx = vue.gauche + vue.largeur - 130, sy = 32;
    const cx = Number(g.dataset.cx), cy = Number(g.dataset.cy);
    const soleil = document.createElementNS(SVG, "image");
    soleil.setAttribute("href", "/static/emoji/soleil.webp");
    soleil.setAttribute("x", sx - 28);
    soleil.setAttribute("y", sy - 28);
    soleil.setAttribute("width", 56);
    soleil.setAttribute("height", 56);
    const ligne = document.createElementNS(SVG, "line");
    ligne.setAttribute("class", "faisceau");
    ligne.setAttribute("x1", sx);
    ligne.setAttribute("y1", sy);
    ligne.setAttribute("x2", cx);
    ligne.setAttribute("y2", cy);
    const longueur = Math.hypot(cx - sx, cy - sy);
    ligne.style.strokeDasharray = longueur;
    ligne.style.strokeDashoffset = longueur;
    scene.appendChild(ligne);
    scene.appendChild(soleil);
    soleil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: "forwards" });
    const trait = ligne.animate([{ strokeDashoffset: longueur }, { strokeDashoffset: 0 }],
                                { duration: 700, delay: 300, easing: "ease-in", fill: "forwards" });
    return trait.finished.then(function () {
      g.classList.add("touche");
      const fin = [{ opacity: 1 }, { opacity: 0 }];
      ligne.animate(fin, { duration: 600, delay: 250, fill: "forwards" });
      return soleil.animate(fin, { duration: 600, delay: 250, fill: "forwards" }).finished;
    });
  }

  // si la taille de l'écran change, on redessine le ciel
  const observateur = new ResizeObserver(function () {
    if (dernieresDonnees) dessinerScene(dernieresDonnees);
  });
  observateur.observe(scene);

  async function chargerCiel() {
    let donnees;
    try {
      const r = await fetch("/api/ciel?jeton=" + encodeURIComponent(monJeton()));
      donnees = await r.json();
    } catch (e) {
      document.getElementById("bulletin-campus").textContent = "Le serveur ne répond pas. Il est peut-être éteint.";
      return;
    }
    if (!donnees.comptes) return;
    // rien n'a changé depuis la dernière fois : on ne redessine pas (sinon les nuages sautent)
    const resume = JSON.stringify(donnees);
    if (resume === dernierResume) return;
    dernierResume = resume;
    dessinerScene(donnees);
    document.getElementById("partage-dabord").hidden = donnees.j_ai_partage !== false;
    document.getElementById("indice").hidden = donnees.nuages.length === 0;

    const comptes = document.getElementById("comptes");
    comptes.innerHTML = "";
    for (let i = 0; i < ORDRE.length; i++) {
      const m = ORDRE[i];
      const div = document.createElement("div");
      div.className = "compte";
      div.innerHTML = emoji(m, 34);
      const nombre = document.createElement("b");
      nombre.textContent = donnees.comptes[m];
      const nom = document.createElement("span");
      nom.textContent = NOMS_METEO[m];
      div.appendChild(nombre);
      div.appendChild(nom);
      comptes.appendChild(div);
    }

    // les cartes : ceux qui ont reçu le moins de rayons passent en premier
    const liste = donnees.nuages.slice();
    liste.sort(function (a, b) { return a.rayons - b.rayons; });
    const zone = document.getElementById("nuages");
    zone.innerHTML = "";
    if (liste.length === 0) {
      const p = document.createElement("p");
      p.className = "info";
      p.textContent = "Personne n'attend de rayon pour l'instant. Repasse plus tard.";
      zone.appendChild(p);
    }
    for (let i = 0; i < liste.length; i++) {
      const n = liste[i];
      const icone = n.meteo === "orage" ? "orage" : "pluie";
      const carte = document.createElement("div");
      carte.className = "verre nuage";
      carte.innerHTML = emoji(icone, 60);
      const p = document.createElement("p");
      p.textContent = "Quelqu'un est sous " + (icone === "orage" ? "l'orage" : "la pluie") + " aujourd'hui.";
      const deja = document.createElement("span");
      deja.className = "deja";
      deja.textContent = n.rayons === 0 ? "Pas encore de rayon." :
        "Déjà " + n.rayons + " rayon" + (n.rayons > 1 ? "s" : "") + " reçu" + (n.rayons > 1 ? "s" : "") + ".";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn mangue petit";
      b.innerHTML = emoji("soleil", 26);
      b.appendChild(document.createTextNode("Envoyer un rayon"));
      b.addEventListener("click", function () {
        ouvrirRayon(n.id);
      });
      carte.appendChild(p);
      carte.appendChild(deja);
      carte.appendChild(b);
      zone.appendChild(carte);
    }
  }

  // ---------- "On continue ?" ----------
  async function continuer(rayonId, zoneInfo) {
    const r = await envoyer("/api/continuer", { jeton: monJeton(), rayon_id: rayonId });
    if (r.discussion) {
      window.location.href = "/discussion?id=" + r.discussion;
      return;
    }
    if (r.erreur) {
      zoneInfo.textContent = r.erreur;
      if (r.aide) afficherAide(document.getElementById("aide-ciel"));
      return;
    }
    chargerRecus();
    chargerEnvoyes();
  }

  // le petit bloc sous un rayon : "On continue ?", "on attend l'autre", ou le lien vers la discussion
  function blocContinuer(rayon, actions) {
    if (!rayon.merci) return;
    const info = document.createElement("span");
    info.className = "info";
    if (rayon.discussion) {
      const lien = document.createElement("a");
      lien.className = "btn mangue petit";
      lien.href = "/discussion?id=" + rayon.discussion;
      lien.textContent = "Ouvrir la discussion";
      actions.appendChild(lien);
    } else if (rayon.moi_oui) {
      info.textContent = "Tu as dit oui. Si l'autre dit oui aussi, la discussion s'ouvre.";
    } else {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn verre petit";
      b.innerHTML = emoji("bulle", 24);
      b.appendChild(document.createTextNode("On continue ?"));
      b.addEventListener("click", function () {
        continuer(rayon.id, info);
      });
      actions.appendChild(b);
    }
    actions.appendChild(info);
  }

  async function chargerRecus() {
    let donnees;
    try {
      const r = await fetch("/api/mes-rayons?jeton=" + encodeURIComponent(monJeton()));
      donnees = await r.json();
    } catch (e) {
      return;
    }
    const zone = document.getElementById("recus");
    zone.innerHTML = "";
    if (!donnees.recus || donnees.recus.length === 0) {
      const p = document.createElement("p");
      p.className = "info";
      p.textContent = "Aucun rayon reçu ces 3 derniers jours.";
      zone.appendChild(p);
    } else {
      for (let i = 0; i < donnees.recus.length; i++) {
        const rayon = donnees.recus[i];
        const carte = document.createElement("div");
        carte.className = "rayon";
        const p = document.createElement("p");
        p.className = "message";
        p.textContent = rayon.texte;
        carte.appendChild(p);
        const actions = document.createElement("div");
        actions.className = "actions";
        carte.appendChild(actions);
        if (rayon.merci) {
          const ok = document.createElement("span");
          ok.className = "info";
          ok.textContent = "Tu as dit merci.";
          actions.appendChild(ok);
        } else {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "btn verre petit";
          b.innerHTML = emoji("coeur", 24);
          b.appendChild(document.createTextNode("Merci"));
          b.addEventListener("click", async function () {
            await envoyer("/api/merci", { jeton: monJeton(), rayon_id: rayon.id });
            chargerRecus();
          });
          actions.appendChild(b);
        }
        const s = document.createElement("button");
        s.type = "button";
        s.className = "lien-signaler";
        s.textContent = "Signaler";
        // il faut toucher deux fois, pour ne pas signaler par erreur
        s.addEventListener("click", async function () {
          if (!s.dataset.confirmer) {
            s.dataset.confirmer = "1";
            s.textContent = "Sûr ? Touche encore pour signaler";
            confirmationEnCours = true;
            // au bout de 6 secondes sans réponse, on annule
            setTimeout(function () {
              delete s.dataset.confirmer;
              s.textContent = "Signaler";
              confirmationEnCours = false;
            }, 6000);
            return;
          }
          confirmationEnCours = false;
          await envoyer("/api/signaler", { jeton: monJeton(), rayon_id: rayon.id });
          document.getElementById("mercis").textContent = "C'est signalé. Le rayon est retiré et on va le regarder.";
          chargerRecus();
        });
        actions.appendChild(s);
        // après le merci : "On continue ?"
        const suite = document.createElement("div");
        suite.className = "actions";
        blocContinuer(rayon, suite);
        if (suite.childNodes.length > 0) carte.appendChild(suite);
        zone.appendChild(carte);
      }
    }
    if (donnees.mercis > 0) {
      document.getElementById("mercis").textContent =
        "Tes rayons ont reçu " + donnees.mercis + " merci" + (donnees.mercis > 1 ? "s" : "") + ".";
      montrerPremiere(premiereFois("merci"));
    }
  }

  async function chargerEnvoyes() {
    let donnees;
    try {
      const r = await fetch("/api/mes-envoyes?jeton=" + encodeURIComponent(monJeton()));
      donnees = await r.json();
    } catch (e) {
      return;
    }
    const zone = document.getElementById("envoyes");
    zone.innerHTML = "";
    if (!donnees.envoyes || donnees.envoyes.length === 0) {
      const p = document.createElement("p");
      p.className = "info";
      p.textContent = "Tu n'as pas envoyé de rayon ces 3 derniers jours.";
      zone.appendChild(p);
      return;
    }
    for (let i = 0; i < donnees.envoyes.length; i++) {
      const rayon = donnees.envoyes[i];
      const carte = document.createElement("div");
      carte.className = "rayon envoye";
      const p = document.createElement("p");
      p.className = "message";
      p.textContent = rayon.texte;
      carte.appendChild(p);
      const actions = document.createElement("div");
      actions.className = "actions";
      const etat = document.createElement("span");
      etat.className = "info";
      etat.textContent = rayon.merci ? "Merci reçu !" : "Pas encore de merci.";
      actions.appendChild(etat);
      carte.appendChild(actions);
      const suite = document.createElement("div");
      suite.className = "actions";
      blocContinuer(rayon, suite);
      if (suite.childNodes.length > 0) carte.appendChild(suite);
      zone.appendChild(carte);
    }
  }

  async function chargerDiscussions() {
    let donnees;
    try {
      const r = await fetch("/api/discussions?jeton=" + encodeURIComponent(monJeton()));
      donnees = await r.json();
    } catch (e) {
      return;
    }
    const zone = document.getElementById("discussions");
    zone.innerHTML = "";
    if (!donnees.discussions || donnees.discussions.length === 0) {
      const p = document.createElement("p");
      p.className = "info";
      p.textContent = "Pas encore de discussion. Elles apparaîtront ici.";
      zone.appendChild(p);
      return;
    }
    for (let i = 0; i < donnees.discussions.length; i++) {
      const d = donnees.discussions[i];
      const lien = document.createElement("a");
      lien.className = "verre ligne-discussion";
      lien.href = "/discussion?id=" + d.id;
      lien.innerHTML = emoji(d.amis ? "amis" : "bulle", 40);
      const texte = document.createElement("span");
      const titre = document.createElement("b");
      titre.textContent = "Discussion du " + dateEnFrancais(d.jour) + (d.ferme ? " (fermée)" : "") + (d.amis ? ", amis !" : "");
      const apercu = document.createElement("small");
      apercu.textContent = d.apercu || "Pas encore de message.";
      texte.appendChild(titre);
      texte.appendChild(apercu);
      lien.appendChild(texte);
      zone.appendChild(lien);
    }
  }

  boutonEnvoyer.addEventListener("click", async function () {
    const message = texte.value.trim();
    if (message === "") {
      infoRayon.textContent = "Écris ou choisis un message.";
      return;
    }
    infoRayon.textContent = "On vérifie ton message...";
    // bouton bloqué pendant l'envoi : deux clics rapides n'envoient pas deux rayons
    boutonEnvoyer.disabled = true;
    const r = await envoyer("/api/rayon", { jeton: monJeton(), meteo_id: cible, texte: message });
    if (r.ok) {
      infoRayon.textContent = "C'est parti. Merci pour cette personne !";
      boutonEnvoyer.disabled = true;
      montrerPremiere(premiereFois("rayon"));
      // on referme la fenêtre, on montre le rayon qui part, puis on met le ciel à jour
      const id = cible;
      setTimeout(async function () {
        if (fenetre.open) fenetre.close();
        await animerRayon(id);
        chargerCiel();
        chargerEnvoyes();
      }, 900);
    } else {
      infoRayon.textContent = r.erreur || "Envoi impossible.";
      boutonEnvoyer.disabled = false;
    }
  });

  function toutCharger() {
    chargerCiel();
    chargerRecus();
    chargerEnvoyes();
    chargerDiscussions();
  }
  toutCharger();

  // le ciel se met à jour tout seul toutes les 20 secondes (pratique pendant l'oral),
  // sauf si la fenêtre du rayon est ouverte ou si tu es en train de confirmer un signalement
  setInterval(function () {
    if (!document.hidden && !fenetre.open && !confirmationEnCours) toutCharger();
  }, 20000);
}
