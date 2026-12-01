#!/bin/sh
# Petits tests du module C : on affiche la sortie pour chaque phrase

for phrase in \
  "Aujourd'hui je suis content, super journée" \
  "Je suis pas content du tout" \
  "Je suis triste et fatigué, j'en ai marre" \
  "J'ai envie de mourir" \
  "Appelle moi au 06 92 12 34 56 ou sur insta @tony974" \
  "t'es qu'un connard" \
  "Mon partiel est le 12/12/2026 à 8h"
do
  echo "--- $phrase"
  printf "%s" "$phrase" | ./meteo
done
