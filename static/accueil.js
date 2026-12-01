// Page d'accueil : la carte du jour, ta semaine, le ciel en direct et le bouton Tout effacer
{
  const carte = document.querySelector(".apercu .ile");

  // ta vraie île du jour si tu l'as posée, sinon un exemple
  function afficherCarte() {
    const journal = lire("mdc_journal", []);
    const dernier = journal.length > 0 ? journal[journal.length - 1] : null;
    if (dernier && dernier.jour === dateDuJour() && dernier.zones) {
      colorierCarte(carte, dernier.zones, "toutes");
    } else {
      colorierCarte(carte, { famille: "soleil", etudes: "pluie", toi: "nuageux", potes: "soleil", amour: "orage" }, "toutes");
    }
  }

  // ta semaine : les 7 derniers jours, comme des prévisions météo
  function afficherSemaine() {
    const journal = lire("mdc_journal", []);
    const parJour = {};
    for (let i = 0; i < journal.length; i++) parJour[journal[i].jour] = journal[i].meteo;
    const semaine = document.getElementById("semaine");
    semaine.innerHTML = "";
    for (let k = 6; k >= 0; k--) {
      const d = new Date();
      d.setDate(d.getDate() - k);
      const cle = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const li = document.createElement("li");
      if (k === 0) li.className = "aujourdhui";
      // on vérifie la valeur avant de l'utiliser (le stockage du navigateur peut être modifié)
      const m = LISTE_METEOS.indexOf(parJour[cle]) >= 0 ? parJour[cle] : null;
      li.innerHTML = m ? emoji(m, 38) : '<span class="vide"></span>';
      const nom = document.createElement("span");
      nom.textContent = k === 0 ? "auj." : d.toLocaleDateString("fr-FR", { weekday: "short" });
      li.appendChild(nom);
      li.setAttribute("aria-label", nom.textContent + " : " + (m ? NOMS_METEO[m] : "rien"));
      semaine.appendChild(li);
    }
  }

  // le ciel du campus en direct
  async function afficherCiel() {
    let donnees;
    try {
      const r = await fetch("/api/ciel?jeton=" + encodeURIComponent(monJeton()));
      donnees = await r.json();
    } catch (e) {
      // serveur éteint : on n'affiche simplement pas le compteur
      return;
    }
    if (!donnees.comptes) return;
    let total = 0;
    const zone = document.getElementById("mini-comptes");
    zone.innerHTML = "";
    for (let i = 0; i < LISTE_METEOS.length; i++) {
      const m = LISTE_METEOS[i];
      total += donnees.comptes[m];
      const div = document.createElement("div");
      div.innerHTML = emoji(m, 34);
      div.appendChild(document.createTextNode(donnees.comptes[m]));
      // le nom de la météo, lu seulement par les lecteurs d'écran
      const nom = document.createElement("span");
      nom.className = "cache";
      nom.textContent = " " + NOMS_METEO[m];
      div.appendChild(nom);
      zone.appendChild(div);
    }
    document.getElementById("texte-vivant").textContent = total === 0
      ? "Personne n'a encore partagé sa météo aujourd'hui. Lance-toi."
      : (total > 1 ? total + " étudiants ont partagé leur météo aujourd'hui" : "1 étudiant a partagé sa météo aujourd'hui");
    document.getElementById("vivant").hidden = false;
  }

  // Tout effacer : il faut toucher deux fois, pour ne pas le faire par erreur
  const bouton = document.getElementById("tout-effacer");
  const info = document.getElementById("info-effacer");
  let confirmer = false;
  let minuteur = null;
  bouton.addEventListener("click", async function () {
    if (!confirmer) {
      confirmer = true;
      bouton.textContent = "Sûr ? Touche encore pour tout effacer";
      info.textContent = "Ton journal, tes premières fois, ta météo du jour, tes rayons et tes discussions.";
      // au bout de 6 secondes sans réponse, on annule
      minuteur = setTimeout(function () {
        confirmer = false;
        bouton.textContent = "Tout effacer";
        info.textContent = "";
      }, 6000);
      return;
    }
    clearTimeout(minuteur);
    confirmer = false;
    bouton.disabled = true;
    await toutEffacer();
    bouton.textContent = "Tout effacer";
    bouton.disabled = false;
    info.textContent = "C'est effacé, sur ton téléphone et chez nous.";
    changerCiel("");
    afficherCarte();
    afficherSemaine();
    afficherCiel();
  });

  afficherCarte();
  afficherSemaine();
  afficherCiel();
}
