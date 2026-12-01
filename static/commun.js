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

// ---------- le bouton orage : respirer ----------
// cohérence cardiaque : 6 respirations par minute (5 s pour inspirer, 5 s pour expirer)
// repris du cours 7C « Le Cœur et l'IA » : 1 minute, ou 5 minutes (méthode 3-6-5)
let rythmeAvant = null;
let rythmeApres = null;

// les 3 rythmes du cœur du cours, avec une météo pour chacun
const RYTHMES = ["turbo", "avion", "coherence"];
const NOMS_RYTHME = { turbo: "Mode turbo", avion: "Mode avion", coherence: "En cohérence" };
const DETAILS_RYTHME = {
  turbo: "Ça s'emballe, ça stresse",
  avion: "Je sens pas grand-chose, pilote auto",
  coherence: "Calme, présent, prêt à décider"
};
const EMOJI_RYTHME = { turbo: "orage", avion: "nuageux", coherence: "soleil" };
// pour écrire « du mode turbo » et « à la cohérence »
const DEPUIS_RYTHME = { turbo: "du mode turbo", avion: "du mode avion", coherence: "de la cohérence" };
const VERS_RYTHME = { turbo: "au mode turbo", avion: "au mode avion", coherence: "à la cohérence" };

function montrerEcranSouffle(nom) {
  const titres = { avant: "À quel rythme bat ton cœur ?", pendant: "On respire un coup", apres: "Et maintenant, ton cœur ?" };
  document.getElementById("titre-souffle").textContent = titres[nom];
  document.getElementById("souffle-avant").hidden = nom !== "avant";
  document.getElementById("souffle-pendant").hidden = nom !== "pendant";
  document.getElementById("souffle-apres").hidden = nom !== "apres";
}

function dessinerRythmes(zone, quand) {
  zone.innerHTML = "";
  for (let i = 0; i < RYTHMES.length; i++) {
    const r = RYTHMES[i];
    const b = document.createElement("button");
    b.type = "button";
    b.className = "rythme";
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = emoji(EMOJI_RYTHME[r], 34) + "<span><strong>" + NOMS_RYTHME[r] + "</strong>" + DETAILS_RYTHME[r] + "</span>";
    b.addEventListener("click", function () {
      // un seul choix à la fois
      const boutons = zone.querySelectorAll(".rythme");
      for (let j = 0; j < boutons.length; j++) boutons[j].setAttribute("aria-pressed", "false");
      b.setAttribute("aria-pressed", "true");
      if (quand === "avant") {
        rythmeAvant = r;
      } else {
        rythmeApres = r;
        afficherBilan();
      }
    });
    zone.appendChild(b);
  }
}

function afficherBilan() {
  let texte = "";
  if (rythmeAvant === null) {
    texte = "Merci d'avoir pris ce moment pour toi.";
  } else if (rythmeAvant === rythmeApres) {
    if (rythmeApres === "coherence") {
      texte = "Toujours en cohérence. Garde ce calme avec toi.";
    } else {
      texte = "Pareil qu'avant ? C'est normal, ça vient avec l'habitude. Essaie 3 fois par jour : matin, midi et soir.";
    }
  } else {
    texte = "Ton cœur est passé " + DEPUIS_RYTHME[rythmeAvant] + " " + VERS_RYTHME[rythmeApres] + ".";
    if (rythmeApres === "coherence") texte += " Bien joué.";
  }
  if (rythmeApres === "turbo") {
    texte += " Si ça reste lourd, en parler aide : le 3114 répond gratuitement, jour et nuit.";
  }
  document.getElementById("bilan-souffle").textContent = texte;
}

function finirSouffle() {
  souffleEnCours = false;
  document.getElementById("rond-souffle").style.transform = "scale(1)";
  rythmeApres = null;
  document.getElementById("bilan-souffle").textContent = "";
  dessinerRythmes(document.getElementById("rythmes-apres"), "apres");
  montrerEcranSouffle("apres");
  document.getElementById("relancer-souffle").focus();
}

// petite vibration au changement (inspire / expire), sur les téléphones qui savent le faire
function vibrer() {
  try {
    if (navigator.vibrate) navigator.vibrate(40);
  } catch (e) {
    // pas grave
  }
}

// Le rythme de la cohérence cardiaque : un cycle de 10 secondes = 1 respiration
// 5 s pour inspirer (le soleil grandit), 5 s pour expirer (il redescend).
// Tout est calculé à partir de l'heure de départ : le rythme ne se décale jamais.
const DUREE_PHASE = 5000;
let souffleEnCours = false;
// numéro de l'exercice en cours : si on relance, l'ancien s'arrête tout seul
let numeroSouffle = 0;

function lancerSouffle(minutes) {
  const rond = document.getElementById("rond-souffle");
  const chiffre = document.getElementById("chiffre-souffle");
  const consigne = document.getElementById("consigne-souffle");
  const compte = document.getElementById("compte-souffle");
  const total = minutes * 6;                 // 6 respirations par minute
  const dureeTotale = total * 2 * DUREE_PHASE;
  // si la personne a demandé moins d'animations, le soleil ne bouge pas (le chiffre et le texte restent)
  const sansAnimation = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const debut = performance.now();
  let dernierePhase = -1;
  let derniereSeconde = -1;

  souffleEnCours = true;
  numeroSouffle++;
  const monNumero = numeroSouffle;
  montrerEcranSouffle("pendant");
  document.getElementById("arreter-souffle").focus();

  function image(maintenant) {
    if (!souffleEnCours || monNumero !== numeroSouffle) return;
    const ecoule = maintenant - debut;
    if (ecoule >= dureeTotale) {
      finirSouffle();
      return;
    }
    const phase = Math.floor(ecoule / DUREE_PHASE);        // 0, 1, 2, 3...
    const dansPhase = ecoule % DUREE_PHASE;                 // de 0 à 4999 ms
    const inspire = phase % 2 === 0;

    // taille du soleil : une courbe douce (lente au début et à la fin, comme un vrai souffle)
    let avance = (1 - Math.cos(Math.PI * dansPhase / DUREE_PHASE)) / 2;   // de 0 à 1
    if (!inspire) avance = 1 - avance;
    if (!sansAnimation) rond.style.transform = "scale(" + (1 + 1.2 * avance) + ")";

    // le texte change seulement quand on passe d'inspire à expire
    if (phase !== dernierePhase) {
      dernierePhase = phase;
      consigne.textContent = inspire ? "Inspire par le nez..." : "Expire doucement...";
      const restant = Math.ceil((dureeTotale - ecoule) / 1000);
      let texte = "Respiration " + (Math.floor(phase / 2) + 1) + " sur " + total;
      if (minutes > 1) texte += ", encore " + Math.floor(restant / 60) + " min " + String(restant % 60).padStart(2, "0");
      compte.textContent = texte;
      if (phase > 0) vibrer();
    }
    // le chiffre au centre : 1, 2, 3, 4, 5 pour suivre le rythme
    const seconde = Math.floor(dansPhase / 1000) + 1;
    if (seconde !== derniereSeconde) {
      derniereSeconde = seconde;
      chiffre.textContent = seconde;
    }
    requestAnimationFrame(image);
  }
  requestAnimationFrame(image);
}

function preparerSouffle() {
  souffleEnCours = false;
  rythmeAvant = null;
  dessinerRythmes(document.getElementById("rythmes-avant"), "avant");
  montrerEcranSouffle("avant");
}

function ouvrirSouffle() {
  preparerSouffle();
  document.getElementById("fenetre-souffle").showModal();
}

// n'importe quel bouton avec data-respirer ouvre l'exercice
document.addEventListener("click", function (e) {
  if (e.target.closest("[data-respirer]")) ouvrirSouffle();
});
const boutonsDuree = document.querySelectorAll("#souffle-avant [data-duree]");
for (let i = 0; i < boutonsDuree.length; i++) {
  boutonsDuree[i].addEventListener("click", function () {
    lancerSouffle(parseInt(boutonsDuree[i].dataset.duree, 10));
  });
}
document.getElementById("arreter-souffle").addEventListener("click", finirSouffle);
document.getElementById("relancer-souffle").addEventListener("click", preparerSouffle);
document.getElementById("fenetre-souffle").addEventListener("close", function () {
  souffleEnCours = false;
  document.getElementById("rond-souffle").style.transform = "scale(1)";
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
