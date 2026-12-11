// Le radar du Cœur : 5 situations, et un radar qui montre où on en est
// La chaîne de la SAE : R (le radar), A (les 5 branches), D (les 5 étapes), Q (les situations), E (les exercices)
// Tout reste dans le navigateur (clé mdc_radar), rien n'est envoyé au serveur.

// les 5 étapes (D), calquées sur les 5 niveaux du référentiel Essaim
const ETAPES = ["Je découvre", "Je m'y mets", "Ça vient bien", "Je gère", "J'aide les autres"];

// les 5 branches (A). Pour chacune : ses étapes (D), sa situation (Q) et son exercice (E)
const BRANCHES = [
  {
    nom: "Mettre des mots sur ce que je ressens",
    court: ["Nommer"],
    emoji: "etincelles",
    niveaux: [
      "Je sens si ça va ou pas, sans savoir quoi exactement.",
      "Je reconnais les grosses émotions : triste, énervé, content.",
      "Je trouve souvent le mot précis : déçu, stressé, soulagé.",
      "Je mets le mot juste, et je sais d'où ça vient.",
      "J'aide aussi les autres à mettre des mots sur ce qu'ils vivent."
    ],
    // plusieurs situations par branche : une est tirée au hasard à chaque test
    situations: [
      {
        question: "Tu sors d'un partiel, t'as l'impression de t'être planté. Tu ressens quoi ?",
        reponses: [
          "Je ne sais pas trop, je me sens juste mal, c'est tout.",
          "Je suis triste, ou énervé, je n'arrive pas à savoir.",
          "Je suis déçu, et un peu énervé contre moi-même.",
          "Je suis déçu, j'avais bossé. Et ma moyenne me stresse.",
          "Je suis déçu, et je demande aux potes comment ça va."
        ]
      },
      {
        question: "Un pote te demande « ça va ? » après une semaine chargée. Tu réponds quoi ?",
        reponses: [
          "Je réponds « ça va », comme d'habitude, même si c'est faux.",
          "Je réponds « bof », sans vraiment savoir pourquoi.",
          "Je lui dis que je suis fatigué et un peu sur les nerfs.",
          "Je lui dis que je suis épuisé, entre le boulot et les cours.",
          "Je lui dis la vérité, puis je lui demande comment il va, lui."
        ]
      },
      {
        question: "T'es énervé toute la journée, sans raison claire. Tu fais quoi ?",
        reponses: [
          "Je subis, et je finis par m'énerver sur tout le monde.",
          "Je me dis que je suis juste de mauvaise humeur.",
          "Je prends un moment pour chercher ce qui m'énerve vraiment.",
          "Je trouve ce qui me frustre, et ça finit par redescendre.",
          "Je trouve ce qui m'énerve, et j'aide un pote à faire pareil."
        ]
      }
    ],
    exercice: {
      titre: "La roue des émotions",
      etapes: [
        "Pars de l'émotion de base : joie, tristesse, peur, colère.",
        "Zoome sur la nuance : t'es triste, ou plutôt déçu ?",
        "Termine la phrase : « je me sens ... parce que ... »."
      ],
      lien: "https://positivepsychology.com/fr/roue-des-emotions/",
      texteLien: "Voir la roue des émotions",
      action: { texte: "Poser ma météo", adresse: "/ma-meteo" }
    }
  },
  {
    nom: "Garder mon sang-froid",
    court: ["Sang-froid"],
    emoji: "orage",
    niveaux: [
      "Quand ça chauffe, j'explose ou je garde tout pour moi.",
      "Je sens la pression monter, mais j'ai du mal à redescendre.",
      "J'ai mes techniques pour me calmer, et je m'en sers.",
      "Je reste calme sous pression, et je dis les choses posément.",
      "Je calme aussi l'ambiance quand les autres s'énervent."
    ],
    // plusieurs situations par branche : une est tirée au hasard à chaque test
    situations: [
      {
        question: "Un pote te clashe devant tout le monde. Ça te vexe. Tu fais quoi ?",
        reponses: [
          "Je lui réponds direct, et ça part en embrouille.",
          "Je ne dis rien, mais j'y pense toute la journée.",
          "Je respire, et je lui en parle plus tard, au calme.",
          "Je lui dis calmement, sur le moment, que ça m'a blessé.",
          "Je reste calme, et j'aide à calmer l'ambiance autour."
        ]
      },
      {
        question: "La veille d'un partiel, rien ne rentre et tu paniques. Tu fais quoi ?",
        reponses: [
          "Je stresse à fond et je ne dors pas de la nuit.",
          "Je laisse tout tomber et je scrolle jusqu'à 3 h.",
          "Je fais une pause, je respire, puis je reprends.",
          "Je respire, je fais un petit planning, et je dors tôt.",
          "Je reste posé, et je rassure mes potes qui paniquent."
        ]
      },
      {
        question: "En projet de groupe, quelqu'un ne fait rien et le rendu est demain. Tu fais quoi ?",
        reponses: [
          "Je l'insulte devant tout le monde sur le groupe WhatsApp.",
          "Je fais sa part en râlant, sans jamais lui en parler.",
          "J'attends d'être calme, puis je lui envoie un message.",
          "Je l'appelle, et on se répartit calmement ce qui reste.",
          "Je reste calme, et j'aide tout le groupe à se remotiver."
        ]
      }
    ],
    exercice: {
      titre: "Respirer en 3-6-5",
      etapes: [
        "Inspire 5 secondes, souffle 5 secondes.",
        "6 respirations par minute, 5 minutes, 3 fois par jour.",
        "Note ton stress avant et après : tu vas voir la différence."
      ],
      lien: "https://www.ulaval.ca/mon-equilibre-ul/mes-habitudes-de-vie/coherence-cardiaque",
      texteLien: "Comprendre la cohérence cardiaque",
      action: { texte: "Respirer 1 minute avec nous", respirer: true }
    }
  },
  {
    nom: "Écouter pour de vrai",
    court: ["Écouter"],
    emoji: "bulle",
    niveaux: [
      "J'écoute d'une oreille, la tête ailleurs.",
      "J'écoute, mais je coupe vite pour donner mon avis.",
      "Je laisse l'autre finir et je pose des questions.",
      "Je reformule pour être sûr d'avoir compris, et je capte ce que l'autre ressent.",
      "Les gens viennent me parler parce qu'ils se sentent vraiment écoutés."
    ],
    // plusieurs situations par branche : une est tirée au hasard à chaque test
    situations: [
      {
        question: "Ta pote te raconte qu'elle galère avec sa famille. Tu fais quoi ?",
        reponses: [
          "Je l'écoute, mais je regarde mon téléphone.",
          "Je lui dis tout de suite ce qu'elle devrait faire.",
          "Je la laisse finir, et je lui pose des questions.",
          "Je reformule, et je lui demande de quoi elle a besoin.",
          "Je l'écoute vraiment, comme je le fais souvent."
        ]
      },
      {
        question: "Un pote t'appelle pour te raconter sa rupture, mais t'es crevé. Tu fais quoi ?",
        reponses: [
          "Je dis « ouais, ouais » en faisant autre chose.",
          "Je lui raconte tout de suite ma propre rupture.",
          "Je l'écoute jusqu'au bout, et je pose des questions.",
          "Je reformule, puis je lui demande ce qui l'aiderait.",
          "Je l'écoute. Il sait qu'il peut toujours m'appeler."
        ]
      },
      {
        question: "En TD, une camarade explique son idée, mais t'as déjà la tienne. Tu fais quoi ?",
        reponses: [
          "Je la coupe pour placer mon idée le plus vite possible.",
          "Je l'écoute à moitié, en préparant ce que je vais dire.",
          "Je la laisse finir, et je lui pose une question.",
          "Je résume son idée pour vérifier, puis je donne la mienne.",
          "J'écoute, et je fais parler ceux qui n'osent pas."
        ]
      }
    ],
    exercice: {
      titre: "Le « si je comprends bien »",
      etapes: [
        "La prochaine fois qu'un pote te parle, laisse-le finir.",
        "Avant de répondre, dis : « Si je comprends bien, tu... »",
        "Puis demande : « Et là, t'as besoin de quoi ? »"
      ],
      lien: "https://positivepsychology.com/fr/techniques-d-ecoute-active/",
      texteLien: "Les techniques d'écoute active",
      action: { texte: "Répondre à une question du campus", adresse: "/questions" }
    }
  },
  {
    nom: "Être là pour un pote",
    court: ["Être là"],
    emoji: "coeur",
    niveaux: [
      "Quand quelqu'un va mal, je ne sais pas quoi faire, alors je laisse.",
      "Je dis « courage » ou « ça va aller » pour être gentil.",
      "Je montre que je comprends que c'est dur, sans juger.",
      "Je suis là, je demande ce qui se passe, et je sais vers qui l'orienter si c'est grave.",
      "J'aide aussi les autres à savoir comment soutenir quelqu'un."
    ],
    // plusieurs situations par branche : une est tirée au hasard à chaque test
    situations: [
      {
        question: "Sur le forum, un étudiant écrit « je suis à bout ». Tu fais quoi ?",
        reponses: [
          "Je passe mon chemin, je ne saurais pas quoi lui dire.",
          "Je lui écris juste : « Courage, ça va aller ! »",
          "Je lui écris que ça a l'air dur, et que je suis là.",
          "Je demande ce qui se passe, et je parle du 3114 si besoin.",
          "Je lui réponds, et j'aide les autres à bien lui répondre."
        ]
      },
      {
        question: "Ton pote rate son année et te dit qu'il est nul. Tu lui réponds quoi ?",
        reponses: [
          "Je change vite de sujet, ça me met mal à l'aise.",
          "Je lui dis : « Au moins, t'es pas le seul dans ce cas ! »",
          "Je lui dis que ça doit être dur, et que je suis là.",
          "Je lui propose d'en parler et de chercher des solutions.",
          "Je le soutiens, et je dis aux autres de ne pas le juger."
        ]
      },
      {
        question: "Une nouvelle de la promo mange toujours seule au resto U. Tu fais quoi ?",
        reponses: [
          "Rien, je ne la connais pas, ce n'est pas mon problème.",
          "Je me dis que quelqu'un d'autre ira la voir.",
          "Je vais lui proposer de venir manger avec nous.",
          "Je l'invite, et je repasse la voir les jours suivants.",
          "Je l'invite, et toute la bande l'accueille bien."
        ]
      }
    ],
    exercice: {
      titre: "3 minutes sur l'empathie",
      etapes: [
        "Regarde la vidéo de Brené Brown (en anglais, mets les sous-titres).",
        "L'idée à retenir : « je suis là » aide plus que « au moins, t'as... ».",
        "Tu peux tester en envoyant un rayon de soleil à quelqu'un sous la pluie."
      ],
      lien: "https://www.youtube.com/watch?v=1Evwgu369Jw",
      texteLien: "Voir la vidéo (3 min)",
      action: { texte: "Envoyer un rayon de soleil", adresse: "/ciel" }
    }
  },
  {
    nom: "Oser demander de l'aide",
    court: ["Demander", "de l'aide"],
    emoji: "telephone",
    niveaux: [
      "Je garde tout pour moi, même quand ça dure.",
      "J'y pense, mais je n'ose pas en parler.",
      "J'en parle à un proche quand ça ne va pas.",
      "Je sais vers qui me tourner : un proche, le service de santé de la fac, le 3040.",
      "J'ose demander de l'aide, et je pousse les autres à le faire."
    ],
    // plusieurs situations par branche : une est tirée au hasard à chaque test
    situations: [
      {
        question: "Ça fait deux semaines que tu dors mal et que t'as plus envie de rien. Tu fais quoi ?",
        reponses: [
          "Rien, je me dis que ça va finir par passer.",
          "Je cherche des réponses sur internet, sans en parler.",
          "J'en parle à un pote ou à quelqu'un de ma famille.",
          "J'en parle à un proche, et j'appelle aussi le 3040.",
          "J'en parle, et je pousse mes potes à oser le faire aussi."
        ]
      },
      {
        question: "T'es complètement perdu dans une matière, et le partiel approche. Tu fais quoi ?",
        reponses: [
          "Rien, je verrai bien ce que ça donne le jour J.",
          "Je galère seul sur YouTube, sans rien demander.",
          "Je demande à un pote de la promo de m'expliquer.",
          "Je vais voir le prof ou un tuteur pour qu'il m'explique.",
          "Je demande de l'aide, et je lance un groupe de révision."
        ]
      },
      {
        question: "Les soucis d'argent te prennent la tête depuis des semaines. Tu fais quoi ?",
        reponses: [
          "Je garde ça pour moi, parce que j'ai trop honte.",
          "J'y pense tout le temps, mais je n'en parle à personne.",
          "J'en parle à quelqu'un en qui j'ai vraiment confiance.",
          "Je prends rendez-vous avec le service social du Crous.",
          "J'y vais, et je dis aux potes que ces aides existent."
        ]
      }
    ],
    exercice: {
      titre: "Ton filet de sécurité",
      etapes: [
        "Choisis ta personne de confiance dans « Ma météo ».",
        "Enregistre le 3040 dans ton tel. À La Réunion : du lundi au vendredi de 12 h à 23 h, le samedi de 12 h à 16 h (1 h plus tard quand la métropole est à l'heure d'hiver).",
        "Urgence : le 3114 répond jour et nuit."
      ],
      lien: "https://www.etudiant.gouv.fr/fr/3040",
      texteLien: "Le 3040 en détail",
      action: { texte: "Choisir ma personne de confiance", adresse: "/ma-meteo" }
    }
  }
];

const CLE_RADAR = "mdc_radar";
const MAX_RESULTATS = 12;

let numeroQuestion = 0;
let reponsesDonnees = [];      // le niveau choisi (1 à 5) pour chaque branche
let situationsChoisies = [];   // le numéro de la situation tirée pour chaque branche

// ---------- l'historique, gardé sur le téléphone ----------

// on relit l'historique, et on ne garde que ce qui a la bonne forme (le stockage peut avoir été modifié)
function lireHistorique() {
  const brut = lire(CLE_RADAR, []);
  const propre = [];
  if (!Array.isArray(brut)) return propre;
  for (let i = 0; i < brut.length; i++) {
    const r = brut[i];
    if (!r || typeof r.jour !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.jour)) continue;
    if (!Array.isArray(r.niveaux) || r.niveaux.length !== BRANCHES.length) continue;
    let ok = true;
    for (let j = 0; j < r.niveaux.length; j++) {
      const n = r.niveaux[j];
      if (!Number.isInteger(n) || n < 1 || n > 5) ok = false;
    }
    if (!ok) continue;
    const resultat = { jour: r.jour, niveaux: r.niveaux };
    // les situations vues ce jour-là (pour ne pas retomber sur les mêmes la fois d'après)
    if (Array.isArray(r.situations) && r.situations.length === BRANCHES.length) {
      let bonnes = true;
      for (let j = 0; j < r.situations.length; j++) {
        const s = r.situations[j];
        if (!Number.isInteger(s) || s < 0 || s >= BRANCHES[j].situations.length) bonnes = false;
      }
      if (bonnes) resultat.situations = r.situations;
    }
    propre.push(resultat);
  }
  return propre;
}

function garderResultat(niveaux, situations) {
  const historique = lireHistorique();
  const jour = dateDuJour();
  // un seul radar par jour : si on refait le test le même jour, on remplace
  if (historique.length > 0 && historique[historique.length - 1].jour === jour) {
    historique.pop();
  }
  historique.push({ jour: jour, niveaux: niveaux, situations: situations });
  while (historique.length > MAX_RESULTATS) historique.shift();
  ecrire(CLE_RADAR, historique);
}

// ---------- le dessin du radar (SVG) ----------

const NS = "http://www.w3.org/2000/svg";

function element(nom, attributs) {
  const el = document.createElementNS(NS, nom);
  for (const cle in attributs) el.setAttribute(cle, attributs[cle]);
  return el;
}

// la position d'un point : branche numéro i, à la distance r du centre
function point(i, r, cx, cy) {
  const angle = -Math.PI / 2 + i * 2 * Math.PI / BRANCHES.length;
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

function cheminPolygone(niveaux, rayon, cx, cy) {
  let texte = "";
  for (let i = 0; i < niveaux.length; i++) {
    const p = point(i, rayon * niveaux[i] / 5, cx, cy);
    texte += p[0].toFixed(1) + "," + p[1].toFixed(1) + " ";
  }
  return texte.trim();
}

// niveaux : le radar à dessiner ; avant : le radar d'avant (ou null)
function dessinerRadar(conteneur, niveaux, avant) {
  const cx = 180, cy = 165, rayon = 108;
  const svg = element("svg", { viewBox: "0 0 360 330", class: "radar", role: "img" });

  // le texte lu par les lecteurs d'écran
  let resume = "Ton radar du Cœur : ";
  for (let i = 0; i < BRANCHES.length; i++) {
    resume += BRANCHES[i].nom + ", étape " + niveaux[i] + " sur 5";
    resume += (i < BRANCHES.length - 1) ? " ; " : ".";
  }
  svg.setAttribute("aria-label", resume);

  // les 5 anneaux (une étape par anneau)
  for (let e = 1; e <= 5; e++) {
    const tous = [5, 5, 5, 5, 5];
    svg.appendChild(element("polygon", {
      points: cheminPolygone(tous, rayon * e / 5, cx, cy),
      class: e === 5 ? "anneau dernier" : "anneau"
    }));
  }

  // les axes et les noms des branches
  for (let i = 0; i < BRANCHES.length; i++) {
    const bout = point(i, rayon, cx, cy);
    svg.appendChild(element("line", { x1: cx, y1: cy, x2: bout[0], y2: bout[1], class: "axe" }));

    const place = point(i, rayon + 26, cx, cy);
    let ancre = "middle";
    if (place[0] < cx - 10) ancre = "end";
    if (place[0] > cx + 10) ancre = "start";
    const lignes = BRANCHES[i].court;
    // on remonte un peu le texte s'il est sur deux lignes, pour qu'il reste centré
    let y = place[1] + 5 - (lignes.length - 1) * 8;
    if (i === 0) y -= 6;
    const texte = element("text", { x: place[0].toFixed(1), y: y.toFixed(1), "text-anchor": ancre, class: "nom-axe" });
    for (let l = 0; l < lignes.length; l++) {
      const morceau = element("tspan", { x: place[0].toFixed(1), dy: l === 0 ? "0" : "16" });
      morceau.textContent = lignes[l];
      texte.appendChild(morceau);
    }
    svg.appendChild(texte);
  }

  // le radar d'avant, en pointillés
  if (avant) {
    svg.appendChild(element("polygon", { points: cheminPolygone(avant, rayon, cx, cy), class: "forme-avant" }));
  }

  // le radar d'aujourd'hui
  svg.appendChild(element("polygon", { points: cheminPolygone(niveaux, rayon, cx, cy), class: "forme" }));
  for (let i = 0; i < niveaux.length; i++) {
    const p = point(i, rayon * niveaux[i] / 5, cx, cy);
    svg.appendChild(element("circle", { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 5, class: "sommet" }));
  }

  conteneur.innerHTML = "";
  conteneur.appendChild(svg);
}

// ---------- les questions ----------

// on mélange l'ordre des réponses, pour que la « meilleure » ne soit pas toujours en bas
function melanger(liste) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = liste[i];
    liste[i] = liste[j];
    liste[j] = tmp;
  }
  return liste;
}

function montrerEcran(nom) {
  document.getElementById("ecran-debut").hidden = (nom !== "debut");
  document.getElementById("ecran-questions").hidden = (nom !== "questions");
  document.getElementById("ecran-resultat").hidden = (nom !== "resultat");
}

function afficherQuestion() {
  const branche = BRANCHES[numeroQuestion];
  const situation = branche.situations[situationsChoisies[numeroQuestion]];

  // les petits points de progression
  const pas = document.getElementById("pas-radar");
  pas.innerHTML = "";
  for (let i = 0; i < BRANCHES.length; i++) {
    const rond = document.createElement("span");
    if (i < numeroQuestion) rond.className = "fait";
    if (i === numeroQuestion) rond.className = "actuel";
    pas.appendChild(rond);
  }

  document.getElementById("progres-radar").textContent = "Situation " + (numeroQuestion + 1) + " sur " + BRANCHES.length;
  document.getElementById("branche-radar").innerHTML = emoji(branche.emoji, 28) + "<span></span>";
  document.querySelector("#branche-radar span").textContent = branche.nom;
  document.getElementById("question-radar").textContent = situation.question;

  // les 5 réponses, dans le désordre. Le niveau est rangé dans data-niveau.
  const ordre = melanger([0, 1, 2, 3, 4]);
  const zone = document.getElementById("choix-radar");
  zone.innerHTML = "";
  for (let i = 0; i < ordre.length; i++) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "choix";
    bouton.dataset.niveau = ordre[i] + 1;
    bouton.textContent = situation.reponses[ordre[i]];
    if (reponsesDonnees[numeroQuestion] === ordre[i] + 1) bouton.setAttribute("aria-pressed", "true");
    zone.appendChild(bouton);
  }

  document.getElementById("retour-radar").hidden = (numeroQuestion === 0);
  document.getElementById("question-radar").focus();
}

document.getElementById("choix-radar").addEventListener("click", function (e) {
  const bouton = e.target.closest(".choix");
  if (!bouton) return;
  bouton.setAttribute("aria-pressed", "true");
  reponsesDonnees[numeroQuestion] = Number(bouton.dataset.niveau);
  // un petit temps pour voir son choix, puis on passe à la suite
  setTimeout(function () {
    if (numeroQuestion < BRANCHES.length - 1) {
      numeroQuestion++;
      afficherQuestion();
    } else {
      finirTest();
    }
  }, 260);
});

document.getElementById("retour-radar").addEventListener("click", function () {
  if (numeroQuestion > 0) {
    numeroQuestion--;
    afficherQuestion();
  }
});

// pour chaque branche, on tire une situation au hasard,
// mais jamais celle de la dernière fois
function tirerSituations() {
  const historique = lireHistorique();
  let derniere = null;
  if (historique.length > 0 && historique[historique.length - 1].situations) {
    derniere = historique[historique.length - 1].situations;
  }
  const choix = [];
  for (let i = 0; i < BRANCHES.length; i++) {
    const possibles = [];
    for (let s = 0; s < BRANCHES[i].situations.length; s++) {
      if (derniere === null || s !== derniere[i]) possibles.push(s);
    }
    choix.push(possibles[Math.floor(Math.random() * possibles.length)]);
  }
  return choix;
}

function commencerTest() {
  numeroQuestion = 0;
  reponsesDonnees = [];
  situationsChoisies = tirerSituations();
  montrerEcran("questions");
  afficherQuestion();
}

function finirTest() {
  const niveaux = [];
  for (let i = 0; i < BRANCHES.length; i++) niveaux.push(reponsesDonnees[i]);
  garderResultat(niveaux, situationsChoisies);
  afficherResultat();
  // on amène le lecteur d'écran (et le clavier) sur le résultat
  document.getElementById("titre-resultat").focus();
  window.scrollTo(0, 0);
}

// ---------- le résultat ----------

// ajoute le point final, sauf si la phrase finit déjà par un point (ex : « 4 déc. »)
function finirPhrase(texte) {
  if (texte.charAt(texte.length - 1) === ".") return texte;
  return texte + ".";
}

function dateCourte(jour) {
  const mois = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const morceaux = jour.split("-");
  return Number(morceaux[2]) + " " + mois[Number(morceaux[1]) - 1];
}

function afficherResultat() {
  const historique = lireHistorique();
  if (historique.length === 0) {
    montrerEcran("debut");
    return;
  }
  const dernier = historique[historique.length - 1];
  const niveaux = dernier.niveaux;
  let avant = null;
  if (historique.length >= 2) avant = historique[historique.length - 2];

  montrerEcran("resultat");
  document.getElementById("titre-resultat").textContent =
    dernier.jour === dateDuJour() ? "Ton radar aujourd'hui" : "Ton radar du " + dateCourte(dernier.jour);
  dessinerRadar(document.getElementById("radar-resultat"), niveaux, avant ? avant.niveaux : null);

  // la légende, seulement s'il y a un radar d'avant
  const legende = document.getElementById("legende-radar");
  if (avant) {
    legende.innerHTML = '<span class="pastille maintenant"></span>Maintenant <span class="pastille avant"></span>Le ' + dateCourte(avant.jour);
  } else {
    legende.innerHTML = "";
  }

  // le point fort et la branche à travailler en premier (pas de note globale)
  let fort = 0, faible = 0;
  for (let i = 1; i < niveaux.length; i++) {
    if (niveaux[i] > niveaux[fort]) fort = i;
    if (niveaux[i] < niveaux[faible]) faible = i;
  }
  let phrase;
  if (niveaux[fort] === niveaux[faible]) {
    phrase = "Ton radar est bien équilibré. Si tu veux une piste, prends la branche qui te parle le plus.";
  } else {
    phrase = "Ton point fort : « " + BRANCHES[fort].nom + " ». Si tu veux une piste pour cette semaine : « " + BRANCHES[faible].nom + " ».";
  }
  document.getElementById("phrase-resultat").textContent = phrase;

  // si la personne dit garder tout pour elle, on lui montre doucement vers qui se tourner
  document.getElementById("aide-douce").hidden = (niveaux[4] > 2);

  // une carte par branche : on commence par le point fort, pour ne pas ouvrir sur ce qui coince
  const ordre = [fort];
  for (let i = 0; i < BRANCHES.length; i++) {
    if (i !== fort) ordre.push(i);
  }
  const zone = document.getElementById("cartes-branches");
  zone.innerHTML = "";
  for (let k = 0; k < ordre.length; k++) {
    const i = ordre[k];
    zone.appendChild(carteBranche(i, niveaux[i], avant ? avant.niveaux[i] : null, avant ? avant.jour : null));
  }
}

// la carte d'une branche : son étape (D), ce qui a bougé, la prochaine étape et l'exercice (E)
function carteBranche(i, niveau, niveauAvant, jourAvant) {
  const branche = BRANCHES[i];
  const carte = document.createElement("article");
  carte.className = "verre carte-branche";

  const tete = document.createElement("div");
  tete.className = "tete-branche";
  tete.innerHTML = emoji(branche.emoji, 40);
  const titre = document.createElement("h3");
  titre.textContent = branche.nom;
  tete.appendChild(titre);
  carte.appendChild(tete);

  // l'échelle des 5 étapes
  const echelle = document.createElement("div");
  echelle.className = "echelle";
  echelle.setAttribute("aria-hidden", "true");
  for (let e = 1; e <= 5; e++) {
    const barre = document.createElement("span");
    if (e <= niveau) barre.className = "pleine";
    echelle.appendChild(barre);
  }
  carte.appendChild(echelle);

  const etape = document.createElement("p");
  etape.className = "etape-branche";
  etape.textContent = "Étape " + niveau + " sur 5 : " + ETAPES[niveau - 1].toLowerCase();
  carte.appendChild(etape);

  // on parle de la réponse du jour, pas de la personne
  const description = document.createElement("p");
  description.className = "info";
  description.textContent = "Ta réponse d'aujourd'hui ressemble à ça : « " + branche.niveaux[niveau - 1] + " »";
  carte.appendChild(description);

  // ce qui a bougé depuis la dernière fois
  if (niveauAvant !== null) {
    const bouge = document.createElement("p");
    bouge.className = "bouge";
    const ecart = niveau - niveauAvant;
    if (ecart > 0) {
      bouge.classList.add("monte");
      bouge.textContent = finirPhrase("+" + ecart + " depuis le " + dateCourte(jourAvant)) + " Ça avance !";
    } else if (ecart < 0) {
      bouge.textContent = finirPhrase(ecart + " depuis le " + dateCourte(jourAvant)) + " Une semaine compliquée, ça arrive.";
    } else {
      bouge.textContent = finirPhrase("Pareil que le " + dateCourte(jourAvant));
    }
    carte.appendChild(bouge);
  }

  // la prochaine étape
  if (niveau < 5) {
    const suite = document.createElement("p");
    suite.className = "suite-branche";
    suite.innerHTML = "<b>Le pas d'après :</b> ";
    suite.appendChild(document.createTextNode(branche.niveaux[niveau]));
    carte.appendChild(suite);
  } else {
    const suite = document.createElement("p");
    suite.className = "suite-branche";
    suite.textContent = "Tu es au top sur ce point. Ton vécu peut aider d'autres étudiants, sur le forum par exemple.";
    carte.appendChild(suite);
  }

  // l'exercice (E)
  const exo = document.createElement("div");
  exo.className = "exercice";
  const titreExo = document.createElement("h4");
  titreExo.textContent = "Si tu veux essayer : " + branche.exercice.titre;
  exo.appendChild(titreExo);
  const liste = document.createElement("ol");
  for (let e = 0; e < branche.exercice.etapes.length; e++) {
    const li = document.createElement("li");
    li.textContent = branche.exercice.etapes[e];
    liste.appendChild(li);
  }
  exo.appendChild(liste);

  const boutons = document.createElement("div");
  boutons.className = "boutons";
  const action = branche.exercice.action;
  let bouton;
  if (action.respirer) {
    bouton = document.createElement("button");
    bouton.type = "button";
    bouton.setAttribute("data-respirer", "");
  } else {
    bouton = document.createElement("a");
    bouton.href = action.adresse;
  }
  bouton.className = "btn mangue petit";
  bouton.textContent = action.texte;
  boutons.appendChild(bouton);

  const lien = document.createElement("a");
  lien.className = "btn verre petit";
  lien.href = branche.exercice.lien;
  lien.target = "_blank";
  lien.rel = "noopener";
  lien.textContent = branche.exercice.texteLien;
  boutons.appendChild(lien);
  exo.appendChild(boutons);
  carte.appendChild(exo);

  return carte;
}

// ---------- au chargement ----------

function preparerDebut() {
  const historique = lireHistorique();
  const zoneRadar = document.getElementById("radar-debut");
  if (historique.length > 0) {
    const dernier = historique[historique.length - 1];
    dessinerRadar(zoneRadar, dernier.niveaux, null);
    zoneRadar.hidden = false;
    document.getElementById("texte-debut").textContent =
      finirPhrase("Ton dernier radar date du " + dateCourte(dernier.jour)) + " Ça a bougé depuis ? Refais-le : nouvelles situations, 2 minutes.";
    document.getElementById("commencer").textContent = "Refaire mon radar";
    document.getElementById("revoir").hidden = false;
  }
  montrerEcran("debut");
}

document.getElementById("commencer").addEventListener("click", commencerTest);
document.getElementById("recommencer").addEventListener("click", commencerTest);
document.getElementById("revoir").addEventListener("click", afficherResultat);

boutonAConfirmer(document.getElementById("effacer-radar"), {
  texteSur: "Sûr\u00a0? Touche encore pour effacer",
  action: function () {
    try { localStorage.removeItem(CLE_RADAR); } catch (e) { /* rien */ }
    document.getElementById("info-radar").textContent = "";
    location.reload();
  }
});

preparerDebut();
