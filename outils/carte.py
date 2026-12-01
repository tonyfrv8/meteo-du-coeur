# Génère templates/carte_ile.html : la vraie carte de La Réunion (communes)
import json, math

ZONES = {
    "famille": ["Saint-Denis", "Sainte-Marie", "Sainte-Suzanne"],
    "etudes": ["Saint-André", "Bras-Panon", "Saint-Benoît", "Sainte-Rose"],
    "toi": ["Salazie", "Cilaos", "Plaine-des-Palmistes"],
    "amour": ["Saint-Pierre", "Tampon", "Saint-Joseph", "Saint-Philippe", "Petite-Île",
              "Saint-Louis", "Entre-Deux", "Avirons", "Étang-Salé"],
    "potes": ["Port", "Possession", "Saint-Paul", "Trois-Bassins", "Saint-Leu"],
}
zone_de = {}
for z, noms in ZONES.items():
    for n in noms:
        zone_de[n] = z

d = json.load(open("communes-974-la-reunion.geojson"))
lon0, lat0 = 55.20, -20.86
k = 1000
cosl = math.cos(math.radians(21.1))

def proj(lon, lat):
    return ((lon - lon0) * cosl * k, (lat0 - lat) * k)

def dp(pts, tol):
    if len(pts) < 3:
        return pts
    if pts[0] == pts[-1]:
        # anneau fermé : on coupe au point le plus loin du départ
        loin = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]))
        return dp(pts[:loin + 1], tol)[:-1] + dp(pts[loin:], tol)
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dx, dy = x2 - x1, y2 - y1
    L = math.hypot(dx, dy) or 1e-9
    imax, dmax = 0, 0
    for i in range(1, len(pts) - 1):
        x, y = pts[i]
        dist = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / L
        if dist > dmax:
            imax, dmax = i, dist
    if dmax > tol:
        return dp(pts[:imax + 1], tol)[:-1] + dp(pts[imax:], tol)
    return [pts[0], pts[-1]]

anneaux = []
for f in d["features"]:
    g = f["geometry"]
    polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    for poly in polys:
        for ring in poly:
            pts = [proj(lo, la) for lo, la in ring]
            anneaux.append(pts)
xs = [p[0] for r in anneaux for p in r]
ys = [p[1] for r in anneaux for p in r]
minx, maxx, miny, maxy = min(xs), max(xs), min(ys), max(ys)
W, H, M = 600, 500, 30
s = min((W - 2 * M) / (maxx - minx), (H - 2 * M) / (maxy - miny))
ox = (W - (maxx - minx) * s) / 2
oy = (H - (maxy - miny) * s) / 2

def ecran(p):
    return ((p[0] - minx) * s + ox, (p[1] - miny) * s + oy)

sorties = []
centres = {}
for f in d["features"]:
    nom = f["properties"]["nom"]
    z = zone_de[nom]
    g = f["geometry"]
    polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    chemin = ""
    for poly in polys:
        for ring in poly:
            pts = [ecran(proj(lo, la)) for lo, la in ring]
            pts = dp(pts, 0.7)
            if len(pts) < 4:
                continue
            chemin += "M" + " L".join("%.1f %.1f" % p for p in pts) + "Z"
            for p in pts:
                centres.setdefault(z, []).append(p)
    sorties.append('<path class="zone" data-zone="%s" d="%s"><title>%s</title></path>' % (z, chemin, nom))

print("viewBox", W, H, "chemins", len(sorties), "taille", sum(len(x) for x in sorties))
for z, pts in centres.items():
    print(z, round(sum(p[0] for p in pts) / len(pts)), round(sum(p[1] for p in pts) / len(pts)))
open("chemins.txt", "w").write("\n".join(sorties))
for nom, lo, la in [("neiges", 55.4783, -21.0989), ("fournaise", 55.7089, -21.2444)]:
    print(nom, [round(v) for v in ecran(proj(lo, la))])
