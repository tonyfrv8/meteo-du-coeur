// Page de Baro (l'IA) : la conversation reste dans la page (rien n'est gardé sur le serveur)
{
  const historique = [];
  const fil = document.getElementById("fil");
  const champ = document.getElementById("message");
  const info = document.getElementById("info-ia");
  let attente = null;
  // vrai pendant que Baro écrit : on attend sa réponse avant d'envoyer autre chose
  let enCours = false;
  // pour le rappel de pause : nombre de messages envoyés et heure du premier
  let nbMessages = 0;
  let debut = 0;
  const pause = document.getElementById("pause-ia");

  // après 15 messages ou 20 minutes, on propose une pause (une seule fois)
  function proposerPause() {
    if (!pause.hidden) return;
    const minutes = (Date.now() - debut) / 60000;
    if (nbMessages >= 15 || minutes >= 20) {
      // on le met dans la conversation, juste après la réponse de Baro, pour qu'on le voie
      fil.appendChild(pause);
      pause.hidden = false;
      pause.scrollIntoView({ block: "nearest" });
    }
  }

  function ajouter(role, texte) {
    const ligne = document.createElement("div");
    ligne.className = "ligne-msg " + (role === "user" ? "moi" : "ia");
    if (role !== "user") {
      ligne.innerHTML = emoji("soleil-visage", 34, "mini");
    }
    const p = document.createElement("p");
    p.className = "msg";
    p.textContent = texte;
    ligne.appendChild(p);
    fil.appendChild(ligne);
    ligne.scrollIntoView({ block: "nearest" });
    return ligne;
  }

  // le bloc d'aide (3114, 15, 112) : il s'affiche DANS la conversation, sous le message inquiétant,
  // et la page descend jusqu'à lui (avant, il était tout en haut, hors de l'écran)
  let blocAide = null;
  function montrerAide() {
    if (blocAide === null) {
      blocAide = document.createElement("div");
      blocAide.className = "aide-conversation";
      afficherAide(blocAide);
    }
    // s'il est déjà affiché plus haut, on le redescend sous le dernier message
    fil.appendChild(blocAide);
    blocAide.scrollIntoView({ block: "center" });
  }

  // vérification immédiate par le module C, sans attendre la réponse de Baro (qui prend quelques secondes)
  let aideMontreePourCeMessage = false;
  async function verifierTout(texte) {
    const r = await envoyer("/api/analyse", { texte: texte });
    if (r.danger === true) {
      aideMontreePourCeMessage = true;
      montrerAide();
      // le petit "..." de Baro reste en dessous du bloc
      if (attente && attente.parentNode === fil) fil.appendChild(attente);
    }
  }

  // la météo du jour, si la personne a rempli « Ma météo » aujourd'hui : Baro la reçoit pour mieux comprendre
  // (le serveur n'accepte que les zones et les météos connues)
  function meteoDuJour() {
    const journal = lire("mdc_journal", []);
    if (journal.length === 0) return null;
    const dernier = journal[journal.length - 1];
    if (!dernier || dernier.jour !== dateDuJour()) return null;
    return dernier.zones || null;
  }

  async function demander() {
    info.textContent = "";
    enCours = true;
    attente = ajouter("assistant", "...");
    attente.querySelector(".msg").classList.add("ecrit");
    const r = await envoyer("/api/ia", { messages: historique, meteo_jour: meteoDuJour() });
    attente.remove();
    enCours = false;
    // le petit message "Attends la réponse de Baro" n'a plus lieu d'être
    if (info.textContent.indexOf("Attends") === 0) info.textContent = "";
    // la modération de l'IA a vu un danger que le module C n'avait pas vu (phrase indirecte) :
    // on montre le bloc maintenant, sous la réponse de Baro (une seule fois par conversation)
    const dejaMontreAvant = blocAide !== null;
    if (r.danger && !aideMontreePourCeMessage && !dejaMontreAvant) {
      setTimeout(montrerAide, 0);
    }
    if (r.reponse) {
      // la signature prouve au serveur que c'est bien Baro qui a écrit ça
      historique.push({ role: "assistant", content: r.reponse, sig: r.sig });
      ajouter("assistant", r.reponse);
      // pas de petite fête quand quelqu'un ne va pas bien : on la garde juste en mémoire
      const premiere = premiereFois("ia");
      if (!r.danger && blocAide === null) montrerPremiere(premiere);
      proposerPause();
    } else {
      // le message n'a pas eu de réponse : on le retire pour que la conversation reste propre
      historique.pop();
      info.textContent = (r.erreur || "Pas de réponse.") + " Ton message n'est pas passé, renvoie-le.";
    }
  }

  const suggestions = document.getElementById("suggestions");

  document.getElementById("form-ia").addEventListener("submit", function (e) {
    e.preventDefault();
    const texte = champ.value.trim();
    if (texte === "") return;
    if (enCours) {
      info.textContent = "Attends la réponse de Baro, puis envoie la suite.";
      return;
    }
    suggestions.hidden = true;
    if (nbMessages === 0) debut = Date.now();
    nbMessages = nbMessages + 1;
    historique.push({ role: "user", content: texte });
    ajouter("user", texte);
    champ.value = "";
    champ.style.height = "";
    aideMontreePourCeMessage = false;
    verifierTout(texte);
    demander();
  });

  // les phrases pour démarrer : un clic et c'est envoyé
  suggestions.addEventListener("click", function (e) {
    const b = e.target.closest(".suggestion");
    if (!b) return;
    champ.value = b.textContent;
    document.getElementById("form-ia").requestSubmit();
  });

  // la zone de texte grandit quand on écrit beaucoup
  champ.addEventListener("input", function () {
    champ.style.height = "auto";
    champ.style.height = Math.min(champ.scrollHeight, 140) + "px";
  });

  // Entrée envoie, Maj + Entrée fait un retour à la ligne
  champ.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      document.getElementById("form-ia").requestSubmit();
    }
  });

  document.getElementById("bulletin").addEventListener("click", function () {
    if (enCours) return;
    if (historique.length === 0) {
      info.textContent = "Raconte-moi un peu ta journée d'abord, après je te fais ton bulletin.";
      return;
    }
    const demande = "Tu peux me faire mon bulletin météo ?";
    suggestions.hidden = true;
    historique.push({ role: "user", content: demande });
    ajouter("user", demande);
    demander();
  });
}
