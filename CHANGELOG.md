# Journal des versions — IMPRO LAB

Les changements antérieurs sont décrits dans `DECISIONS.md` (D1 à D47) et `PROGRESS.md`.

## 2026-12-11 — Identité « carnet de coach » (D62)
### Modifié
- Fond papier uni en clair comme en sombre, bordeaux comme seule couleur d'accent, plus de filets arc-en-ciel ni de dégradés, titres en serif.
- Emojis retirés des textes et des boutons ; la barre du bas et le menu « Plus » gardent leurs icônes, les symboles utiles (★, ✓, ✕, chrono, 👍 / 👎) restent.

## 2026-12-11 — « À relire » et passage d'un appareil à l'autre (D61)
### Ajouté
- Écran « À relire » (menu « Plus ») : les 22 points rédigés ou rangés par l'assistant et pas encore validés, avec « OK » ou « À corriger » et un champ de correction, un filtre, et « Envoyer mes retours ». Rien n'est modifié dans les données.
- Sauvegarde : repli « 📲 Passer sur un autre appareil » avec « Envoyer ma sauvegarde ».
### Modifié
- Restaurer une sauvegarde montre d'abord ce que contient le fichier à côté de ce qu'il y a sur l'appareil, avec une alerte si l'appareil en a plus. Rien n'est remplacé avant « Remplacer par cette sauvegarde ».

## 2026-12-11 — Revue : navigation, Préparer, Régie (D60)
### Modifié
- Barre du bas : Accueil · Préparer · Bibliothèque · Régie · Plus. « Exercice aléatoire » passe dans « Plus ». Sur petit écran, l'onglet affiche « Biblio » ou se coupe en « Biblio-thèque » plutôt que de déborder.
- Bibliothèque : bouton « 🎲 Au hasard » en tête (ouvre l'Exercice aléatoire avec un tirage).
- Loupe : posée dans l'en-tête, elle défile avec lui et ne recouvre plus le texte.
- Préparer : l'avertissement et l'introduction sont dans « À adapter à ton groupe · comment ça marche ». Groupe, durée et « Générer » visibles sans défiler sur iPhone SE. Fil rouge et réglages fins (installation et clôture comprises) sous « Générer », dans le repli « Groupe et durée ». Avec une séance prête, le repli devient « Préparer une autre séance » et se referme : la séance est en haut.
- Régie : « ↺ Reset » devient « ↺ Zéro ». Au lancement du chrono, tous les volets se replient sauf « Exercice en cours ». La note rapide est dans un repli ; 👍 / 👎 restent visibles.

## 2026-12-10 — Séance du 09/12 avec Tim (D58)
### Ajouté
- Fiche 3-23 « Les positions sur scène » (Corps, ★★), avec la variante « Une position à justifier » et un schéma : scène en six cases, orientations N S E O, étages de 1 à −3.
- Fiche 3-24 « Le lieu à deviner » (Écoute, secondaire Corps).

## 2026-12-07 — Entraînement solo (D57, fusionné dans `main` le 11/12)
### Ajouté
- Écran « 🎯 Entraînement solo », ouvert depuis le menu « Plus » : deux roulettes tirent un verbe d’action et un nom commun (« Cacher + une baguette »), en grand.
- Case « Ajouter un verbe d’émotion » (décochée par défaut) : seconde ligne sous le verbe.
- Cases des catégories de noms : aliments, lieux, animaux, objets (toutes cochées par défaut).
- Gros bouton « 🎲 Tirer » ; un petit bouton par roulette pour ne relancer qu’elle. Jamais deux fois de suite le même mot.
- Listes de mots dans `solo-mots.json` (brouillon à valider par Alexis), séparées de `library.json`.
- Effet roulette au tirage : les mots défilent puis s’arrêtent, le verbe d’abord, le nom ensuite (1,5 s au plus ; aucun effet si l’iPhone demande moins de mouvements).
- Roulette « Enjeu » facultative (interne ou externe), listes à valider dans `solo-mots.json` (D57-c).
- Principe « L’enjeu interne et l’enjeu externe » (niveau Pro, à relire) dans Principes et dans la recherche (D57-c).

## 2026-12-06 — Séance plus (branche `claude/gallant-allen-dprhgv` du 24/11, fusionnée dans `main`, D56)
### Ajouté
- « ＋ Ajouter à la séance » sur les fiches de la Bibliothèque et « ＋ Séance » dans la loupe.
- Recherche et filtre par objectif dans « Ajouter un exercice à la main » ; durée proposée d’après la fiche.
- « 🖨 Fiche coach (PDF) » : jeux, consignes, conseils pour coacher et conseils du groupe.
### Adapté
- Les ajouts se placent avant la Clôture ; la fiche coach compte les exercices sans la clôture et signale l’exercice « à sauter si retard ».

## 2026-11-27 — Plans dans la durée réelle (branche `plans-duree-corrections`, fusionnée dans `main` le 6 décembre 2026, D55)
### Ajouté
- Installation et rangement (5 min) et clôture (3 min), réglables, déduits de la durée choisie.
- Carte « Clôture » toujours en dernier, jamais raccourcie ni supprimée par le générateur.
- Badge « ⏭ À sauter si retard » sur un exercice, déplaçable d’un toucher, imprimé.
- Horaires de chaque carte et alerte « Plan intenable » si le total dépasse la durée.
- Bouton « 🖨 Imprimer le plan ».
- Journal : l’exercice « à sauter » non lancé en Régie arrive en « pas joué ».
### Corrigé
- Déroulé de la séance réécrit d’après les cartes réelles, dans leur ordre, avec leur catégorie ; étiquette des cartes avec la catégorie du jeu.
- Jeux récents sans doublon.
- Titres de la bibliothèque comparés sans espaces finaux (`library.json` inchangé).

## 2026-11-27 — Journal des séances (branche `journal-seances`, fusionnée dans `main` le 6 décembre 2026 avec la précédente, D55)
### Ajouté
- Bouton « 🏁 Clore la séance » sur la séance préparée.
- Écran de clôture : date (aujourd’hui par défaut), groupe et présents à cocher (ou prénoms en saisie libre), exercices joués ou non avec commentaire court, exercices joués hors plan (bibliothèque ou texte libre), commentaire général.
- « 📓 Journal des séances » en tête de Plus → Historique : de la plus récente à la plus ancienne, détail dépliable, Modifier, Supprimer avec confirmation.
- Clé `impro-session-log-v1`, comprise dans « Tout sauvegarder » et « Restaurer une sauvegarde ».
- Fichiers `journal.js`, `journal.css`, tests `tests/journal-seances.spec.cjs`.
### Modifié
- Cache hors ligne `v70-journal-seances` (deux fichiers ajoutés).
