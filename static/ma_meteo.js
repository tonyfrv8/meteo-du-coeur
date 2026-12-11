// Page Ma météo : la carte de l'île, les zones une par une, le bulletin,
// la semaine, les premières fois et la personne de confiance
{
  // l'ordre des questions : "toi" en dernier, pour finir sur soi
  const ETAPES = ["famille", "etudes", "potes", "amour", "toi"];
  const QUESTIONS = {
    famille: "Côté famille, il fait quel temps ?",
    etudes: "Côté études ?",
    potes: "Côté potes ?",
    amour: "Côté amour ?",
    toi: "Et toi, dans ta tête ?"
  };
  const etat = {};
  let zoneActive = "famille";
  const carte = document.querySelector(".interactive .ile");

  // la date du jour en toutes lettres
  document.getElementById("date-jour").textContent =
    new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  // ---------- les onglets des zones et les 4 tuiles ----------
  function afficherEtape() {
    const onglets = document.getElementById("onglets");
    onglets.innerHTML = "";
    for (let i = 0; i < ETAPES.length; i++) {
      const z = ETAPES[i];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "onglet";
      b.dataset.zone = z;
      if (z === zoneActive) b.setAttribute("aria-current", "step");
      b.innerHTML = etat[z] ? emoji(etat[z], 24) : '<span class="rond"></span>';
      const nom = document.createElement("span");
      nom.textContent = NOMS_ZONES[z];
      b.appendChild(nom);
      b.setAttribute("aria-label", NOMS_ZONES[z] + (etat[z] ? " : " + NOMS_METEO[etat[z]] : " : pas encore choisi"));
      onglets.appendChild(b);
    }

    const toutFait = Object.keys(etat).length === ETAPES.length;
    document.getElementById("question").textContent = QUESTIONS[zoneActive];

    const tuiles = document.getElementById("tuiles");
    tuiles.innerHTML = "";
    for (let i = 0; i < LISTE_METEOS.length; i++) {
      const m = LISTE_METEOS[i];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tuile";
      b.dataset.meteo = m;
      b.setAttribute("aria-pressed", etat[zoneActive] === m ? "true" : "false");
      b.innerHTML = emoji(m, 64);
      b.appendChild(document.createTextNode(NOMS_METEO[m]));
      tuiles.appendChild(b);
    }

    const n = Object.keys(etat).length;
    document.getElementById("progres").textContent = toutFait
      ? "C'est bon pour les 5 zones. Tu peux ajouter un mot, puis publier."
      : n + " zone" + (n > 1 ? "s" : "") + " sur 5";

    // le bouton orage apparaît dès qu'une zone est en orage
    let orage = false;
    for (const z in etat) {
      if (etat[z] === "orage") orage = true;
    }
    document.getElementById("bouton-orage").hidden = !orage;

    // la zone active est entourée sur la carte
    const formes = carte.querySelectorAll(".zone");
    for (let i = 0; i < formes.length; i++) {
      formes[i].classList.toggle("choisie", formes[i].dataset.zone === zoneActive);
    }
  }

  function choisir(zone, meteo) {
    etat[zone] = meteo;
    colorierCarte(carte, etat, zone);
    // on passe à la prochaine zone pas encore remplie
    for (let i = 0; i < ETAPES.length; i++) {
      if (!etat[ETAPES[i]]) {
        zoneActive = ETAPES[i];
        break;
      }
    }
    afficherEtape();
  }

  document.getElementById("tuiles").addEventListener("click", function (e) {
    const b = e.target.closest(".tuile");
    if (b) choisir(zoneActive, b.dataset.meteo);
  });

  document.getElementById("onglets").addEventListener("click", function (e) {
    const b = e.target.closest(".onglet");
    if (!b) return;
    zoneActive = b.dataset.zone;
    afficherEtape();
  });

  // toucher une zone de la carte la sélectionne
  carte.addEventListener("click", function (e) {
    const forme = e.target.closest(".zone");
    if (!forme) return;
    zoneActive = forme.dataset.zone;
    afficherEtape();
    document.getElementById("question").scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  // ---------- météo globale et niveau d'alerte ----------
  function compter() {
    const n = { soleil: 0, nuageux: 0, pluie: 0, orage: 0 };
    for (const z in etat) n[etat[z]]++;
    return n;
  }

  function meteoGlobale(n) {
    if (n.orage >= 2) return "orage";
    if (n.pluie + n.orage >= 2) return "pluie";
    if (n.soleil >= 3) return "soleil";
    return "nuageux";
  }

  function niveauAlerte(n, danger) {
    if (danger) return "rouge";
    if (n.orage >= 4) return "rouge";
    if (n.orage >= 2 || (n.orage >= 1 && n.pluie >= 2)) return "orange";
    if (n.pluie + n.orage >= 2) return "jaune";
    return "vert";
  }

  const NIVEAUX = { vert: "Pas d'alerte", jaune: "Pré-alerte jaune", orange: "Alerte orange" };
  const TITRES = { vert: "Beau temps sur ton île", jaune: "Quelques nuages", orange: "Ça se couvre" };
  const MESSAGES = {
    vert: "Si tu as de l'énergie en rab, il y a peut-être quelqu'un sous la pluie dans le ciel du campus.",
    jaune: "Rien de grave, mais garde un œil dessus. Si tu as besoin de vider ton sac, Baro est là.",
    orange: "Aujourd'hui, lève le pied. Fais une pause et parle à quelqu'un : ta personne de confiance, un pote, ou Baro."
  };

  // ---------- la semaine (comme des prévisions, mais pour les jours passés) ----------
  function afficherSemaine() {
    const journal = lire("mdc_journal", []);
    const parJour = {};
    for (let i = 0; i < journal.length; i++) parJour[journal[i].jour] = journal[i].meteo;
    const ol = document.getElementById("semaine");
    ol.innerHTML = "";
    for (let k = 6; k >= 0; k--) {
      const d = new Date();
      d.setDate(d.getDate() - k);
      const cle = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      // on vérifie la valeur avant de l'utiliser (le stockage du navigateur peut être modifié)
      const m = LISTE_METEOS.indexOf(parJour[cle]) >= 0 ? parJour[cle] : null;
      const li = document.createElement("li");
      if (k === 0) li.className = "aujourdhui";
      li.innerHTML = m ? emoji(m, 38) : '<span class="vide"></span>';
      const nom = document.createElement("span");
      nom.textContent = k === 0 ? "auj." : d.toLocaleDateString("fr-FR", { weekday: "short" });
      li.appendChild(nom);
      li.setAttribute("aria-label", nom.textContent + " : " + (m ? NOMS_METEO[m] : "rien"));
      ol.appendChild(li);
    }
  }

  // ---------- les premières fois : des stickers qui se débloquent ----------
  function afficherStickers() {
    const faites = lire("mdc_premieres", {});
    const ol = document.getElementById("stickers");
    ol.innerHTML = "";
    for (const cle in PREMIERES) {
      const li = document.createElement("li");
      if (faites[cle]) li.className = "faite";
      li.innerHTML = emoji(PREMIERES_EMOJI[cle], 52);
      const texte = document.createElement("span");
      texte.textContent = PREMIERES_COURT[cle];
      li.appendChild(texte);
      if (faites[cle]) {
        const date = document.createElement("small");
        date.textContent = dateEnFrancais(faites[cle]);
        li.appendChild(date);
      }
      ol.appendChild(li);
    }
  }

  function dernieresSousLaPluie(journal) {
    if (journal.length < 3) return false;
    for (let i = journal.length - 3; i < journal.length; i++) {
      if (journal[i].meteo !== "pluie" && journal[i].meteo !== "orage") return false;
    }
    return true;
  }

  // ---------- publier le bulletin ----------
  const boutonPublier = document.getElementById("enregistrer");
  boutonPublier.addEventListener("click", async function () {
    const info = document.getElementById("info");
    const resultat = document.getElementById("resultat");
    resultat.innerHTML = "";
    if (Object.keys(etat).length === 0) {
      info.textContent = "Choisis la météo d'au moins une zone.";
      return;
    }
    info.textContent = "";
    const consentement = document.getElementById("consentement").checked;
    if (document.getElementById("accepte-rayons").checked && !consentement) {
      info.textContent = "Pour recevoir des rayons, il faut aussi te montrer dans le ciel, sinon personne ne peut te voir.";
      return;
    }
    // bouton bloqué pendant l'envoi, pour ne pas publier deux fois
    boutonPublier.disabled = true;
    await publier(info, resultat, consentement);
    boutonPublier.disabled = false;
  });

  async function publier(info, resultat, consentement) {

    const note = document.getElementById("note").value.trim();
    let danger = false;
    if (note !== "") {
      const analyse = await envoyer("/api/analyse", { texte: note });
      danger = analyse.danger === true;
      if (analyse.erreur) {
        const p = document.createElement("p");
        p.className = "info";
        p.textContent = analyse.erreur + " Ta note n'a pas pu être vérifiée.";
        resultat.appendChild(p);
      }
    }

    const n = compter();
    const meteo = meteoGlobale(n);
    const alerte = niveauAlerte(n, danger);
    const jour = dateDuJour();

    // tout l'écran prend la couleur de ta météo
    changerCiel(meteo);

    // journal privé : on remplace l'entrée du jour si elle existe
    const journal = lire("mdc_journal", []);
    if (journal.length > 0 && journal[journal.length - 1].jour === jour) journal.pop();
    journal.push({ jour: jour, zones: Object.assign({}, etat), meteo: meteo, alerte: alerte, note: note,
                   ciel: consentement, rayons: document.getElementById("accepte-rayons").checked });
    ecrire("mdc_journal", journal);

    // envoi anonyme au ciel du campus, seulement avec l'accord
    if (consentement) {
      const r = await envoyer("/api/meteo", {
        jeton: monJeton(), meteo: meteo, alerte: alerte, consentement: true,
        accepte_rayons: document.getElementById("accepte-rayons").checked
      });
      info.textContent = r.ok ? "C'est publié, ta météo est dans le ciel du campus." : (r.erreur || "Envoi impossible.");
    } else {
      // tu ne veux plus être dans le ciel : si ta météo du jour y était, on la retire
      const r = await envoyer("/api/retirer-meteo", { jeton: monJeton() });
      info.textContent = r.retiree
        ? "C'est noté dans ton journal, et ta météo n'est plus dans le ciel du campus."
        : "C'est noté dans ton journal. Rien n'a été envoyé.";
    }

    // le bulletin selon l'alerte
    if (alerte === "rouge") {
      afficherAide(resultat);
    } else {
      const bloc = document.createElement("div");
      bloc.className = "bulletin " + alerte;
      bloc.innerHTML = emoji(meteo, 72) + '<div><p class="niveau"></p><h3></h3><p></p></div>';
      bloc.querySelector(".niveau").textContent = NIVEAUX[alerte];
      bloc.querySelector("h3").textContent = TITRES[alerte];
      bloc.querySelector("div > p:last-child").textContent = MESSAGES[alerte];
      if (alerte !== "vert") {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn verre petit";
        b.setAttribute("data-respirer", "");
        b.textContent = "Respirer une minute";
        bloc.querySelector("div").appendChild(b);
      }
      resultat.appendChild(bloc);
    }

    // plusieurs bulletins de pluie d'affilée : proposer la personne de confiance
    if (dernieresSousLaPluie(journal)) {
      const confiance = lire("mdc_confiance", "");
      const bloc = document.createElement("div");
      bloc.className = "bulletin jaune";
      bloc.innerHTML = emoji("amis", 72) + '<div><h3>Et si tu lui écrivais ?</h3><p></p></div>';
      bloc.querySelector("p").textContent = confiance
        ? "Tes 3 dernières météos sont sous la pluie. Tu pourrais écrire à " + confiance +
          " : « Salut, ça ne va pas trop en ce moment, tu aurais un moment pour qu'on parle ? »"
        : "Tes 3 dernières météos sont sous la pluie. Pense à écrire à quelqu'un en qui tu as confiance.";
      resultat.appendChild(bloc);
    }

    // les premières fois
    let message = premiereFois("meteo");
    if (note !== "") {
      const m2 = premiereFois("note");
      if (m2 && !message) message = m2;
    }
    // pas de petite fête quand quelqu'un ne va pas bien : on la garde juste en mémoire
    if (alerte !== "rouge") montrerPremiere(message);
    else document.getElementById("premiere").hidden = true;

    afficherSemaine();
    afficherStickers();
  }

  // ---------- personne de confiance ----------
  const champ = document.getElementById("confiance");
  champ.value = lire("mdc_confiance", "");
  document.getElementById("garder-confiance").addEventListener("click", function () {
    ecrire("mdc_confiance", champ.value.trim());
    document.getElementById("info-confiance").textContent = "C'est enregistré, sur ce téléphone seulement.";
  });

  // on remet la carte du jour si un bulletin existe déjà
  const journal = lire("mdc_journal", []);
  if (journal.length > 0 && journal[journal.length - 1].jour === dateDuJour()) {
    const zones = journal[journal.length - 1].zones || {};
    // on remet aussi tes deux choix du jour (ciel et rayons)
    document.getElementById("consentement").checked = journal[journal.length - 1].ciel === true;
    document.getElementById("accepte-rayons").checked = journal[journal.length - 1].rayons === true;
    for (const z in zones) {
      if (ETAPES.indexOf(z) >= 0 && LISTE_METEOS.indexOf(zones[z]) >= 0) etat[z] = zones[z];
    }
    colorierCarte(carte, etat, "toutes");
    for (let i = 0; i < ETAPES.length; i++) {
      if (!etat[ETAPES[i]]) {
        zoneActive = ETAPES[i];
        break;
      }
    }
  }
  afficherEtape();
  afficherSemaine();
  afficherStickers();
}
