# État d'IMPRO LAB

Une page pour savoir ce qui existe aujourd'hui et où le trouver. L'historique des choix est dans `DECISIONS.md`, le journal des lots dans `PROGRESS.md`.

Mise à jour : 11 décembre 2026 (D48 à D50, fichiers 14 à 16 de D55 à D57 ; D58 : deux fiches et un schéma ajoutés le 10/12).

## Les fichiers de l'appli

Pas d'outil de construction : GitHub Pages sert les fichiers tels quels.

| Fichier | Rôle |
|---|---|
| `index.html` | La page : en-tête, barre d'onglets, les écrans (un `<section>` chacun). Plus aucun script écrit dedans. |
| `styles.css` | La seule feuille de styles (thème clair, thème sombre automatique, impression). |
| `js/01-socle-accueil.js` … `js/16-entrainement-solo.js` | Le JavaScript, chargé dans l'ordre des numéros (voir plus bas). |
| `library.json` | Les fiches d'exercices. Protégée par `tests/library.baseline.json`. |
| `principes-impro.json`, `schemas.json` | Principes du jeu, schémas des fiches. |
| `solo-mots.json` | Mots des roulettes de l’entraînement solo (brouillon à valider). |
| `sw.js` | Le mode hors ligne : ouvre la copie déjà sur le téléphone, met à jour en arrière-plan. |

## Le JavaScript, fichier par fichier

Les fichiers 01 à 11 sont l'ancien script d'`index.html`, coupé en morceaux qui se suivent, sans rien réordonner : l'appli s'exécute exactement comme avant. Toutes les fonctions restent globales (les `onclick` du HTML les appellent).

| Fichier | Contenu |
|---|---|
| `01-socle-accueil.js` | Crochets, entrée dans l'appli, principe et défi du jour |
| `02-bibliotheque.js` | Conseils, titres, schémas, fiches de la Bibliothèque, principes |
| `03-seance.js` | Curseurs, timeline, objectifs, générateur, éditeur de séance, export et import, historique |
| `04-joueurs-suivi.js` | Effectifs, badges de compétences, fil rouge de l'année |
| `05-sauvegarde-retours.js` | Sauvegarde complète, avis 👍/👎, présences, bilan de trimestre, échauffement express, fiches élèves |
| `06-spectacle-scene.js` | Spectacle, plein écran de séance, mode soirée, match d'impro |
| `07-equipes.js` | Ajout de joueurs, tirage d'équipes, équipes enregistrées |
| `08-regie.js` | Chrono de la Régie, signal sonore, notes pendant le jeu |
| `09-aleatoire-fiches.js` | Exercice aléatoire, fiche coach, mes notes, chargement de la bibliothèque |
| `10-tirages-titres.js` | Tirages d'impro, repères de genres, titres du public |
| `11-profils-demarrage.js` | Profils de groupe, jeux écartés, partage, puis démarrage |
| `12-effets-replis.js` | Masque d'ouverture, confettis, replis (Accueil, Cahier de coach, Groupes) |
| `13-accueil-plus.js` | Défi du jour complet, mot d'accueil, visite guidée, recherche globale |
| `14-journal.js` | Journal des séances : « Clore la séance », journal dans l’Historique (D55) |
| `15-seance-plus.js` | Ajout à la séance depuis la Bibliothèque et la loupe, recherche dans l’ajout à la main, fiche coach (D56) |
| `16-entrainement-solo.js` | Entraînement solo : roulettes verbe + nom (+ enjeu facultatif), configurées par `SOLO_ROULETTES` (D57, D57-c) |

### Les crochets

Avant D49, `refonte.js` et `accueil-plus.js` remplaçaient des fonctions d'`index.html` par-dessus (`tab`, `enterApp` deux fois, `saveSession`…). Désormais chaque fonction n'est écrite qu'une fois et annonce ses moments importants ; les fichiers 12 et 13 s'y abonnent.

| Crochet | Annoncé par | Utilisé pour |
|---|---|---|
| `onglet` (id, avant) | `tab()` | défilement en haut, fondu d'arrivée, replis refermés |
| `entree` (étaitLà) | `enterApp()` | masque du jour, visite guidée au premier lancement |
| `seanceEnregistree` (n) | `saveSession()` | tampon « Séance enregistrée » |
| `accueil` | `homeRender()` | défi du jour, mot d'accueil, carte de sauvegarde |
| `historique`, `joueurs`, `sauvegarde` | `renderHistory()`, `rosterRender()`, `backupReminderRender()` | écrans vides utiles, carte de sauvegarde |

Pour ajouter un comportement : `crochet('onglet', function (id, avant) { … })` dans un fichier chargé après le 01. `tests/check.cjs` refuse le retour d'une fonction remplacée par-dessus.

## Vérifier avant de publier

- `node tests/check.cjs` et `node tests/integrity.cjs`
- `npx playwright test` (Chromium et WebKit, gabarit iPhone 13), comme la CI
- Après un changement de fichier : changer le `?v=` dans `index.html` et le nom du cache dans `sw.js`, sinon les téléphones gardent l'ancienne version.

## Données

Tout reste sur l'appareil (`localStorage`). Sauvegarde et restauration : Accueil → « Sauvegarde de tes données ». Rien n'a changé dans le format des données avec D48 à D50.
