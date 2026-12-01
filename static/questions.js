// Page « Questions du campus » : le forum d'entraide entre étudiants

const NOMS_THEMES = { etudes: "Études", vie: "Vie à la fac", argent: "Argent, logement", moral: "Moral", autre: "Autre" };
const NOMS_ETATS = { attente: "Relu bientôt", publiee: "Publié", refusee: "Refusé", signalee: "Caché" };

let tri = "recentes";
let categorie = "";
let recherche = "";
let minuteurRecherche = null;
let minuteurSimilaires = null;

// Crée un élément avec une classe et un texte (textContent : jamais de HTML venant des gens)
function creer(balise, classe, texte) {
  const el = document.createElement(balise);
  if (classe) el.className = classe;
  if (texte) el.textContent = texte;
  return el;
}

function bouton(classe, texte) {
  const b = creer("button", classe, texte);
  b.type = "button";
  return b;
}

// « aujourd'hui », « hier », « il y a 4 j », sinon la date
function quand(jour) {
  const aujourdhui = new Date(dateDuJour());
  const d = new Date(jour);
  const jours = Math.round((aujourdhui - d) / 86400000);
  if (isNaN(jours)) return jour;
  if (jours <= 0) return "aujourd'hui";
  if (jours === 1) return "hier";
  if (jours < 7) return "il y a " + jours + " j";
  return dateEnFrancais(jour);
}

function pastilleTheme(cle) {
  const p = creer("span", "theme-pastille");
  p.appendChild(creer("span", "point " + cle));
  p.appendChild(document.createTextNode(NOMS_THEMES[cle] || "Autre"));
  return p;
}

// Un bouton qui demande une 2e touche avant d'agir (pas de fenêtre confirm() qui bloque la page)
function boutonEnDeuxTemps(classe, texte, texteSur, action) {
  const b = bouton(classe, texte);
  b.addEventListener("click", function () {
    if (b.dataset.sur !== "oui") {
      b.dataset.sur = "oui";
      b.textContent = texteSur;
      return;
    }
    action(b);
  });
  return b;
}

function boutonSignaler(sorte, id) {
  return boutonEnDeuxTemps("lien-signaler", "Signaler", "Sûr ? Touche encore", async function (b) {
    const res = await envoyer("/api/forum/signaler", { jeton: monJeton(), sorte: sorte, id: id });
    if (res.ok) {
      b.textContent = "Signalé, un modo va regarder";
      b.disabled = true;
    }
  });
}

// « Moi aussi » (question) ou « Ça m'aide » (réponse)
function boutonReaction(sorte, id, texte, total, actif) {
  const b = bouton("reaction", "");
  b.setAttribute("aria-pressed", actif ? "true" : "false");
  function afficher(n) {
    b.textContent = texte + (n > 0 ? "  " + n : "");
  }
  afficher(total);
  b.addEventListener("click", async function () {
    b.disabled = true;
    const res = await envoyer("/api/forum/reagir", { jeton: monJeton(), sorte: sorte, id: id });
    b.disabled = false;
    if (res.ok) {
      b.setAttribute("aria-pressed", res.actif ? "true" : "false");
      afficher(res.total);
    }
  });
  return b;
}

// ---------- le fil des questions ----------

async function chargerFil() {
  const fil = document.getElementById("fil");
  if (tri === "mes") {
    chargerMesPosts();
    return;
  }
  const res = await envoyer("/api/forum/liste", { jeton: monJeton(), tri: tri, categorie: categorie, recherche: recherche });
  fil.innerHTML = "";
  if (res.erreur) {
    fil.appendChild(creer("p", "info", res.erreur));
    return;
  }
  const pastille = document.getElementById("compte-attente");
  pastille.textContent = res.sans_reponse;
  pastille.hidden = res.sans_reponse === 0;

  if (res.questions.length === 0) {
    const vide = creer("div", "vide");
    if (recherche !== "") {
      vide.appendChild(creer("p", "", "Rien trouvé pour « " + recherche + " »."));
    } else if (tri === "sans_reponse") {
      vide.appendChild(creer("p", "", "Toutes les questions ont une réponse. Bien joué !"));
    } else {
      vide.appendChild(creer("p", "", "Pas encore de question ici."));
    }
    const poser = bouton("btn mangue petit", "Poser la première");
    poser.addEventListener("click", ouvrirPoser);
    vide.appendChild(poser);
    fil.appendChild(vide);
    return;
  }
  for (let i = 0; i < res.questions.length; i++) {
    fil.appendChild(carteQuestion(res.questions[i]));
  }
}

function carteQuestion(q) {
  const carte = creer("article", "carte-q");
  const haut = creer("div", "haut-carte");
  haut.appendChild(pastilleTheme(q.categorie));
  if (q.resolue) haut.appendChild(creer("span", "etiquette resolue", "Résolue"));
  if (q.equipe) haut.appendChild(creer("span", "etiquette equipe", "Équipe"));
  haut.appendChild(creer("span", "quand", quand(q.jour)));
  carte.appendChild(haut);

  // le texte de la question ouvre la discussion
  const texte = bouton("texte-q", q.texte);
  texte.addEventListener("click", function () { ouvrirFil(q.id); });
  carte.appendChild(texte);

  const bas = creer("div", "bas-carte");
  bas.appendChild(boutonReaction("question", q.id, "Moi aussi", q.moi_aussi, q.j_ai_dit_moi_aussi));
  let titre = q.nb + " réponse" + (q.nb > 1 ? "s" : "");
  if (q.nb === 0) titre = "Réponds en premier";
  const repondre = bouton("lien-fil", titre);
  repondre.addEventListener("click", function () { ouvrirFil(q.id); });
  bas.appendChild(repondre);
  carte.appendChild(bas);
  return carte;
}

// ---------- une question et ses réponses ----------

async function ouvrirFil(id) {
  const fenetre = document.getElementById("fenetre-fil");
  const contenu = document.getElementById("contenu-fil");
  contenu.innerHTML = "";
  contenu.appendChild(creer("p", "info", "Chargement..."));
  if (!fenetre.open) fenetre.showModal();
  const res = await envoyer("/api/forum/question", { jeton: monJeton(), id: id });
  contenu.innerHTML = "";
  if (res.erreur) {
    contenu.appendChild(creer("p", "info", res.erreur));
    return;
  }
  const q = res.question;

  const bloc = creer("div", "question-fil");
  const haut = creer("div", "haut-carte");
  haut.appendChild(pastilleTheme(q.categorie));
  haut.appendChild(creer("span", "quand", q.nom + ", " + quand(q.jour)));
  bloc.appendChild(haut);
  bloc.appendChild(creer("p", "texte-fil", q.texte));
  const actions = creer("div", "bas-carte");
  actions.appendChild(boutonReaction("question", q.id, "Moi aussi", q.moi_aussi, q.j_ai_dit_moi_aussi));
  if (!q.a_moi && !q.equipe) actions.appendChild(boutonSignaler("question", q.id));
  bloc.appendChild(actions);
  contenu.appendChild(bloc);

  const liste = creer("div", "reponses-fil");
  if (res.reponses.length === 0) {
    liste.appendChild(creer("p", "info", "Personne n'a encore répondu. Ton vécu peut vraiment aider."));
  }
  for (let i = 0; i < res.reponses.length; i++) {
    liste.appendChild(blocReponse(res.reponses[i], q));
  }
  contenu.appendChild(liste);
  contenu.appendChild(formulaireReponse(q.id));
}

function blocReponse(r, q) {
  let classe = "reponse";
  if (r.validee) classe += " validee";
  if (r.equipe) classe += " equipe";
  const bloc = creer("div", classe);
  const haut = creer("div", "haut-carte");
  haut.appendChild(creer("span", "nom", r.nom));
  if (r.auteur) haut.appendChild(creer("span", "etiquette", "Auteur"));
  if (r.vecu) haut.appendChild(creer("span", "etiquette vecu", "A vécu ça"));
  if (r.validee) haut.appendChild(creer("span", "etiquette resolue", "A aidé l'auteur"));
  haut.appendChild(creer("span", "quand", quand(r.jour)));
  bloc.appendChild(haut);
  bloc.appendChild(creer("p", "", r.texte));

  const actions = creer("div", "bas-carte");
  actions.appendChild(boutonReaction("reponse", r.id, "Ça m'aide", r.utile, r.j_ai_dit_utile));
  // l'auteur de la question peut dire quelle réponse l'a aidé
  if (q.a_moi && !r.a_moi) {
    const valider = bouton("lien-fil", r.validee ? "Retirer" : "C'est ça qui m'a aidé");
    valider.addEventListener("click", async function () {
      const res = await envoyer("/api/forum/valider", { jeton: monJeton(), question_id: q.id, reponse_id: r.id });
      if (res.ok) ouvrirFil(q.id);
    });
    actions.appendChild(valider);
  }
  if (!r.a_moi && !r.equipe) actions.appendChild(boutonSignaler("reponse", r.id));
  bloc.appendChild(actions);
  return bloc;
}

function formulaireReponse(questionId) {
  const form = creer("div", "form-reponse");
  const label = creer("label", "champ", "Ta réponse");
  label.setAttribute("for", "texte-reponse");
  const texte = document.createElement("textarea");
  texte.id = "texte-reponse";
  texte.rows = 3;
  texte.maxLength = 600;
  texte.placeholder = "Ce qui a marché pour toi, concrètement";

  // l'interrupteur « J'ai vécu ça »
  const inter = creer("label", "interrupteur");
  const caseVecu = document.createElement("input");
  caseVecu.type = "checkbox";
  caseVecu.setAttribute("role", "switch");
  inter.appendChild(caseVecu);
  const piste = creer("span", "piste");
  piste.setAttribute("aria-hidden", "true");
  inter.appendChild(piste);
  inter.appendChild(creer("span", "", "J'ai vécu ça moi-même"));

  const info = creer("p", "info", "");
  info.setAttribute("aria-live", "polite");
  const envoi = bouton("btn mangue petit", "Répondre");
  envoi.addEventListener("click", async function () {
    const contenu = texte.value.trim();
    if (contenu.length < 5) {
      info.textContent = "Un peu court, développe un peu.";
      return;
    }
    envoi.disabled = true;
    info.textContent = "Vérification...";
    const res = await envoyer("/api/forum/poster", {
      jeton: monJeton(), sorte: "reponse", question_id: questionId, texte: contenu, vecu: caseVecu.checked
    });
    envoi.disabled = false;
    if (res.ok) {
      texte.value = "";
      caseVecu.checked = false;
      if (res.publie) {
        ouvrirFil(questionId);
        chargerFil();
      } else {
        info.textContent = "Reçu ! Un modo la relit, puis elle apparaît ici.";
      }
    } else {
      // le texte reste dans le champ : la personne peut le reformuler (comme les rappels de Twitter)
      info.textContent = res.erreur || "Ça n'a pas marché.";
    }
  });
  form.appendChild(label);
  form.appendChild(texte);
  form.appendChild(inter);
  form.appendChild(info);
  form.appendChild(envoi);
  return form;
}

// ---------- mes posts ----------

async function chargerMesPosts() {
  const fil = document.getElementById("fil");
  const res = await envoyer("/api/forum/mes-posts", { jeton: monJeton() });
  fil.innerHTML = "";
  if (!res.posts || res.posts.length === 0) {
    const vide = creer("div", "vide");
    vide.appendChild(creer("p", "", "Tu n'as encore rien posté."));
    const poser = bouton("btn mangue petit", "Poser une question");
    poser.addEventListener("click", ouvrirPoser);
    vide.appendChild(poser);
    fil.appendChild(vide);
    return;
  }
  fil.appendChild(creer("p", "petit-texte", "Visible seulement par toi, sur ce téléphone ou cet ordi."));
  for (let i = 0; i < res.posts.length; i++) {
    const p = res.posts[i];
    const carte = creer("article", "carte-q");
    const haut = creer("div", "haut-carte");
    haut.appendChild(creer("span", "etiquette etat-" + p.etat, NOMS_ETATS[p.etat] || p.etat));
    haut.appendChild(creer("span", "", p.sorte === "question" ? "Ta question" : "Ta réponse"));
    haut.appendChild(creer("span", "quand", quand(p.jour)));
    carte.appendChild(haut);
    carte.appendChild(creer("p", "texte-mien", p.texte));
    const bas = creer("div", "bas-carte");
    if (p.etat === "publiee") {
      let titre = "Voir la discussion";
      if (p.sorte === "question") titre = p.nb + " réponse" + (p.nb > 1 ? "s" : "");
      const voir = bouton("lien-fil", titre);
      voir.addEventListener("click", function () { ouvrirFil(p.question_id); });
      bas.appendChild(voir);
    }
    bas.appendChild(boutonEnDeuxTemps("lien-signaler", "Effacer", "Sûr ? Touche encore", async function () {
      const r = await envoyer("/api/forum/supprimer", { jeton: monJeton(), sorte: p.sorte, id: p.id });
      if (r.ok) carte.remove();
    }));
    carte.appendChild(bas);
    fil.appendChild(carte);
  }
}

// ---------- poser une question ----------

function ouvrirPoser() {
  document.getElementById("info-poser").textContent = "";
  document.getElementById("fenetre-poser").showModal();
  document.getElementById("texte-question").focus();
}

function themeChoisi() {
  const radios = document.querySelectorAll('input[name="theme"]');
  for (let i = 0; i < radios.length; i++) {
    if (radios[i].checked) return radios[i].value;
  }
  return "autre";
}

// Pendant qu'on écrit : on montre les questions qui ressemblent (comme sur Stack Overflow)
async function chercherSimilaires() {
  const texte = document.getElementById("texte-question").value.trim();
  const zone = document.getElementById("similaires");
  const liste = document.getElementById("liste-similaires");
  if (texte.length < 12) {
    zone.hidden = true;
    return;
  }
  const res = await envoyer("/api/forum/similaires", { texte: texte });
  liste.innerHTML = "";
  if (!res.similaires || res.similaires.length === 0) {
    zone.hidden = true;
    return;
  }
  for (let i = 0; i < res.similaires.length; i++) {
    const s = res.similaires[i];
    const b = bouton("similaire", s.texte);
    b.addEventListener("click", function () {
      document.getElementById("fenetre-poser").close();
      ouvrirFil(s.id);
    });
    liste.appendChild(b);
  }
  zone.hidden = false;
}

async function envoyerQuestion() {
  const info = document.getElementById("info-poser");
  const champ = document.getElementById("texte-question");
  const envoi = document.getElementById("envoyer-question");
  const texte = champ.value.trim();
  if (texte.length < 15) {
    info.textContent = "Un peu court : 15 caractères minimum.";
    return;
  }
  envoi.disabled = true;
  info.textContent = "Vérification...";
  const res = await envoyer("/api/forum/poster", { jeton: monJeton(), sorte: "question", categorie: themeChoisi(), texte: texte });
  envoi.disabled = false;
  if (res.ok) {
    champ.value = "";
    document.getElementById("compteur").textContent = "0 / 300";
    document.getElementById("similaires").hidden = true;
    info.textContent = "Reçu ! Un modo la relit. Tu la suis dans « Mes posts ».";
  } else {
    info.textContent = res.erreur || "Ça n'a pas marché.";
  }
}

// ---------- les boutons de la page ----------

function choisirDansGroupe(boutons, actif) {
  for (let i = 0; i < boutons.length; i++) {
    boutons[i].setAttribute("aria-pressed", boutons[i] === actif ? "true" : "false");
  }
}

const boutonsTri = document.querySelectorAll(".tri button");
for (let i = 0; i < boutonsTri.length; i++) {
  boutonsTri[i].addEventListener("click", function () {
    choisirDansGroupe(boutonsTri, boutonsTri[i]);
    tri = boutonsTri[i].dataset.tri;
    // dans « Mes posts », les thèmes et la recherche ne servent à rien
    document.getElementById("themes").hidden = tri === "mes";
    chargerFil();
  });
}

const boutonsTheme = document.querySelectorAll("#themes button");
for (let i = 0; i < boutonsTheme.length; i++) {
  boutonsTheme[i].addEventListener("click", function () {
    choisirDansGroupe(boutonsTheme, boutonsTheme[i]);
    categorie = boutonsTheme[i].dataset.categorie;
    chargerFil();
  });
}

document.getElementById("recherche").addEventListener("input", function () {
  clearTimeout(minuteurRecherche);
  minuteurRecherche = setTimeout(function () {
    recherche = document.getElementById("recherche").value.trim();
    if (tri === "mes") {
      tri = "recentes";
      choisirDansGroupe(boutonsTri, boutonsTri[0]);
      document.getElementById("themes").hidden = false;
    }
    chargerFil();
  }, 350);
});

document.getElementById("texte-question").addEventListener("input", function () {
  const n = document.getElementById("texte-question").value.length;
  document.getElementById("compteur").textContent = n + " / 300";
  clearTimeout(minuteurSimilaires);
  minuteurSimilaires = setTimeout(chercherSimilaires, 450);
});

document.getElementById("ouvrir-poser").addEventListener("click", ouvrirPoser);
document.getElementById("envoyer-question").addEventListener("click", envoyerQuestion);
document.getElementById("fermer-fil").addEventListener("click", function () {
  document.getElementById("fenetre-fil").close();
});

chargerFil();
