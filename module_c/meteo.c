/*
 * Module C de Météo du cœur
 *
 * Le programme lit un texte sur l'entrée standard et affiche 5 lignes :
 *   METEO=soleil / nuageux / pluie / orage   (la météo du texte)
 *   SCORE=...                                (la somme des poids des mots)
 *   DANGER=0 ou 1                            (une phrase à risque a été trouvée)
 *   INSULTE=0 ou 1                           (un mot blessant a été trouvé)
 *   TEXTE=...                                (le texte avec numéros, mails et @ masqués)
 *
 * Structures de données utilisées :
 *   - une table de hachage (tableau de listes chaînées) pour le lexique
 *   - un tableau de chaînes pour les phrases à risque
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define TAILLE_TABLE 101
/* 8192 octets : un message de 1500 caractères avec des accents ou des emojis tient entier */
#define MAX_TEXTE 8192
#define MAX_MOT 40

#define EMOTION 0
#define INSULTE 1

/* Un mot du lexique : une case d'une liste chaînée */
typedef struct Mot {
    char mot[MAX_MOT];
    int poids;
    int type;
    struct Mot *suivant;
} Mot;

/* Une entrée du lexique écrit à la main */
typedef struct {
    const char *mot;
    int poids;
} Entree;

Mot *table[TAILLE_TABLE];

/* Lexique des émotions : poids positif = soleil, négatif = pluie */
Entree lexique[] = {
    {"content", 2}, {"contente", 2}, {"heureux", 3}, {"heureuse", 3},
    {"bien", 1}, {"super", 2}, {"genial", 2}, {"génial", 2},
    {"calme", 1}, {"fier", 2}, {"fiere", 2}, {"fière", 2},
    {"motive", 2}, {"motivé", 2}, {"motivée", 2}, {"cool", 1},
    {"tranquille", 1}, {"soulagé", 2}, {"soulagée", 2}, {"kiffe", 2},
    {"rire", 2}, {"aime", 1}, {"confiance", 1}, {"apaisé", 2}, {"apaisée", 2},
    {"triste", -2}, {"fatigué", -1}, {"fatiguée", -1}, {"fatigue", -1},
    {"stress", -2}, {"stressé", -2}, {"stressée", -2}, {"angoisse", -3},
    {"angoissé", -3}, {"angoissée", -3}, {"peur", -2}, {"seul", -2},
    {"seule", -2}, {"pleure", -3}, {"pleurer", -3}, {"nul", -1},
    {"nulle", -1}, {"énervé", -2}, {"énervée", -2}, {"colère", -2},
    {"marre", -2}, {"mal", -1}, {"déprimé", -3}, {"déprimée", -3},
    {"vide", -2}, {"épuisé", -2}, {"épuisée", -2}, {"perdu", -1},
    {"perdue", -1}, {"inutile", -2}, {"honte", -2}, {"galère", -1},
    {NULL, 0}
};

/* Mots blessants : le message est refusé (liste de départ, à compléter) */
const char *insultes[] = {
    "connard", "connasse", "salope", "pute", "enculé", "fdp",
    "ntm", "batard", "bâtard", "abruti", "débile", "crétin",
    "idiot", "idiote", "boloss", "enfoiré", "enfoirée", "salaud",
    "nique", "niquer", "tg", "couillon", "kouyon",
    /* les insultes racistes, homophobes ou validistes */
    "pd", "tapette", "gouine", "négro", "bougnoule", "youpin",
    "mongol", "attardé", "attardée",
    NULL
};

/* Phrases à risque : on cherche si elles sont dans le texte */
/* Le texte est d'abord mis en minuscules (accents compris), puis on cherche chaque phrase.
   "suicid" trouve suicide, suicider, suicidaire. Les versions sans accent sont là
   parce qu'on écrit souvent vite sur téléphone. */
const char *phrases_danger[] = {
    "envie de mourir", "suicid", "me tuer", "en finir",
    "plus envie de vivre", "pas envie de vivre", "veux plus vivre", "plus la force de vivre",
    "me faire du mal", "mettre fin à mes jours", "mettre fin a mes jours",
    "mettre fin à ma vie", "mettre fin a ma vie",
    "disparaître pour toujours", "disparaitre pour toujours",
    "envie de disparaître", "envie de disparaitre",
    "personne ne me regretterait", "je veux mourir", "voudrais mourir", "aimerais mourir",
    "me pendre", "me foutre en l'air", "me scarifier", "me mutiler", "automutil",
    NULL
};

/* Fonction de hachage : chaque caractère compte */
int hachage(const char *mot) {
    unsigned int h = 0;
    int i;
    for (i = 0; mot[i] != '\0'; i++) {
        h = h * 31 + (unsigned char)mot[i];
    }
    return h % TAILLE_TABLE;
}

/* Ajoute un mot au début de la liste de sa case */
void ajouter(const char *mot, int poids, int type) {
    int h = hachage(mot);
    Mot *nouveau = malloc(sizeof(Mot));
    if (nouveau == NULL) {
        return;
    }
    strncpy(nouveau->mot, mot, MAX_MOT - 1);
    nouveau->mot[MAX_MOT - 1] = '\0';
    nouveau->poids = poids;
    nouveau->type = type;
    nouveau->suivant = table[h];
    table[h] = nouveau;
}

/* Cherche un mot, renvoie NULL s'il n'y est pas */
Mot *chercher(const char *mot) {
    Mot *m = table[hachage(mot)];
    while (m != NULL) {
        if (strcmp(m->mot, mot) == 0) {
            return m;
        }
        m = m->suivant;
    }
    return NULL;
}

void remplir_table(void) {
    int i;
    for (i = 0; i < TAILLE_TABLE; i++) {
        table[i] = NULL;
    }
    for (i = 0; lexique[i].mot != NULL; i++) {
        ajouter(lexique[i].mot, lexique[i].poids, EMOTION);
    }
    for (i = 0; insultes[i] != NULL; i++) {
        ajouter(insultes[i], 0, INSULTE);
    }
}

void liberer_table(void) {
    int i;
    for (i = 0; i < TAILLE_TABLE; i++) {
        Mot *m = table[i];
        while (m != NULL) {
            Mot *suivant = m->suivant;
            free(m);
            m = suivant;
        }
    }
}

/* Une lettre : lettre ASCII ou octet d'un caractère accentué (UTF-8) */
int est_lettre(unsigned char c) {
    return isalpha(c) || c >= 128;
}

/* Vrai si le mot d'avant inverse le sens : "pas content" */
int est_negation(const char *mot) {
    return strcmp(mot, "pas") == 0 || strcmp(mot, "plus") == 0
        || strcmp(mot, "jamais") == 0;
}

/* Copie "[masqué]" dans dst s'il reste de la place (taille = taille de dst) */
int ecrire_masque(char *dst, int j, int taille) {
    int lg = strlen("[masqué]");
    if (j + lg < taille - 1) {
        strcpy(dst + j, "[masqué]");
        j += lg;
    }
    return j;
}

/* Masque les suites d'au moins 6 chiffres (numéros de téléphone, etc.)
   taille = taille du tableau dst, pour ne jamais déborder */
void masquer_numeros(const char *src, char *dst, int taille) {
    int i = 0, j = 0;
    while (src[i] != '\0' && j < taille - 1) {
        if (isdigit((unsigned char)src[i])) {
            int k = i, chiffres = 0;
            while (src[k] != '\0' && (isdigit((unsigned char)src[k])
                   || src[k] == ' ' || src[k] == '.' || src[k] == '-')) {
                if (isdigit((unsigned char)src[k])) {
                    chiffres++;
                }
                k++;
            }
            if (chiffres >= 6) {
                j = ecrire_masque(dst, j, taille);
                if (src[k - 1] == ' ' && j < taille - 1) {
                    dst[j++] = ' ';
                }
            } else {
                while (i < k && j < taille - 1) {
                    dst[j++] = src[i++];
                }
            }
            i = k;
        } else {
            dst[j++] = src[i++];
        }
    }
    dst[j] = '\0';
}

/* Vrai si le mot (de debut à fin) commence par http ou www. : c'est un lien */
int est_lien(const char *src, int debut, int fin) {
    if (fin - debut >= 4 && strncmp(src + debut, "http", 4) == 0) {
        return 1;
    }
    if (fin - debut >= 4 && strncmp(src + debut, "www.", 4) == 0) {
        return 1;
    }
    return 0;
}

/* Masque les mots qui contiennent un @ (mails, pseudos de réseaux) et les liens */
void masquer_arobases(const char *src, char *dst, int taille) {
    int i = 0, j = 0;
    while (src[i] != '\0' && j < taille - 1) {
        if (src[i] == ' ') {
            dst[j++] = src[i++];
        } else {
            int debut = i, a_arobase = 0;
            while (src[i] != '\0' && src[i] != ' ') {
                if (src[i] == '@') {
                    a_arobase = 1;
                }
                i++;
            }
            if (est_lien(src, debut, i)) {
                a_arobase = 1;
            }
            if (a_arobase) {
                j = ecrire_masque(dst, j, taille);
            } else {
                int k;
                for (k = debut; k < i && j < taille - 1; k++) {
                    dst[j++] = src[k];
                }
            }
        }
    }
    dst[j] = '\0';
}

int main(void) {
    char texte[MAX_TEXTE];
    char minuscule[MAX_TEXTE];
    char etape[MAX_TEXTE * 2];
    char masque[MAX_TEXTE * 2];
    char mot[MAX_MOT];
    char precedent[MAX_MOT] = "";
    int n, i, lg = 0;
    int score = 0, insulte = 0, danger = 0;
    const char *meteo;

    n = fread(texte, 1, MAX_TEXTE - 1, stdin);
    texte[n] = '\0';

    /* les retours à la ligne deviennent des espaces */
    for (i = 0; i < n; i++) {
        if (texte[i] == '\n' || texte[i] == '\r' || texte[i] == '\t') {
            texte[i] = ' ';
        }
        minuscule[i] = tolower((unsigned char)texte[i]);
    }
    minuscule[n] = '\0';
    /* les majuscules accentuées en UTF-8 : É s'écrit C3 89 et é s'écrit C3 A9.
       Pour les lettres de À à Þ, la minuscule est 0x20 plus loin (sauf le signe ×, C3 97) */
    for (i = 0; i + 1 < n; i++) {
        unsigned char c1 = minuscule[i];
        unsigned char c2 = minuscule[i + 1];
        if (c1 == 0xC3 && c2 >= 0x80 && c2 <= 0x9E && c2 != 0x97) {
            minuscule[i + 1] = (char)(c2 + 0x20);
        }
    }

    remplir_table();

    /* on découpe en mots et on cherche chaque mot dans la table */
    for (i = 0; i <= n; i++) {
        unsigned char c = minuscule[i];
        if (c != '\0' && est_lettre(c)) {
            if (lg < MAX_MOT - 1) {
                mot[lg++] = c;
            }
        } else if (lg > 0) {
            Mot *trouve;
            mot[lg] = '\0';
            trouve = chercher(mot);
            if (trouve != NULL) {
                if (trouve->type == INSULTE) {
                    insulte = 1;
                } else {
                    int poids = trouve->poids;
                    if (est_negation(precedent)) {
                        poids = -poids;
                    }
                    score += poids;
                }
            }
            strcpy(precedent, mot);
            lg = 0;
        }
    }

    /* on cherche les phrases à risque */
    for (i = 0; phrases_danger[i] != NULL; i++) {
        if (strstr(minuscule, phrases_danger[i]) != NULL) {
            danger = 1;
        }
    }

    /* on transforme le score en météo */
    if (danger) {
        meteo = "orage";
    } else if (score >= 2) {
        meteo = "soleil";
    } else if (score >= 0) {
        meteo = "nuageux";
    } else if (score >= -5) {
        meteo = "pluie";
    } else {
        meteo = "orage";
    }

    masquer_numeros(texte, etape, MAX_TEXTE * 2);
    masquer_arobases(etape, masque, MAX_TEXTE * 2);

    printf("METEO=%s\n", meteo);
    printf("SCORE=%d\n", score);
    printf("DANGER=%d\n", danger);
    printf("INSULTE=%d\n", insulte);
    printf("TEXTE=%s\n", masque);

    liberer_table();
    return 0;
}
