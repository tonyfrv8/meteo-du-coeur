# Petit outil de modération pour l'équipe
#   python moderation.py              : voir les rayons et messages signalés, et les personnes suspendues
#   python moderation.py lever JETON  : lever la suspension d'une personne

import os
import sqlite3
import sys

# la base est à côté de ce fichier, même si on lance le script depuis un autre dossier
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "meteo.db")
if not os.path.exists(BASE):
    print("Pas encore de base meteo.db : lance d'abord le site (python app.py).")
    sys.exit()
con = sqlite3.connect(BASE)

if len(sys.argv) == 3 and sys.argv[1] == "lever":
    con.execute("DELETE FROM suspendus WHERE jeton = ?", (sys.argv[2],))
    con.commit()
    print("Suspension levée.")
else:
    print("Rayons signalés :")
    for ligne in con.execute("SELECT id, jour, de_jeton, texte FROM rayons WHERE signale = 1"):
        print(" ", ligne[0], ligne[1], ligne[2][:8] + "...", ":", ligne[3])
    print("Messages signalés dans les discussions :")
    for ligne in con.execute("SELECT id, jour, de_jeton, texte FROM messages WHERE signale = 1"):
        print(" ", ligne[0], ligne[1], ligne[2][:8] + "...", ":", ligne[3])
    print("Personnes suspendues :")
    for ligne in con.execute("SELECT jeton, jour FROM suspendus"):
        print(" ", ligne[0], "depuis le", ligne[1])

con.close()
