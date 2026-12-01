// Page Discussion : deux étudiants qui se sont dit oui, sans se connaître
{
  const id = Number(new URLSearchParams(window.location.search).get("id"));
  const fil = document.getElementById("fil");
  const champ = document.getElementById("message");
  const info = document.getElementById("info-msg");
  const etat = document.getElementById("etat");
  let dejaAffiches = -1;
  let fermee = false;
  let jaiSignale = false;
  let envoiEnCours = false;

  // les conseils quand les deux ont dit oui pour devenir amis
  function afficherAmis() {
    if (etat.querySelector(".conseils-amis")) return;
    etat.innerHTML = "";
    // ouvert la première fois, puis replié pour laisser la place aux messages
    const vu = lire("mdc_amis_vu_" + id, false);
    const bloc = document.createElement("details");
    bloc.className = "bulletin vert conseils-amis";
    if (!vu) bloc.open = true;
    ecrire("mdc_amis_vu_" + id, true);
    bloc.innerHTML = "<summary>" + emoji("amis", 48) + "<b>Vous êtes d'accord tous les deux ! Nos conseils pour vous voir</b></summary>" +
      "<div><p>Pour votre première rencontre :</p><ul class=\"conseils\">" +
      "<li>Voyez-vous dans un endroit public et fréquenté du campus, en journée, la BU par exemple.</li>" +
      "<li>Dis à quelqu'un de confiance où tu vas et avec qui.</li>" +
      "<li>Viens par tes propres moyens, avec ton téléphone chargé.</li>" +
      "<li>Tu peux partir quand tu veux, et bloquer la discussion à tout moment.</li></ul>" +
      "<p>Organisez-vous ici. Les numéros restent cachés : vous les échangerez en vrai, si vous le voulez.</p></div>";
    etat.appendChild(bloc);
  }

  function afficherFermee() {
    fermee = true;
    etat.innerHTML = "";
    const p = document.createElement("p");
    p.className = "info";
    p.textContent = "Cette discussion est fermée. Personne ne peut plus y écrire.";
    etat.appendChild(p);
    document.getElementById("form-msg").hidden = true;
    document.getElementById("bouton-amis").hidden = true;
    document.getElementById("bloquer").hidden = true;
  }

  function ajouter(m) {
    const ligne = document.createElement("div");
    ligne.className = "ligne-msg " + (m.moi ? "moi" : "ia");
    const bulle = document.createElement("p");
    bulle.className = "msg";
    bulle.textContent = m.texte;
    const heure = document.createElement("small");
    heure.className = "heure";
    heure.textContent = m.heure;
    bulle.appendChild(heure);
    ligne.appendChild(bulle);
    // on peut signaler un message de l'autre, même si la discussion est déjà fermée
    // (une seule fois par discussion)
    if (!m.moi && !jaiSignale) {
      const s = document.createElement("button");
      s.type = "button";
      s.className = "lien-signaler";
      s.textContent = "Signaler";
      // il faut toucher deux fois, pour ne pas signaler par erreur
      s.addEventListener("click", async function () {
        if (!s.dataset.confirmer) {
          s.dataset.confirmer = "1";
          s.textContent = "Sûr ? Touche encore pour signaler";
          setTimeout(function () {
            delete s.dataset.confirmer;
            s.textContent = "Signaler";
          }, 6000);
          return;
        }
        const r = await envoyer("/api/signaler-message", { jeton: monJeton(), message_id: m.id });
        info.textContent = r.ok ? "C'est signalé. Le message est retiré, et l'équipe va le regarder."
                                : (r.erreur || "Signalement impossible.");
        dejaAffiches = -1;
        charger();
      });
      ligne.appendChild(s);
    }
    fil.appendChild(ligne);
  }

  async function charger() {
    let d;
    try {
      const r = await fetch("/api/discussion?jeton=" + encodeURIComponent(monJeton()) + "&id=" + id);
      d = await r.json();
    } catch (e) {
      info.textContent = "Le serveur ne répond pas. Il est peut-être éteint.";
      return;
    }
    if (d.erreur) {
      // discussion introuvable : on arrête de demander les nouveaux messages
      fermee = true;
      etat.innerHTML = "";
      const p = document.createElement("p");
      p.className = "info";
      p.textContent = d.erreur;
      etat.appendChild(p);
      document.getElementById("form-msg").hidden = true;
      document.getElementById("bouton-amis").hidden = true;
      document.getElementById("bloquer").hidden = true;
      return;
    }
    jaiSignale = d.j_ai_signale === true;
    if (d.ferme) {
      afficherFermee();
    } else if (d.amis) {
      afficherAmis();
      document.getElementById("bouton-amis").hidden = true;
    } else if (d.amis_moi) {
      const b = document.getElementById("bouton-amis");
      b.disabled = true;
      b.querySelector("span").textContent = "Tu as dit oui";
    }
    // on redessine seulement s'il y a du nouveau
    if (d.messages.length !== dejaAffiches || d.ferme) {
      fil.innerHTML = "";
      if (d.messages.length === 0 && !d.ferme) {
        const p = document.createElement("p");
        p.className = "info";
        p.textContent = "Pas encore de message. Lance-toi, un simple « Salut, merci pour le rayon » suffit.";
        fil.appendChild(p);
      }
      for (let i = 0; i < d.messages.length; i++) ajouter(d.messages[i]);
      dejaAffiches = d.messages.length;
      if (d.messages.length > 0) fil.lastChild.scrollIntoView({ block: "nearest" });
    }
  }

  document.getElementById("form-msg").addEventListener("submit", async function (e) {
    e.preventDefault();
    const texte = champ.value.trim();
    // pas de double envoi si on appuie deux fois sur Entrée
    if (texte === "" || envoiEnCours) return;
    info.textContent = "";
    envoiEnCours = true;
    const r = await envoyer("/api/message", { jeton: monJeton(), discussion_id: id, texte: texte });
    envoiEnCours = false;
    if (r.ok) {
      champ.value = "";
      champ.style.height = "";
      charger();
    } else {
      info.textContent = r.erreur || "Envoi impossible.";
      if (r.aide) afficherAide(document.getElementById("aide-disc"));
    }
  });

  // Entrée envoie, Maj + Entrée fait un retour à la ligne
  champ.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      document.getElementById("form-msg").requestSubmit();
    }
  });
  champ.addEventListener("input", function () {
    champ.style.height = "auto";
    champ.style.height = Math.min(champ.scrollHeight, 140) + "px";
  });

  // bloquer : il faut cliquer deux fois, pour ne pas le faire par erreur
  const bloquer = document.getElementById("bloquer");
  let confirmer = false;
  bloquer.addEventListener("click", async function () {
    if (!confirmer) {
      confirmer = true;
      bloquer.textContent = "Sûr ? Touche encore pour bloquer";
      // au bout de 6 secondes sans réponse, on annule
      setTimeout(function () {
        confirmer = false;
        bloquer.textContent = "Bloquer et fermer la discussion";
      }, 6000);
      return;
    }
    await envoyer("/api/bloquer", { jeton: monJeton(), discussion_id: id });
    charger();
  });

  // "Devenir amis ?"
  const fenetre = document.getElementById("fenetre-amis");
  document.getElementById("bouton-amis").addEventListener("click", function () {
    document.getElementById("info-amis").textContent = "";
    fenetre.showModal();
  });
  document.getElementById("dire-oui").addEventListener("click", async function () {
    const majeur = document.getElementById("majeur").checked;
    if (!majeur) {
      document.getElementById("info-amis").textContent = "Se voir, c'est réservé aux 18 ans et plus.";
      return;
    }
    const r = await envoyer("/api/amis", { jeton: monJeton(), discussion_id: id, majeur: true });
    if (r.erreur) {
      document.getElementById("info-amis").textContent = r.erreur;
      return;
    }
    fenetre.close();
    charger();
  });

  if (!id) {
    // pas de numéro de discussion dans l'adresse : rien à afficher
    const p = document.createElement("p");
    p.className = "info";
    p.textContent = "Cette discussion n'existe pas. Retourne au ciel pour retrouver tes discussions.";
    etat.appendChild(p);
    document.getElementById("form-msg").hidden = true;
    document.getElementById("bouton-amis").hidden = true;
    document.getElementById("bloquer").hidden = true;
  } else {
    charger();
    // on regarde s'il y a de nouveaux messages toutes les 4 secondes
    setInterval(function () {
      if (!fermee && !document.hidden) charger();
    }, 4000);
  }
}
