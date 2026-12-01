// Page QR code pour l'oral : le public scanne et pose sa météo
{
  // le QR code pointe vers la page Ma météo de ce site, quelle que soit son adresse
  const adresse = window.location.origin + "/ma-meteo";
  const qr = qrcode(0, "M");
  qr.addData(adresse);
  qr.make();
  document.getElementById("qr").innerHTML = qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
  document.getElementById("adresse").textContent = adresse;
  const local = window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost";
  document.getElementById("avertissement").hidden = !local;

  // le compteur se met à jour toutes les 5 secondes pendant l'oral
  async function compter() {
    try {
      const r = await fetch("/api/ciel?jeton=" + encodeURIComponent(monJeton()));
      const d = await r.json();
      let total = 0;
      for (const m in d.comptes) total += d.comptes[m];
      document.getElementById("compteur").textContent = total;
      document.getElementById("compteur-texte").textContent =
        total > 1 ? "météos partagées aujourd'hui" : "météo partagée aujourd'hui";
    } catch (e) {
      // serveur éteint : on garde le dernier chiffre
    }
  }
  compter();
  setInterval(compter, 5000);
}
