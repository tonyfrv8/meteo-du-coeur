// Fonctions utilisées par toutes les pages

const NOMS_METEO = { soleil: "Soleil", nuageux: "Nuageux", pluie: "Pluie", orage: "Orage" };
const NOMS_ZONES = { famille: "Famille", etudes: "Études", toi: "Toi", potes: "Potes", amour: "Amour" };
const LISTE_METEOS = ["soleil", "nuageux", "pluie", "orage"];

// Une image d'emoji 3D (dossier static/emoji). Décorative : le texte à côté dit déjà tout.
function emoji(nom, taille, classe) {
  return '<img src="/static/emoji/' + nom + '.webp" alt="" width="' + taille + '" height="' + taille + '"' +
         (classe ? ' class="' + classe + '"' : "") + ">";
}

// Le fond de l'écran prend la couleur de la météo
function changerCiel(meteo) {
  if (LISTE_METEOS.indexOf(meteo) >= 0) {
    document.body.dataset.ciel = meteo;
  } else {
    delete document.body.dataset.ciel;
  }
}

// Le jeton anonyme : créé une fois et gardé dans le navigateur
function monJeton() {
  let jeton = null;
  try {
    jeton = localStorage.getItem("mdc_jeton");
  } catch (e) {
    jeton = null;
  }
  if (!jeton) {
    const octets = new Uint8Array(16);
    crypto.getRandomValues(octets);
    jeton = "";
    for (let i = 0; i < octets.length; i++) {
      jeton += octets[i].toString(16).padStart(2, "0");
    }
    try {
      localStorage.setItem("mdc_jeton", jeton);
    } catch (e) {
      // pas grave : le jeton vivra le temps de la page
    }
  }
  return jeton;
}

function lire(cle, defaut) {
  try {
    const valeur = localStorage.getItem(cle);
    if (valeur === null) return defaut;
    return JSON.parse(valeur);
  } catch (e) {
    return defaut;
  }
}

function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (e) {
    // stockage impossible : on continue sans
  }
}

async function envoyer(url, donnees) {
  let reponse;
  try {
    reponse = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(donnees)
    });
  } catch (e) {
    return { erreur: "Le serveur ne répond pas. Il est peut-être éteint.", statut: 0 };
  }
  let json = {};
  try {
    json = await reponse.json();
  } catch (e) {
    json = { erreur: "Le serveur a renvoyé une réponse bizarre." };
  }
  json.statut = reponse.status;
  return json;
}

// La date du jour à l'heure du téléphone, format AAAA-MM-JJ
function dateDuJour() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
         String(d.getDate()).padStart(2, "0");
}

// Affiche le bloc d'aide (3114, 15, 112) dans un conteneur
function afficherAide(conteneur) {
  conteneur.innerHTML = "";
  const modele = document.getElementById("modele-aide");
  conteneur.appendChild(modele.content.cloneNode(true));
}

// Une date AAAA-MM-JJ écrite en français : "mar. 1 déc."
function dateEnFrancais(jour) {
  const morceaux = jour.split("-");
  const d = new Date(Number(morceaux[0]), Number(morceaux[1]) - 1, Number(morceaux[2]));
  if (isNaN(d.getTime())) return jour;
  return d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

// ---------- la carte de l'île ----------

// position des icônes météo sur la carte (repère de 600 x 500)
const POS_ICONES = { famille: [295, 64], etudes: [420, 154], toi: [340, 180], potes: [160, 168], amour: [290, 326] };

// etat : { famille: "soleil", ... }. zoneAnimee : la zone qui vient de changer (elle "pop"),
// ou "toutes" pour faire apparaître les icônes une par une.
function colorierCarte(svg, etat, zoneAnimee) {
  const formes = svg.querySelectorAll(".zone");
  for (let i = 0; i < formes.length; i++) {
    const z = formes[i].dataset.zone;
    let classe = "zone";
    if (etat[z]) classe += " " + etat[z];
    formes[i].setAttribute("class", classe);
  }
  const groupe = svg.querySelector(".icones-zones");
  groupe.innerHTML = "";
  let rang = 0;
  for (const z in etat) {
    if (LISTE_METEOS.indexOf(etat[z]) < 0 || !POS_ICONES[z]) continue;
    const icone = document.createElementNS("http://www.w3.org/2000/svg", "image");
    icone.setAttribute("href", "/static/emoji/" + etat[z] + ".webp");
    icone.setAttribute("x", POS_ICONES[z][0] - 34);
    icone.setAttribute("y", POS_ICONES[z][1] - 34);
    icone.setAttribute("width", 68);
    icone.setAttribute("height", 68);
    if (zoneAnimee === z || zoneAnimee === "toutes") {
      icone.setAttribute("class", "pop");
      icone.style.animationDelay = (zoneAnimee === "toutes" ? rang * 0.12 + 0.2 : 0) + "s";
    }
    groupe.appendChild(icone);
    rang++;
  }
}

// ---------- les premières fois (comme dans la Boussole LIANA) ----------

const PREMIERES = {
  meteo: "Première météo posée",
  note: "Première note écrite",
  ia: "Première discussion avec Baro",
  rayon: "Premier rayon de soleil envoyé",
  merci: "Premier merci reçu"
};
// le nom court, sous chaque sticker
const PREMIERES_COURT = { meteo: "météo", note: "note", ia: "discussion avec Baro", rayon: "rayon envoyé", merci: "merci reçu" };

const PREMIERES_EMOJI = { meteo: "pousse", note: "etincelles", ia: "bulle", rayon: "soleil", merci: "coeur" };

// Note une première fois. Renvoie un petit message, ou null si c'était déjà fait.
function premiereFois(cle) {
  const faites = lire("mdc_premieres", {});
  if (faites[cle]) return null;
  faites[cle] = dateDuJour();
  ecrire("mdc_premieres", faites);
  return { cle: cle, texte: PREMIERES[cle] + " !" };
}

// Affiche le petit message dans la zone prévue de la page, sans popup
function montrerPremiere(message) {
  const zone = document.getElementById("premiere");
  if (!message || !zone) return;
  zone.innerHTML = emoji(PREMIERES_EMOJI[message.cle], 30);
  const texte = document.createElement("span");
  texte.textContent = message.texte;
  zone.appendChild(texte);
  zone.hidden = false;
}

async function toutEffacer() {
  await envoyer("/api/effacer", { jeton: monJeton() });
  try {
    // on efface tout ce que le site a rangé dans le navigateur (les clés qui commencent par mdc_)
    const cles = [];
    for (let i = 0; i < localStorage.length; i++) {
      const cle = localStorage.key(i);
      if (cle && cle.indexOf("mdc_") === 0) cles.push(cle);
    }
    for (let i = 0; i < cles.length; i++) localStorage.removeItem(cles[i]);
  } catch (e) {
    // rien à faire
  }
}

// ---------- le bouton orage : respirer une minute ----------
// cohérence cardiaque : 6 respirations par minute (5 s pour inspirer, 5 s pour expirer)
let minuteurSouffle = null;

function lancerSouffle() {
  const rond = document.getElementById("rond-souffle");
  const consigne = document.getElementById("consigne-souffle");
  const compte = document.getElementById("compte-souffle");
  const relancer = document.getElementById("relancer-souffle");
  let etape = 0;   // 12 étapes de 5 secondes = 6 respirations
  relancer.hidden = true;
  clearInterval(minuteurSouffle);

  function suivante() {
    if (etape >= 12) {
      clearInterval(minuteurSouffle);
      rond.classList.remove("grand");
      consigne.textContent = "Bien joué. Comment tu te sens ?";
      compte.textContent = "";
      relancer.hidden = false;
      return;
    }
    if (etape % 2 === 0) {
      rond.classList.add("grand");
      consigne.textContent = "Inspire par le nez...";
    } else {
      rond.classList.remove("grand");
      consigne.textContent = "Expire doucement...";
    }
    compte.textContent = "Respiration " + (Math.floor(etape / 2) + 1) + " sur 6";
    etape++;
  }
  suivante();
  minuteurSouffle = setInterval(suivante, 5000);
}

function ouvrirSouffle() {
  const fenetre = document.getElementById("fenetre-souffle");
  fenetre.showModal();
  lancerSouffle();
}

// n'importe quel bouton avec data-respirer ouvre l'exercice
document.addEventListener("click", function (e) {
  if (e.target.closest("[data-respirer]")) ouvrirSouffle();
});
document.getElementById("relancer-souffle").addEventListener("click", lancerSouffle);
document.getElementById("fenetre-souffle").addEventListener("close", function () {
  clearInterval(minuteurSouffle);
  document.getElementById("rond-souffle").classList.remove("grand");
});

// ---------- au chargement de chaque page ----------

// la fenêtre "Numéros utiles" (3114, 15, 112), ouverte depuis le bas de page
document.getElementById("ouvrir-aide").addEventListener("click", function () {
  document.getElementById("fenetre-aide").showModal();
});

// si tu as déjà posé ta météo aujourd'hui, le ciel en prend la couleur
{
  const journal = lire("mdc_journal", []);
  if (journal.length > 0 && journal[journal.length - 1].jour === dateDuJour()) {
    changerCiel(journal[journal.length - 1].meteo);
  }
}
