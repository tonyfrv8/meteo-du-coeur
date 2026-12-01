// Page de modération : publier ou refuser les messages du forum
// Le mot de passe reste seulement en mémoire (il disparaît si on recharge la page)

let motDePasse = "";

function creerEl(balise, classe, texte) {
  const el = document.createElement(balise);
  if (classe) el.className = classe;
  if (texte) el.textContent = texte;
  return el;
}

async function chargerListe() {
  const zone = document.getElementById("a-verifier");
  const res = await envoyer("/api/modo/liste", { mot_de_passe: motDePasse });
  if (res.erreur) {
    document.getElementById("info-modo").textContent = res.erreur;
    document.getElementById("travail").hidden = true;
    document.getElementById("connexion").hidden = false;
    return false;
  }
  zone.innerHTML = "";
  if (res.elements.length === 0) {
    zone.appendChild(creerEl("p", "info", "Rien à vérifier. Tout est propre !"));
    return true;
  }
  for (let i = 0; i < res.elements.length; i++) {
    zone.appendChild(carteAVerifier(res.elements[i]));
  }
  return true;
}

function carteAVerifier(e) {
  const carte = creerEl("article", "verre fiche-question");
  let sorte = "Question";
  if (e.sorte === "reponse") sorte = "Réponse";
  let meta = sorte + " de " + e.pseudo + ", " + e.contexte;
  if (e.signalements > 0) meta += " (signalée " + e.signalements + " fois)";
  carte.appendChild(creerEl("p", "meta", meta));
  carte.appendChild(creerEl("p", "texte-q", e.texte));
  const actions = creerEl("div", "actions");
  const publier = creerEl("button", "btn mangue petit", "Publier");
  const refuser = creerEl("button", "btn danger petit", "Refuser");
  publier.type = "button";
  refuser.type = "button";
  publier.addEventListener("click", function () { decider(e, "publier", carte); });
  refuser.addEventListener("click", function () { decider(e, "refuser", carte); });
  actions.appendChild(publier);
  actions.appendChild(refuser);
  carte.appendChild(actions);
  return carte;
}

async function decider(e, action, carte) {
  const res = await envoyer("/api/modo/decider", { mot_de_passe: motDePasse, sorte: e.sorte, id: e.id, action: action });
  if (res.ok) {
    carte.remove();
  } else {
    carte.appendChild(creerEl("p", "info", res.erreur || "Ça n'a pas marché."));
  }
}

const boutonEntrer = document.getElementById("entrer");
if (boutonEntrer) {
  boutonEntrer.addEventListener("click", async function () {
    motDePasse = document.getElementById("mot").value;
    document.getElementById("mot").value = "";
    const ok = await chargerListe();
    if (ok) {
      document.getElementById("info-modo").textContent = "";
      document.getElementById("connexion").hidden = true;
      document.getElementById("travail").hidden = false;
    }
  });
  document.getElementById("actualiser").addEventListener("click", chargerListe);
}
