# Vérifier qu'une retouche CSS ne change pas le rendu

Outils du nettoyage D50 (3 décembre 2026). Ils servent à toute retouche « invisible » de `styles.css`.

Installation, hors dépôt (rien n'est ajouté au projet) :

    npm install --no-save @playwright/test pngjs pixelmatch@5 postcss postcss-selector-parser

Servir le dépôt sur `http://127.0.0.1:8765/` (`python3 -m http.server 8765 --bind 127.0.0.1`), puis :

- `node captures.cjs dossier` : 56 captures (iPhone SE et 13, clair et sombre, 14 états) ; `node compare.cjs ref nouveau` les compare au pixel près.
- `node garde.cjs ancien.css nouveau.css complet` : styles calculés de tous les éléments, 22 pages témoins (11 tailles, clair et sombre), 25 états chacune. Environ 20 minutes. Sans `complet` : 4 pages.
- `node dedupe.cjs entree.css sortie.css` : retire les déclarations prouvées mortes (même sélecteur, même propriété, écrasée plus loin).
- `node imp.cjs entree.css sortie.css` : retire les `!important` qui ne changent aucun style calculé dans les pages témoins. Toujours repasser `garde.cjs` après.

La page servie doit être celle à vérifier : `garde.cjs` remplace la feuille dans la page par les deux textes comparés.
