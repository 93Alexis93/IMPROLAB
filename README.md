# IMPRO LAB

Application locale de préparation et d’animation d’exercices d’improvisation. Le fichier `library.json` contient les fiches et leurs données pédagogiques ; `index.html` fournit la page, `styles.css` les styles et le dossier `js/` le code ; `sw.js` gère le mode hors ligne. Le rôle de chaque fichier est décrit dans [`ETAT.md`](ETAT.md).

## Licence et droits

© 2026 Alexis (93Alexis93). Ce dépôt est public pour que l’application soit utilisable en ligne, mais **il n’est pas libre de droits**. Le texte complet se trouve dans [`LICENSE`](LICENSE).

| Élément | Droits |
|---|---|
| Code de l’application (HTML, CSS, JavaScript, tests, configuration) | Tous droits réservés : aucune réutilisation sans autorisation écrite |
| Toutes les fiches d’exercices de `library.json` (`notes_personnelles` et `creation_improlab`) | [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.fr) : partage en citant l’auteur, sans usage commercial ni modification |
| Règles pédagogiques (`regles_pedagogiques`, source theatrefolk.com), `principes-impro.json` et cahier de coach | Exclus de la licence : droits de leurs sources respectives |
| Nom « IMPRO LAB », logos et identité visuelle | Tous droits réservés |

## Contrôles automatisés

La CI utilise Node.js 22 et Playwright `@playwright/test@1.56.1`. Le workflow `.github/workflows/ci.yml` lance les contrôles statiques et le contrôle d’intégrité, puis les tests navigateur sur Chromium et WebKit. Un test qui ne passe qu’après une relance est signalé comme instable et fait échouer le job. En cas d’échec, les traces, captures et rapports sont conservés dans les artefacts GitHub Actions.

Les commandes exécutées par la CI sont :

- `node tests/check.cjs`
- `node tests/integrity.cjs`
- `npx playwright test --project="iPhone-Chromium" --fail-on-flaky-tests`
- `npx playwright test --project="iPhone-WebKit" --fail-on-flaky-tests`

## Fichiers sensibles et procédure d’évolution

- **`library.json`** : source pédagogique. Ne pas modifier les fiches sans validation éditoriale explicite.
- **`tests/library.baseline.json`** : référence d’intégrité issue de la bibliothèque de référence. Toute mise à jour doit être volontaire, relue et justifiée ; la CI refuse l’option `--update`.
- Avant une évolution éditoriale, conserver une copie de la bibliothèque hors du dépôt, relire le diff champ par champ et vérifier que les changements correspondent précisément à la décision validée. Ne jamais régénérer la référence pour faire disparaître un écart inattendu.

## Historique des workflows avant leur consolidation

| Contrôle précédent | Ce qu’il faisait | Reprise dans `ci.yml` |
|---|---|---|
| `check.yml` — job statique | `node tests/check.cjs` | Job `static`, avec le contrôle d’intégrité ajouté |
| `check.yml` — navigateur | Suite Playwright complète, Chromium et WebKit, Playwright 1.56.1 épinglé, artefacts sur échec | Job `browser`, matrice des deux projets, version épinglée et artefacts |
| `quality.yml` | Rejouait uniquement `tests/app.spec.cjs`, avec Playwright non épinglé et sans artefacts | La suite navigateur complète exécute aussi `app.spec.cjs`, dans les deux projets, avec version épinglée et artefacts |

## Diagnostic d’une CI en échec

Ouvrir le run GitHub Actions correspondant, identifier le job et le test précis, puis consulter les traces et captures de l’artefact. Une erreur de contrôle statique ou d’intégrité doit être traitée avant les tests navigateur. Un test instable reste un échec à diagnostiquer : ne pas supprimer le test, augmenter les délais sans preuve, ni contourner le tutoriel pour obtenir un résultat vert.

## Périmètre et décisions en attente

- **2-20 « Take et give le focus »** n’est plus un exercice : c’est un principe de `principes_improvisation`, avec le texte d’Alexis (voir DECISIONS D16 et D21).
- **Concentration** reste exclue des catégories de génération.
- Le tutoriel d’accueil n’apparaît qu’à la première ouverture sur un appareil (mémoire `improlab-welcome-seen`, reprise de la proposition `proposal/tutorial-persistence`, voir DECISIONS D23). Les helpers de test le ferment lorsqu’il est présent.
- Toutes les données sont enregistrées sur l’appareil seulement. L’Accueil rappelle de faire une sauvegarde après 7 jours sans sauvegarde (voir DECISIONS D23).

Le test de stockage corrompu a reproduit un défaut réel : une valeur JSON invalide dans `localStorage['impro-favorites']` faisait échouer le chargement de toute la bibliothèque. La correction de ce lot ajoute une lecture tolérante des favoris (valeur invalide ou de forme incorrecte → liste vide) ; le test de régression reste actif.


Le test hors ligne a mis en évidence une limite reproductible de Playwright WebKit sur l’environnement iPhone : la navigation principale hors ligne renvoie « WebKit encountered an internal error » et une requête `fetch` peut échouer avec « Load failed ». Le test conserve le rechargement hors ligne complet sous Chromium et vérifie sous WebKit que `library.json` est présent et lisible dans CacheStorage, réseau coupé. Le test reste actif dans les deux moteurs ; cette différence est documentée plutôt que masquée.
