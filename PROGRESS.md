# Avancement — IMPRO LAB

Lot du 2026-11-05 : préparation des séances (six curseurs), branche `amelioration/preparation-seance` créée depuis `origin/main` (0289828). Tâches de 1 à 2 h.

| Tâche | Objet | État |
|---|---|---|
| A | Environnement de test et référence sur `main` | fait |
| B | État des lieux des six curseurs sur `main` | fait |
| C | Cibles tactiles ≥ 44 px et nom accessible du bouton ✕ (écran Préparer) | fait, tests verts |
| D | Contraste ≥ 4,5 | mesuré : aucun écart détecté |
| E | Profils de groupe (Club collège, Copains, Association) | fait, voir journal |
| F | Compte rendu | fait |
| G | Carnet de bord, jeux écartés par groupe, partage de séance | fait (`354b5c9`) |
| H | Navigation compacte et badges de compétences | fait (`661eccd`) |
| I | Match d’impro et banque de thèmes de l’asso | fait (`e8fd307`) |
| J | Cibles tactiles restantes en Régie et Groupes | fait |
| K | Bouton « 💾 Enregistrer la séance » visible (D9) | fait (`f3ad148`) |
| L | Un effectif par groupe (D10) | fait : Playwright 80/80 (Chromium et WebKit), audit iPhone 13 et SE propre |
| M | Mode soirée (D11) | fait : Playwright 81/81 (Chromium et WebKit), audit Régie iPhone 13 et SE propre |
| O | Étapes 5 à 8 : main en main, favoris par groupe, fil rouge, spectacle (D13) | fait : Playwright 87/87 (Chromium et WebKit), audit de 11 écrans sur iPhone 13 et SE propre |
| N | Soirée sans exclusion par nombre de joueurs, créations IMPRO LAB incluses (D11 corrigé) ; plein écran de séance et élève animateur (D12) | fait : Playwright 83/83 (Chromium et WebKit), audit iPhone 13 et SE propre, scène comprise |

### Lot autonome (G à J) — vérifications
- Suite complète finale : `check.cjs` OK, `integrity.cjs` OK (124 fiches), Playwright **77/77 en iPhone-Chromium et 77/77 en iPhone-WebKit**, `library.json` inchangé (SHA-256 du fichier extrait identique à `main`, `git diff` vide).
- Audit iPhone 13 et iPhone SE (WebKit et Chromium) sur Préparer, séance générée, Régie avec match, Groupes avec badges, Historique avec carnet, Exercice aléatoire : 0 cible < 44 px, pas de débordement horizontal, 0 erreur JavaScript.
- Contraste : 0 écart sur tous les écrans sauf la Régie, où l’outil signale des faux positifs. Le texte foncé y est posé sur un dégradé clair que l’outil ne sait pas lire (vérifié sur capture). À confirmer à l’œil sur iPhone.

## Référence avant modification (`main`)
- `node tests/check.cjs` : OK. `node tests/integrity.cjs` : OK (124 fiches, 9 sections).
- Playwright iPhone-Chromium : 65/65. iPhone-WebKit : 65/65.

## État des lieux des six curseurs (`main`)
- Six curseurs, chacun regroupant une ou deux catégories : Énergie (Énergie, Corps), Écoute (Écoute, Cohésion), Construction, Scène (Scène, Émotions), Imaginaire, Amusement (Amusement, Lâcher-prise).
- Valeurs par défaut du HTML identiques à celles calculées par `groupDefault` (60, 70, 60, 60, 60, 70).
- Synchronisation séance ↔ tirage aléatoire : en place. Mémoire : `impro-session-dynamics-v1` et `impro-random-dynamics-v1`, écrites ensemble ; les anciennes valeurs à dix catégories sont reprises par moyenne.
- Défauts trouvés : cibles tactiles trop petites (voir DECISIONS D4) et bouton ✕ sans nom accessible (D5).

## Journal
### C — cibles tactiles
- Audit après correction (iPhone 13, WebKit et Chromium ; écrans Préparer, Préparer avec séance générée, Exercice aléatoire) : 0 cible < 44 px, 0 contraste < 4,5, pas de débordement horizontal, 0 erreur JavaScript.
- Vérifié au toucher : « Consigne » et « Crédits » s’ouvrent.
- Commit local `add1c95`.

### E — profils de groupe
- `index.html` : sélecteur « 1. Groupe », fonctions `switchProfile`, `snapshotGroupProfile`, `initGroupProfile` ; nom du groupe dans l’Historique. Voir DECISIONS D7.
- Tests ajoutés : `tests/profiles.spec.cjs` (4 tests : réglages et durée par groupe avec rechargement, rotation séparée, historique étiqueté, mémoire corrompue) et `impro-group-profiles-v1` dans la liste « stockage corrompu » de `security.spec.cjs`.
- Audit iPhone 13 et iPhone SE, WebKit et Chromium : 0 cible < 44 px, 0 contraste < 4,5, pas de débordement, 0 erreur JavaScript.
- Suite complète : `check.cjs` OK, `integrity.cjs` OK (124 fiches), Playwright 70/70 en iPhone-Chromium et 70/70 en iPhone-WebKit (65 existants + 5 nouveaux), `library.json` inchangé.

### Rappel C
- Après correction : `check.cjs` OK, `integrity.cjs` OK (124 fiches), Playwright 65/65 en iPhone-Chromium et 65/65 en iPhone-WebKit, `library.json` inchangé (`git diff` vide).

## Lot du 2026-11-07 : bibliothèque après la revue des fiches (D16)
Branche `bibliotheque/retrait-externes-3-2-2-20` depuis `origin/main` (c7f8b49).

| Lot | Objet | État |
|---|---|---|
| 1 | 17 fiches WEB/EXT, `sources_externes` et case « recherches externes » retirées ; créations IMPRO LAB incluses | fait |
| 2 | Fiche 3-2 « Impro libre » supprimée | fait |
| 3 | 2-20 « Take et give le focus » devenue principe (texte à rédiger par Alexis) | fait |
| 4 | Niveau en étoiles sur les 105 fiches (2-24 ramenée à ★★★) ; seuil de chargement 122 → 100 | fait |

- `check.cjs` OK, `integrity.cjs` OK (105 fiches, 8 sections), Playwright 87/87 en iPhone-Chromium et 87/87 en iPhone-WebKit.

## Lot du 2026-11-07 (suite) : niveaux en étoiles dans l’appli (D17)
Branche `fonctions/niveaux-etoiles`, partie de `bibliotheque/retrait-externes-3-2-2-20` (PR 22).

| Tâche | Objet | État |
|---|---|---|
| 1 | Étoiles affichées et filtre par niveau | fait |
| 2 | Difficulté progressive par étape (générateur, remplacement) | fait |
| 3 | Plafond par groupe (collège, copains ★★ ; asso ★★★) | fait |
| 4 | Signal en mode élève animateur | fait : Playwright 90/90 (Chromium et WebKit) |
| 5 | Étiquettes d’usage tirées des commentaires (D18) | fait : Playwright 91/91 (Chromium et WebKit), audit iPhone 13 (bibliothèque, Préparer, Spectacle) sans cible < 44 px ni débordement |
| 6 | Plus aucune mention des adaptations web (D19) | fait : Playwright 91/91 (Chromium et WebKit) |

## Lot du 2026-11-07 (suite) : tes règles avec tes mots (D20)
Branche `bibliotheque/regles-commentaires`, partie de `fonctions/usages-revue` (PR 24).

| Tâche | Objet | État |
|---|---|---|
| 1 | Commentaires de revue intégrés aux règles (9 fiches dont 2-32) | fait |
| 2 | Doublons jamais dans la même séance (`jamais_avec`) | fait |

## Lot du 2026-11-07 (soir) : lots 1, 2 et 3 en autonomie (D23 à D27)
Branche `amelioration/lots-1-2-3` depuis `origin/main` (dd0a951). Demande d’Alexis : « fais les lots 1, 2 et 3 en autonomie ».

| Lot | Tâche | État |
|---|---|---|
| 1 | Rappel de sauvegarde sur l’Accueil, date de la dernière sauvegarde, stockage persistant demandé | fait |
| 1 | README à jour (2-20 devenue principe, tutoriel, sauvegarde) | fait |
| 1 | Tutoriel d’accueil : seulement à la première ouverture (proposition `proposal/tutorial-persistence` reprise avec son test) | fait |
| 1 | Barre de navigation : mesurée à 56 px (8 % d’un iPhone 13), non modifiée | vérifié, sans changement |
| 2 | Première séance d’un groupe : jeu de prénoms au début ; jeux « chauffe » et « début de séance » admis en ouverture | fait |
| 2 | Équipes à partir des présents | déjà présent (Groupes et Régie, en évitant les mêmes paires) : rien à faire |
| 2 | 👍 / 👎 et note rapide dans la Régie et le plein écran, versés dans le carnet de bord | fait |
| 2 | Signal de fin : trois bips plus forts, bip 1 min avant, chrono qui pulse, écran maintenu allumé, vibration si possible | fait, à tester sur iPhone |
| 3 | Trame du fil rouge | laissée telle quelle : elle attend la validation d’Alexis (D13) |
| 3 | Séance en cours propre à chaque groupe | fait |
| 3 | Bilan du trimestre par groupe (Historique), prêt à copier | fait |
| 3 | Noms de groupes modifiables ; choix du groupe dans Exercice aléatoire | fait |

- Tests ajoutés : `tests/lots-1-2-3.spec.cjs` (8 tests) et `tests/tutorial-persistence.spec.cjs` (repris de la proposition).
- Google Sheet de revue des catégories et des filtres : voir D27.

## Lot du 2026-11-08 : phase autonome (D28 et suivantes)
Branche `amelioration/phase-autonome-nov` depuis `amelioration/lots-1-2-3` (844dbd6). Demande d’Alexis, absent : « fais-en un max », réponses données avant le départ.

| Étape | Objet | État |
|---|---|---|
| 1 | Tirage de l’Accueil repliable | fait |
| 2 | Échauffement : ↺ garde le jeu, 🔄 tire un autre jeu (fin du retour sur « Impro libre ») | fait |
| 3 | Exercice aléatoire joué seul en Régie, séance intacte | fait |
| 4 | Fiche élève sur une page A4, deux encadrés par ligne, objectif et fil conducteur | fait, vérifié en PDF (1 page de 3 à 16 exercices) |
| 5 | « 📝 Mes notes » sur chaque exercice | fait |
| 6 | Mode soirée : titre, consigne et explication complète sous le chrono | fait |

- Étapes 1 à 6 : `check.cjs` OK, `integrity.cjs` OK (105 fiches), Playwright 113/113 en iPhone-Chromium et 113/113 en iPhone-WebKit (226 au total).
| 7 | Fiches animateur refaites d’après la revue des fiches (53 fiches, 3 titres renommés), D29 | fait : `check.cjs` OK, intégrité régénérée (160 écarts attendus), Playwright 114/114 Chromium et 114/114 WebKit |
| 8 | Revue des catégories : tous les jeux dans le générateur, contact physique et son filtre (D30) | fait : Playwright 115/115 Chromium et 115/115 WebKit |
| 9 | Finitions : audit iPhone SE et 13, cible « Mes notes » 44 px, bandeau sous le chrono au thème clair (D31) | fait : `check.cjs` OK, `integrity.cjs` OK, Playwright 115/115 Chromium et 115/115 WebKit (230) |

## Lot du 2026-11-09 : pistes improwiki (D32)
Branche `amelioration/pistes-improwiki` depuis `main` (23a5a65). Accord d’Alexis pour les lots A à F.

| Lot | Objet | État |
|---|---|---|
| A | Bouton « Suggestion du public » dans la Régie | fait |
| B | Champ « Aussi appelé » sur 29 fiches, recherche par l’autre nom | fait ; 22 noms à vérifier par Alexis |
| C | Listes Métier et Activité, compléments Lieu et Émotion | fait |
| D | Tirage « Genre » avec trois repères pour 32 genres | fait |
| E | Cinq trames de spectacle qui remplissent l’ordre de passage | fait ; découpages à ajuster |
| F | Six principes avec lien « Pour aller plus loin » | fait ; textes à relire |

- Tests ajoutés : `tests/pistes-improwiki.spec.cjs` (7 tests) ; `tests/app.spec.cjs` passe de 7 à 13 principes.
- Résultats : `check.cjs` OK, `integrity.cjs` OK (105 fiches), Playwright 122/122 en iPhone-Chromium et 122/122 en iPhone-WebKit (244 au total) ; rendu vérifié sur capture iPhone 13 WebKit (Régie et Spectacle), sans débordement horizontal.
- À tester sur iPhone : la lisibilité de la suggestion du public à bout de bras, et l’ouverture des liens improwiki depuis l’appli installée sur l’écran d’accueil.

### Retouche du 2026-11-12 (même branche, PR 29)
- Suggestion du public refaite : question à poser, champ pour ce que la salle a dit, affichage sous le chrono et en plein écran, note dans le carnet de bord, tirage de secours.
- « Aussi appelé » affiché aux tirages (Accueil, Exercice aléatoire) et en Régie (sous le titre, plein écran).
- Tests : 246/246 (iPhone-Chromium et iPhone-WebKit), check.cjs et integrity.cjs OK ; le test de la suggestion est réécrit, un test « Aussi appelé » ajouté (8 tests dans `tests/pistes-improwiki.spec.cjs`). Cache `v55-public-aussi-appele`, `styles.css?v=11`.

### Lot du 2026-11-12 : titres du public (D33), même branche, PR 29
| Lot | Objet | État |
|---|---|---|
| 1 | Questions cochées (Lieu, Relation, Mot au départ), listes Objet, Époque, films, chansons | fait ; listes à relire |
| 2 | Deux mots du public mélangés en titres, choix, ✏️, carnet de bord | fait |
| 3 | Deux films ou deux chansons, « à la manière de » | fait |
| 4 | Thème du match, lien depuis le Spectacle, Mes titres | fait |

- Tests ajoutés : `tests/titres-public.spec.cjs` (7 tests) ; campagne complète 260/260 (iPhone-Chromium et iPhone-WebKit), check.cjs et integrity.cjs OK. Cache `v56-titres-du-public`, `styles.css?v=12`.
- Rendu vérifié sur iPhone SE et iPhone 13 (WebKit) : pas de débordement, cibles tactiles ≥ 44 px dans la boîte de suggestion, aucune erreur JavaScript.

### Retouche du 2026-11-12 : question cochée et replis (D34), PR 29
- La question à poser se coche (Lieu, Relation, Mot ; les autres repliées), plus de 🔄.
- Replis ajoutés : Régie (suggestion, catégories de tirage, noms et réglages du match, remarque du chrono), Accueil (sauvegarde), Préparer (ajout manuel), Bibliothèque (filtres), Spectacle (jeux repérés, trames), Groupes (équipes enregistrées fermées).
- Tests adaptés : ouverture des replis avant usage (features, mobile, phase-nov, regression, data-tools, pistes-improwiki, titres-public). Cache `v57-replis`, `styles.css?v=13`. Campagne complète 260/260 (iPhone-Chromium et iPhone-WebKit), check.cjs et integrity.cjs OK.

### 2026-11-13 : décisions D35 et fusion de la PR 29
- 1-61 et 2-31 retirées de l’appli (103 exercices affichés, library.json inchangé) ; tirages d’impro sans case cochée au départ.
- Tests adaptés (compte de 103 fiches dans helpers.cjs, tirages, contact léger 5, niveaux) ; 2 nouveaux tests. Campagne complète au vert (iPhone-Chromium et iPhone-WebKit), check.cjs et integrity.cjs OK. Cache `v58-tirages-vides`.

## Lot du 2026-11-13 : audit et refonte « écrans légers » (D36)
Branche `claude/improlab-audit-refonte-xe6xbx` depuis `main` (1a2cc6b, PR 29 fusionnée).

| Écran (iPhone SE) | Avant | Après |
|---|---|---|
| Bibliothèque | 131,9 écrans | 20,5 écrans |
| Cahier de coach | 3,1 | 1,4 |
| Préparer (séance vide) | 2,3 | 1,7 |
| Régie | 2,1 | 1,8 |

- Fichiers : `refonte.css`, `refonte.js`, `AUDIT.md`, `tests/refonte.spec.cjs` (8 tests) ; `index.html` (deux lignes de chargement), `sw.js` (cache `v59-refonte-ecrans-legers`, deux fichiers en plus dans le cache), `tests/features.spec.cjs` (le test des favoris déplie la fiche avant d’ajouter le favori).
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (105 fiches), Playwright iPhone-Chromium 139 réussis sur 140. L’échec (« plein écran de séance… paysage ») existait avant la refonte et vient du Playwright 1.63 de l’environnement de travail.
- WebKit : non lancé en local, à lire dans la CI de la PR.
- À tester sur iPhone : la barre du bas (zone du geste d’accueil, appli installée sur l’écran d’accueil), le masque d’ouverture, la Bibliothèque repliée, le clavier ouvert au-dessus de la barre.

### Deuxième passe du 2026-11-13 (même branche, PR 30)
| Écran (iPhone SE) | Après la première passe | Après la deuxième |
|---|---|---|
| Exercice aléatoire | 1,6 écran | 1,1 |
| Cahier de coach | 1,4 | 1,1 |
| Spectacle | 1,5 | 1,4 |
| Groupes (effectif vide) | 2,1 | 2,1 : l’ajout de joueurs reste ouvert tant que l’effectif est vide |

Aucune cible sous 44 px, aucun débordement, aucune erreur JavaScript sur les dix onglets (iPhone SE et iPhone 13, Chromium).

- Fichiers : `refonte.css`, `refonte.js` (`?v=2`), `sw.js` (cache `v60-refonte-passe-2`), `tests/refonte.spec.cjs` (11 tests), `tests/app.spec.cjs` (le test des six curseurs ouvre le repli avant « Réinitialiser »).
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK, Playwright iPhone-Chromium 142 réussis sur 143, même échec d’environnement qu’avant. WebKit : dans la CI.
## Lot du 2026-11-18 : audit et chantier 1 « La séance d’abord » (D37)
Branche `refonte/seance-dabord` depuis `main` (1a2cc6b). Référence sur `main` : 264/264.

| Tâche | Objet | État |
|---|---|---|
| 1 | Régie : chrono et boutons en haut, collés au défilement ; en-tête réduit hors Accueil | fait |
| 2 | Fiche courte partout (séance, Régie, bibliothèque, tirage), bibliothèque par 20, tout se referme | fait |
| 3 | Exercice aléatoire : titres qui défilent puis s’arrêtent | fait |
| 4 | Accueil : sans tirage ; prochaine séance ; principe du jour | fait |
| 5 | Fiabilité : copie d’abord hors ligne, bandeau « Pas enregistré », restauration annulable | fait |
| 6 | Audit iPhone SE et 13, tests | fait |

- Audit après chantier (WebKit) : 0 cible < 44 px, aucun débordement, aucune erreur JavaScript. Hauteur en écrans, SE / 13 : Préparer après génération 5 / 3,9 (avant 8,6 / 6,8) ; Bibliothèque 8,8 / 7 (avant 126 / 98) ; Régie 2,2 / 1,7, chrono visible dès l’ouverture.
- À tester sur iPhone : chrono collé en haut pendant le défilement, animation du tirage, ouverture rapide de l’appli installée avec un réseau faible, restauration annulable.

## Lot du 2026-11-18 : chantier 2 « Navigation et thème sombre » (D38)
Branche `refonte/navigation-sombre` depuis `refonte/seance-dabord`.

| Tâche | Objet | État |
|---|---|---|
| 1 | Barre d’onglets en bas, menu « Plus » vers le haut | fait |
| 2 | Thème sombre automatique | fait |
| 3 | Audit contraste clair et sombre, iPhone SE et 13 | fait |

- À tester sur iPhone : barre au-dessus de la barre d’accueil (appli installée et Safari), thème sombre en passant l’iPhone en mode sombre, Régie dans une salle sombre.

### 2026-11-18 : Accueil sans la séance, défi du jour (D39) et fusion
- Accueil : échauffement express, principe du jour, défi du jour (60 défis à relire par Alexis).
- Demande d’Alexis : « fusionne tout » : PR 31 puis PR 32 dans `main`.

### 2026-11-18 : fusion avec la PR 30 (D40)
- `main` (PR 30, « écrans légers ») intégré dans `refonte/navigation-sombre` ; mes versions gardées pour la barre du bas, l’en-tête, les fiches courtes et le défi du jour ; les effets de la PR 30 qui ne font pas doublon sont conservés (liste dans D40).

### 2026-11-18 : tri des effets de la PR 30 (D41)
- Effets et replis gardés, sauf le bouton « ? » d’aide, retiré ; introductions de page de nouveau visibles.

### 2026-11-18 : saison 3, sept exercices et cinq principes (D42)
- Dans `main` directement, à la demande d’Alexis. Fiches 3-8 à 3-14, cinq principes dans les notes personnelles ; aucune fiche existante modifiée.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (112 fiches), Playwright iPhone-Chromium et iPhone-WebKit 316/316 après mise à jour du compte « sans contact » (98 → 105).
- À valider par Alexis : variantes génériques des sept fiches, 3-5 (texte long des notes), 1-40 (variante ?), étapes du triangle des Persrudes.
- À tester sur iPhone : les nouvelles fiches dans la Bibliothèque, le filtre « cercle de clôture », les principes dans « Autres notes personnelles ».

### 2026-11-18 : pistes improwiki, interview d'Alexis (D43)
- Dans `main` directement, à la demande d'Alexis. Fiches 3-15 à 3-18 (mots d'Alexis), liste de tirage « Routine » (18 entrées), phrase ajoutée au principe « Le oui, et… », `docs/PISTES-A-TESTER.md` (6 jeux à tester).
- À valider par Alexis : origine `interview_alexis`, propositions marquées « à relire » sur les 4 fiches, 15 routines proposées, « Cercle des prénoms » dans `aussi_appele` de 2-36.
- À tester sur iPhone : les 4 fiches dans la Bibliothèque (recherche par nom improwiki), la case « Routine » dans les tirages de la Régie, la phrase dans « Le oui, et… ».

### 2026-11-18 : « Accueil plus » (D44)
- Dans `main` directement, à la demande d'Alexis. Défi du jour modifiable (autre défi, relevé, série, familles, mes défis, partage), mot d'accueil, visite guidée, recherche globale, écrans vides, pastille de sauvegarde, retouches de style.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (116 fiches), Playwright iPhone-Chromium 169/169 et iPhone-WebKit 169/169.
- À valider par Alexis : le classement des 60 défis en cinq familles.
- À tester sur iPhone : la visite au premier lancement (effacer `improlab-visite-vue` ou passer par « Plus »), la loupe sous l'encoche, le retournement de la carte du défi, le partage du défi vers WhatsApp, le thème sombre.

### 2026-11-25 : séance du 25/11, le game (D46)
- Dans `main` directement, à la demande d'Alexis. Commit de départ `f6a6951`. Fiches 3-19 Le jeu des chaises et 3-20 L'expert et ses fans, principe « Le game dans le jeu : la méthode DRE », section « Principes travaillés » sur la fiche (premier lien : 3-20 → DRE).
- Non fait : variante « Avec du game » de l'IAO (fiche IAO introuvable ou ambiguë, voir D46).
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (118 fiches), Playwright iPhone-Chromium 174/175 (échec connu « plein écran… paysage », Chromium 1.63 local). WebKit non disponible ici : à vérifier par la CI.
- À valider par Alexis : section et ids, Corps en principale pour les chaises, durée et niveau des deux fiches, contact « aucun » des chaises, catégories secondaires de 3-20, propositions de l'assistant.
- À tester sur iPhone : Bibliothèque → « L'expert et ses fans » → Voir la fiche complète → pastille → la note DRE s'ouvre ; thème sombre.

### 2026-11-26 : IAO, variantes nommées, exercices liés, filtre par principe (D47)
- Dans `main` directement. 2-9 = IAO (validé par Alexis) : variante « Avec du game » et « IAO » en aussi appelé. Section « Exercices liés » sous les notes de principe, filtre « Principe » dans la Bibliothèque.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (118 fiches), Playwright iPhone-Chromium 179/180 (échec connu « plein écran… paysage », Chromium 1.63 local).
- À tester sur iPhone : chercher « IAO » dans la Bibliothèque ; Principes → Autres notes personnelles → méthode DRE → « L’expert et ses fans » ; filtre « Principe ».

## Lot du 2026-12-03 : audit, puis axes 3, 2 et 1 (D48 à D50)
Branche `claude/sleepy-lovelace-8weied` depuis `main` (`424eedb`). Entretien avec Alexis, puis plan validé (« Go »).

| Axe | Objet | État |
|---|---|---|
| Référence | 56 captures (SE et 13, clair et sombre, 14 états), deux passages identiques | fait |
| 3 | Masque une fois par jour, principe et défi du jour repliés (D48) | fait : Accueil 2,4 → 1,6 écran ; 2 tests ajoutés |
| 2 | Crochets à la place des fonctions remplacées, script sorti en 13 fichiers `js/` (D49) | fait : captures identiques |
| 1 | Une seule feuille, 300 déclarations mortes et 161 `!important` retirés (D50) | fait : styles calculés identiques (22 pages × 25 états), captures identiques |

- Chaque étape : `check.cjs` OK, `integrity.cjs` OK (118 fiches, `library.json` inchangé), Playwright iPhone-Chromium 181/182. L’échec restant est « plein écran de séance… paysage », connu (Playwright 1.63 local ; la CI en 1.56 le passe).
- Une fois, pendant l’axe 3 : « Régie : 👍 et note rapide » a échoué dans une suite complète (clic intercepté). Non reproduit sur 12 relances ni sur les suites suivantes. À surveiller.
- Non vérifié ici : WebKit (pas installé : la CI de la PR le teste), vrai iPhone.

### 2026-11-27 : journal des séances (D48)
- Branche `journal-seances` depuis `main` (`642f12e`). Bouton « Clore la séance », écran de clôture, journal en tête de l’Historique (modifier, supprimer avec confirmation), clé `impro-session-log-v1` comprise dans la sauvegarde.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (118 fiches), nouveau `tests/journal-seances.spec.cjs` 5/5 en iPhone-Chromium ; suite complète iPhone-Chromium 184/185 (échec connu « plein écran… paysage », Chromium 1.63 local). WebKit non disponible ici : à vérifier par la CI.
- Contrôle visuel iPhone SE (Chromium, clair et sombre) : aucune cible < 44 px, pas de débordement, aucune erreur JavaScript.
- À décider par Alexis : relier le journal aux présences de Groupes et au bilan du trimestre.
- À tester sur iPhone : clore une séance, le sélecteur de date de Safari, cocher les présents au doigt, le clavier sur les commentaires, Modifier / Supprimer dans l’Historique, sauvegarde puis restauration via Fichiers.

### 2026-11-27 : plans dans la durée réelle et corrections (D49, D50)
- Branche `plans-duree-corrections` depuis `journal-seances` (`812965c`). Installation et clôture déduites, clôture verrouillée, « à sauter si retard », horaires, alerte de dépassement, déroulé fidèle, impression du plan, jeux récents dédoublonnés, titres sans espaces en mémoire.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (118 fiches), `library.json` inchangé. Nouveau `tests/plans-duree.spec.cjs` (7 tests). Suite complète iPhone-Chromium 191/192 (échec connu « plein écran… paysage »). Plans, journal, régression, sécurité et fonctions rejoués 4 fois : 256/256. WebKit non disponible ici.
- Impression vérifiée en PDF A4 (Chromium) : horaires, badge, clôture, total et déroulé présents.
- En attente d’Alexis : doublons des listes de tirage (D50), correction éventuelle des 7 titres dans `library.json`, choix de l’exercice « à sauter » par défaut.
- À tester sur iPhone : réglages d’installation et de clôture, badge au toucher, Régie puis « Clore la séance », impression depuis Safari.

### 2026-12-06 : fusion de `plans-duree-corrections` dans `main` (D55)
- Branche `fusion-plans-duree` depuis `main` (`8849cb1`), réadaptée au découpage en `js/` et à la feuille unique. Journal des séances et plans dans la durée réelle désormais dans `main`.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (120 fiches), suite complète iPhone-Chromium 206/207 (échec connu « plein écran… paysage »), dont les 12 tests de la branche. Captures iPhone 13 (plan, clôture, écran « Clore la séance ») sans erreur JavaScript. WebKit non disponible ici.

### 2026-11-24 : « Séance plus » (D45)
- Branche `claude/gallant-allen-dprhgv`. Ajout à la séance depuis la Bibliothèque et la recherche globale, recherche et filtre dans l'ajout à la main, fiche coach imprimable en PDF.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (116 fiches), Playwright iPhone-Chromium 173/174. Le test « plein écran de séance… paysage » (`features.spec.cjs:238`) échouait déjà avant la modification dans cet environnement (Chromium 1.63 refuse de redimensionner une fenêtre en plein écran) ; WebKit non disponible ici, à vérifier par la CI.
- Vérifié à l'œil : captures iPhone 13 clair et sombre (Bibliothèque, recherche, ajout à la main, pas de débordement horizontal, 0 erreur JavaScript) et PDF A4 généré par Chromium (3 pages pour 5 jeux).
- À valider par Alexis : les phrases « Avec ce groupe » de la fiche coach.
- À tester sur iPhone : impression de la fiche coach et enregistrement en PDF depuis Safari, bouton « ＋ Séance » dans la loupe, recherche dans l'ajout à la main.

### 2026-12-06 : fusion de « Séance plus » dans `main` (D56)
- Branche `fusion-seance-plus` depuis `main` (`502f658`). Ajout à la séance depuis la Bibliothèque et la loupe, recherche dans l’ajout à la main, fiche coach imprimable ; ajouts placés avant la Clôture.
- Plus aucune branche du dépôt n’a de contenu hors de `main`, sauf l’archive `backup-avant-audit` (ancien historique, sans ancêtre commun).

### 2026-12-07 : entraînement solo (D57)
- Branche `entrainement-solo` depuis `main` (`7d2870d`). Nouvel écran « Entraînement solo » (menu « Plus »), moteur de roulettes configurable, mots dans `solo-mots.json` (brouillon à valider).
- Tests locaux : `check.cjs` OK (le contrôle « Tutoriel d’accueil absent » passe), `integrity.cjs` OK (120 fiches, `library.json` identique à `main`), `app.spec.cjs` 24/24, `entrainement-solo.spec.cjs` 13/13 (39/39 sur 3 passages), suite complète iPhone-Chromium 225/226 (échec connu « plein écran… paysage »). WebKit non installé ici.
- Captures iPhone 13 et SE, clair et sombre : « Tirer » visible avec le résultat sans défiler (sur SE, sauf avec la ligne « Émotion »), 0 erreur JavaScript.
- À valider par Alexis : les listes de mots. À tester sur iPhone : lisibilité de loin, tirages rapides, cases au doigt.
- 7/12, roulette (D57-b) : `entrainement-solo.spec.cjs` 15/15 (45/45 sur 3 passages), suite complète iPhone-Chromium 227/228 (échec connu « paysage »). Captures en plein tour et à l’arrêt, 0 erreur JavaScript. À juger sur iPhone : vitesse et durée de la roulette.
- 7/12, enjeu (D57-c) : carte « L’enjeu interne et l’enjeu externe » (à valider) et roulette « Enjeu » facultative. `check.cjs` OK, `integrity.cjs` OK (120 fiches, `library.json` inchangé), suite complète iPhone-Chromium 231/232 (échec connu « paysage »). Captures non faites (outil bloqué). À juger sur iPhone SE : place de « Tirer » avec l’enjeu coché.
### 2026-12-10 : séance du 09/12 avec Tim (D58)
- Directement dans `main` (`7d2870d`), à la demande d’Alexis. Fiches 3-23 « Les positions sur scène » (avec schéma scène, orientations, étages) et 3-24 « Le lieu à deviner ».
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (122 fiches), Playwright iPhone-Chromium 216/217 (échec « plein écran… paysage » de `features.spec.cjs:238`, vérifié identique sur `main` sans ces changements). WebKit non lancé : navigateur absent de cet environnement.
- Vérifié à l’œil : captures iPhone 13 du schéma en clair, en sombre et en mode impression.
- À valider par Alexis : durées, niveau de 3-24, nom de la variante, propositions de l’assistant, crédit de Tim.

### 2026-12-11 : fusion de l'entraînement solo dans `main` (D59)
- `check.cjs` OK, `integrity.cjs` OK (122 fiches, `library.json` identique à `main`), suite complète iPhone-Chromium 235/236 (échec connu « plein écran… paysage », propre à Chromium 1.63 ici). WebKit non disponible ici.
- Écran solo et fiche 3-23 vérifiés sur iPhone SE et 13 : pas de débordement, 0 erreur JavaScript.
- À valider par Alexis : listes de mots du solo, carte « enjeu ». À tester sur iPhone : lisibilité de loin, vitesse de la roulette.
- Plus aucune branche n'a de contenu hors de `main`, sauf l'archive `backup-avant-audit`.
- CI sur `b1c00e5` : contrôles statiques OK, déploiement GitHub Pages OK, 235 tests passés sur Chromium et sur WebKit (« plein écran… paysage » compris), mais « roulette… en moins de 2 s » en échec sur les deux (2,09 à 2,24 s). Cause : le test comptait aussi le temps que Playwright met à voir la fin du tour (le tour lui-même dure environ 1,2 à 1,45 s). Correction : l'instant d'arrêt est relevé dans la page (MutationObserver sur `aria-busy`), seuil de 2 s inchangé. `entrainement-solo.spec.cjs` 54/54 sur 3 passages en local.

### 2026-12-11 : revue, lots 1 à 3 (D60)
- Dans `main` directement, à la demande d'Alexis. Barre du bas avec la Bibliothèque, loupe dans l'en-tête, Préparer raccourci, Régie qui se replie au lancement du chrono.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (122 fiches, `library.json` inchangé), suite iPhone-Chromium 241/242 (échec connu « plein écran… paysage », qui passe sur la CI). Captures iPhone SE (320 px) clair et sombre : Préparer, séance prête, Bibliothèque, Régie en jeu ; 0 erreur JavaScript, pas de débordement.
- CI : avec ses polices plus larges, « Bibliothèque » débordait de l'onglet à 375 px (Chromium) et élargissait la page (WebKit). Corrigé par une césure conditionnelle (« Biblio-thèque » sur deux lignes si besoin) et « Biblio » sous 340 px. Vérifié en local en forçant une police large : aucun débordement à 320, 375 et 390 px.
- CI WebKit : la page Préparer dépassait de 3 à 20 px, parce que WebKit donnait au menu déroulant du groupe ou de la durée sa largeur naturelle (192 px) dans une colonne de 172 px. La colonne est maintenant bornée et coupe ce qui dépasse, le contour de focus passe à l'intérieur (cache v91). Le test de la barre du bas nomme désormais les éléments qui élargissent la page quand il échoue.
- À tester sur iPhone : la barre du bas (place de « Bibliothèque »), Préparer avec et sans séance, la Régie qui se replie au ▶, la loupe en haut de page.

### 2026-12-11 : revue, lots 4 et 6 (D61)
- Dans `main` directement, à la demande d'Alexis. Écran « À relire » (22 points) et aperçu avant de restaurer une sauvegarde, guide « Passer sur un autre appareil ». Lot 5 : maquette d'abord, en attente de validation.
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (122 fiches, `library.json` inchangé), suite iPhone-Chromium 245/246 (échec connu « plein écran… paysage »). Nouveau `lots-d61.spec.cjs` passé 6 fois de suite sans échec. Captures iPhone SE clair et sombre : « À relire », aperçu de restauration ; 0 erreur JavaScript, pas de débordement.
- À faire par Alexis : remplir « À relire » puis « Envoyer mes retours » ; sur iPhone, tester l'envoi d'une sauvegarde par AirDrop ou Mail et sa restauration sur un autre appareil.

### 2026-12-11 : identité « carnet de coach » (D62)
- Dans `main` directement, après validation de la maquette par Alexis. Couche « carnet » en fin de `styles.css`, emojis décoratifs retirés du texte (barre du bas et menu « Plus » gardés).
- Tests locaux : `check.cjs` OK, `integrity.cjs` OK (`library.json` inchangé), suite iPhone-Chromium 245/246 (échec connu « plein écran… paysage », propre à l'environnement local). Tour des 13 écrans sur iPhone SE, clair et sombre : 0 erreur JavaScript, aucun débordement, aucun bouton vide.
- CI de `277acdc` (lots 4 et 6) : tout vert (246/246 Chromium et WebKit). Test « plein écran » fiabilisé après un échec aléatoire sur `c2d3601`.
- À voir sur iPhone : le rendu général en clair et en sombre, la lisibilité des boutons sans emojis.
