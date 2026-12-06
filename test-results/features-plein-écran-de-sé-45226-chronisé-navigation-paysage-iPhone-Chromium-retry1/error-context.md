# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: features.spec.cjs >> plein écran de séance : consigne en grand, chrono synchronisé, navigation, paysage
- Location: tests/features.spec.cjs:238:1

# Error details

```
Error: page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - banner [ref=e2]:
    - heading "IMPRO LAB" [level=1] [ref=e3]
    - text: “ “
  - main [ref=e4]:
    - text: 🎭 ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▶ ▸ ▸
    - generic [ref=e5]:
      - heading "🎬 Régie d’impro" [level=2] [ref=e6]
      - generic [ref=e7]:
        - generic [ref=e8]:
          - timer [ref=e9]: 10:00
          - generic [ref=e10]:
            - button "▶ Démarrer" [ref=e11] [cursor=pointer]
            - button "⏮ Avant" [ref=e12] [cursor=pointer]
            - button "⏭ Suite" [ref=e13] [cursor=pointer]
            - button "↺ Reset" [ref=e14] [cursor=pointer]
        - group [ref=e15]:
          - generic "⚙ Mode et affichage" [ref=e16] [cursor=pointer]
          - option "Séance préparée" [selected]
          - option "Impro libre"
          - option "Compte à rebours" [selected]
          - option "Chrono croissant"
        - group [ref=e17]:
          - generic "🎭 Exercice en cours" [ref=e18] [cursor=pointer]
          - paragraph [ref=e19]: Exercice 2 / 5
          - generic [ref=e20]: La poignée de main qui fait gagner
          - paragraph [ref=e21]: 10 min · Connexion collective · Écoute · ★★
          - generic [ref=e22]:
            - paragraph [ref=e23]: "Consigne : Formez deux files face à face, les joueurs de chaque équipe se tenant la main. Seuls les premiers gardent les yeux ouverts. L’animateur lance une pièce : sur « face », restez immobiles ; sur « pile », transmettez une pression de main jusqu’au dernier, qui lève le bras. L’équipe la plus rapide avance d’une place, une équipe fautive recule ; continuez jusqu’au retour du dernier à la première place."
            - group [ref=e24]:
              - generic "▶ 📖 Voir la fiche complète" [ref=e25] [cursor=pointer]
          - generic [ref=e26]:
            - paragraph [ref=e27]: "Pendant le jeu, en un toucher :"
            - group "Avis sur l’exercice en cours" [ref=e28]:
              - button "L’exercice en cours a bien marché" [ref=e29] [cursor=pointer]: 👍
              - button "L’exercice en cours est à revoir" [ref=e30] [cursor=pointer]: 👎
            - generic [ref=e31]: Note rapide
            - generic [ref=e32]:
              - textbox "Note rapide" [ref=e33]:
                - /placeholder: Ex. Lina très à l’aise, finir plus tôt
              - button "＋ Noter" [ref=e34] [cursor=pointer]
            - paragraph
        - group [ref=e35]:
          - generic "⚙ Réglages du chrono" [ref=e36] [cursor=pointer]
        - generic [ref=e37]:
          - button "📺 Plein écran" [ref=e38] [cursor=pointer]
          - button "🧑‍🎓 Élève animateur" [ref=e39] [cursor=pointer]
        - dialog "Plein écran de la séance" [ref=e40]:
          - generic [ref=e41]:
            - generic [ref=e42]: Exercice 2 / 5
            - button "✕ Quitter" [ref=e43] [cursor=pointer]
          - generic [ref=e44]:
            - generic [ref=e45]:
              - paragraph [ref=e46]: La poignée de main qui fait gagner
              - paragraph [ref=e47]: "Formez deux files face à face, les joueurs de chaque équipe se tenant la main. Seuls les premiers gardent les yeux ouverts. L’animateur lance une pièce : sur « face », restez immobiles ; sur « pile », transmettez une pression de main jusqu’au dernier, qui lève le bras. L’équipe la plus rapide avance d’une place, une équipe fautive recule ; continuez jusqu’au retour du dernier à la première place."
            - generic [ref=e48]:
              - timer [ref=e49]: 10:00
              - paragraph [ref=e50]
              - generic [ref=e51]:
                - button "Exercice précédent" [ref=e52] [cursor=pointer]: ⏮
                - button "▶ Démarrer" [ref=e53] [cursor=pointer]
                - button "Exercice suivant" [active] [ref=e54] [cursor=pointer]: ⏭
                - button "Remettre le chrono à zéro" [ref=e55] [cursor=pointer]: ↺
              - generic [ref=e56]:
                - button "L’exercice en cours a bien marché" [ref=e57] [cursor=pointer]: 👍
                - button "L’exercice en cours est à revoir" [ref=e58] [cursor=pointer]: 👎
        - group [ref=e59]:
          - generic "＋ Prolongation" [ref=e60] [cursor=pointer]
        - paragraph [ref=e61]: "Glisse à gauche : exercice suivant · à droite : précédent"
        - group [ref=e63]:
          - generic "👥 Joueurs et équipes · 0 présent" [ref=e64] [cursor=pointer]
          - option "Club collège" [selected]
          - option "Copains"
          - option "Association (troupe adulte)"
          - option "Binômes" [selected]
          - option "Trios"
          - option "Quatuors"
          - option "2 équipes"
        - group [ref=e65]:
          - generic "🎉 Mode soirée · jeux au hasard" [ref=e66] [cursor=pointer]
        - group [ref=e67]:
          - generic "🏒 Match d’impro · table de l’arbitre" [ref=e68] [cursor=pointer]
          - text: ▶
        - group [ref=e69]:
          - generic "🎲 Tirages d’impro · 12 catégories" [ref=e70] [cursor=pointer]
          - text: ▼ ▶ ▶ ▶
          - option "Thème" [selected]
          - option "Lieu"
          - option "Personnage"
          - option "Émotion"
          - option "Événement perturbateur"
          - option "Relation"
          - option "Mot"
          - option "Contrainte"
          - option "Genre"
          - option "Métier"
          - option "Activité"
          - option "Routine"
```

# Test source

```ts
  165 |   await page.getByRole('button', { name: 'Score à zéro' }).click();
  166 |   await expect(page.locator('#matchScoreA')).toHaveText('0');
  167 | });
  168 | 
  169 | test('enregistrer la séance : bouton unique et visible juste sous la séance, la séance arrive dans l’Historique', async ({ page }) => {
  170 |   const dialogs = [];
  171 |   page.on('dialog', dialog => { dialogs.push(dialog.message()); dialog.accept(); });
  172 |   await openApp(page);
  173 |   await openSeance(page);
  174 |   await page.getByRole('button', { name: 'Générer ma séance' }).click();
  175 |   const save = page.getByRole('button', { name: 'Enregistrer la séance', exact: true });
  176 |   await expect(save).toHaveCount(1);
  177 |   await expect(save).toBeVisible();
  178 |   const actions = page.locator('#plan + .edit-actions');
  179 |   await expect(actions.getByRole('button').first()).toHaveText(/Enregistrer la séance/);
  180 |   const box = await save.boundingBox();
  181 |   expect(box.height).toBeGreaterThanOrEqual(44);
  182 |   await save.click();
  183 |   expect(dialogs.at(-1)).toContain('Historique');
  184 |   await openTab(page, 'Historique');
  185 |   await expect(page.locator('#historyResult .card')).toHaveCount(1);
  186 | });
  187 | 
  188 | test('mode soirée : jeux validés au hasard, sans répétition, aucun jeu écarté selon le nombre de joueurs, envoyés dans la Régie', async ({ page }) => {
  189 |   const { library } = require('./helpers.cjs');
  190 |   await openApp(page);
  191 |   await openSeance(page);
  192 |   await page.locator('#groupProfile').selectOption('copains');
  193 |   await page.evaluate(() => { rosterState.copains = ['Max', 'Jo', 'Ali'].map(name => ({ name, present: true })); rosterRender(); });
  194 |   await openTab(page, 'Régie');
  195 |   await page.locator('#soireePanel > summary').click();
  196 |   await expect(page.locator('#soireePlayers')).toHaveValue('3');
  197 | 
  198 |   await page.getByRole('button', { name: 'Jeu suivant' }).click();
  199 |   await expect(page.locator('#liveMode')).toHaveValue('free');
  200 |   await expect(page.locator('#soireeStatus')).toContainText('Jeu n° 1 ce soir');
  201 |   const first = (await page.locator('#liveTitle').textContent()).trim();
  202 |   await expect(page.locator('#soireeStatus')).toContainText(first);
  203 |   expect((await page.locator('#liveInfo').textContent()).trim().length).toBeGreaterThan(10);
  204 | 
  205 |   const eligibleTitles = await page.evaluate(() => data.filter(g => soireeEligible(g)).map(g => displayTitle(g[0])));
  206 |   // Créations IMPRO LAB incluses (D11), dans la limite du niveau du groupe (D16).
  207 |   expect(await page.evaluate(() => data.filter(g => soireeEligible(g)).some(g => g[8] === 'creation_improlab'))).toBe(await page.evaluate(() => data.some(g => g[8] === 'creation_improlab' && withinGroupLevel(g))));
  208 |   expect(await page.evaluate(() => data.filter(g => soireeEligible(g)).every(g => ['notes_personnelles', 'creation_improlab', 'interview_alexis'].includes(g[8])))).toBe(true);
  209 |   const titles = [first];
  210 |   for (let i = 0; i < 9; i++) {
  211 |     await page.getByRole('button', { name: 'Jeu suivant' }).click();
  212 |     titles.push((await page.locator('#liveTitle').textContent()).trim());
  213 |   }
  214 |   expect(new Set(titles).size).toBe(10);
  215 |   for (const t of titles) expect(eligibleTitles).toContain(t);
  216 |   await expect(page.locator('#soireeStatus')).toContainText('Jeu n° 10 ce soir');
  217 | 
  218 |   const tooBig = library.exercices.find(e => e.eligible_generateur && e.effectif_conseille === '4–8 joueurs');
  219 |   const excluded = library.exercices.find(e => e.eligible_generateur && e.origine === 'notes_personnelles' && e.id !== tooBig?.id);
  220 |   await page.evaluate(name => writeExcluded([name]), excluded.titre);
  221 |   await page.getByRole('button', { name: 'Nouvelle soirée' }).click();
  222 |   await expect(page.locator('#soireeStatus')).toContainText('aucun jeu tiré');
  223 |   await page.locator('#soireePlayers').fill('2');
  224 |   const drawn = await page.evaluate(() => { const out = []; for (let i = 0; i < 130; i++) { soireeNext(); out.push(document.getElementById('liveTitle').textContent.trim()); } return out; });
  225 |   const [excludedTitle, tooBigTitle] = await page.evaluate(names => names.map(n => n ? displayTitle(n) : null), [excluded.titre, tooBig?.titre]);
  226 |   expect(drawn).not.toContain(excludedTitle);
  227 |   // Décision d'Alexis : le nombre de joueurs n'écarte aucun jeu. Le jeu « 4–8 joueurs » reste tirable à deux.
  228 |   // Le niveau du groupe (D16) peut l'écarter : on ne vérifie la règle du nombre de joueurs que si son niveau est admis.
  229 |   const tooBigAllowed = tooBig ? await page.evaluate(n => withinGroupLevel(data.find(g => g[0] === n)), tooBig.titre) : false;
  230 |   if (tooBigTitle && tooBigAllowed) expect(drawn).toContain(tooBigTitle);
  231 |   if (tooBigTitle && !tooBigAllowed) expect(drawn).not.toContain(tooBigTitle);
  232 | });
  233 | 
  234 | async function consigneCourte(page) {
  235 |   return page.evaluate(() => { const t = document.getElementById('liveTitle').textContent.trim(); const g = data.find(x => displayTitle(x[0]) === t); return (g[10] && g[10].consigne_courte) || g[2]; });
  236 | }
  237 | 
  238 | test('plein écran de séance : consigne en grand, chrono synchronisé, navigation, paysage', async ({ page }) => {
  239 |   await openApp(page);
  240 |   await openSeance(page);
  241 |   await page.getByRole('button', { name: 'Générer ma séance' }).click();
  242 |   await openTab(page, 'Régie');
  243 |   await page.getByRole('button', { name: 'Plein écran' }).click();
  244 |   const stage = page.locator('#stageView');
  245 |   await expect(stage).toBeVisible();
  246 |   const vp = page.viewportSize();
  247 |   const box = await stage.boundingBox();
  248 |   expect(Math.round(box.width)).toBe(vp.width);
  249 |   expect(Math.round(box.height)).toBe(vp.height);
  250 |   await expect(page.locator('#stageTitle')).toHaveText((await page.locator('#liveTitle').textContent()).trim());
  251 |   await expect(page.locator('#stageConsigne')).toHaveText(await consigneCourte(page));
  252 |   await expect(page.locator('#stageProgress')).toHaveText('Exercice 1 / 5');
  253 |   await expect(page.locator('#stageRole')).toBeHidden();
  254 |   for (const b of await stage.getByRole('button').all()) expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
  255 | 
  256 |   await stage.getByRole('button', { name: /Démarrer/ }).click();
  257 |   await expect(page.locator('#stageStart')).not.toHaveText(/Démarrer/);
  258 |   await expect(page.locator('#stageClock')).not.toHaveText('05:00', { timeout: 4000 });
  259 |   await expect(page.locator('#stageClock')).toHaveText(await page.locator('#liveClock').textContent());
  260 | 
  261 |   await stage.getByRole('button', { name: 'Exercice suivant' }).click();
  262 |   await expect(page.locator('#stageProgress')).toHaveText('Exercice 2 / 5');
  263 |   await expect(page.locator('#stageTitle')).toHaveText((await page.locator('#liveTitle').textContent()).trim());
  264 | 
> 265 |   await page.setViewportSize({ width: 844, height: 390 });
      |              ^ Error: page.setViewportSize: Protocol error (Browser.setWindowBounds): To resize minimized/maximized/fullscreen window, restore it to normal state first.
  266 |   await expect.poll(() => page.locator('.stage-body').evaluate(el => getComputedStyle(el).flexDirection)).toBe('row');
  267 |   expect(await stage.evaluate(el => el.scrollWidth <= innerWidth + 1)).toBe(true);
  268 |   await page.setViewportSize(vp);
  269 | 
  270 |   await stage.getByRole('button', { name: '✕ Quitter' }).click();
  271 |   await expect(stage).toBeHidden();
  272 |   await expect(page.locator('#live')).toBeVisible();
  273 | });
  274 | 
  275 | test('élève animateur : consigne courte en grand, pas de navigation, sortie confirmée', async ({ page }) => {
  276 |   const dialogs = [];
  277 |   await openApp(page);
  278 |   await openSeance(page);
  279 |   await page.getByRole('button', { name: 'Générer ma séance' }).click();
  280 |   await openTab(page, 'Régie');
  281 |   await page.getByRole('button', { name: 'Élève animateur' }).click();
  282 |   const stage = page.locator('#stageView');
  283 |   await expect(stage).toBeVisible();
  284 |   await expect(page.locator('#stageRole')).toHaveText('À toi de mener l’échauffement !');
  285 |   await expect(page.locator('#stageConsigne')).toHaveText(await consigneCourte(page));
  286 |   await expect(page.locator('#stagePrev')).toBeHidden();
  287 |   await expect(page.locator('#stageNext')).toBeHidden();
  288 |   await expect(stage.getByRole('button', { name: /Démarrer/ })).toBeVisible();
  289 | 
  290 |   page.once('dialog', d => { dialogs.push(d.message()); d.dismiss(); });
  291 |   await stage.getByRole('button', { name: '✕ Quitter' }).click();
  292 |   await expect(stage).toBeVisible();
  293 |   page.once('dialog', d => { dialogs.push(d.message()); d.accept(); });
  294 |   await stage.getByRole('button', { name: '✕ Quitter' }).click();
  295 |   await expect(stage).toBeHidden();
  296 |   expect(dialogs).toEqual(['Reprendre la main sur la Régie ?', 'Reprendre la main sur la Régie ?']);
  297 | });
  298 | 
  299 | test('favoris par groupe : un favori du Club n’apparaît pas chez les Copains, et revient avec le Club', async ({ page }) => {
  300 |   await openApp(page);
  301 |   await openTab(page, 'Bibliothèque');
  302 |   await expect(page.locator('#favoritesGroup')).toHaveText('(groupe Club collège)');
  303 |   const first = page.locator('#games .card').first();
  304 |   const title = (await first.locator('h3').first().textContent()).trim();
  305 |   await first.getByRole('button', { name: /Ajouter aux favoris/ }).click();
  306 |   await page.evaluate(() => { const d = document.querySelector('#filterFold'); if (d) d.open = true; }); await page.locator('#favoritesOnly').check();
  307 |   await expect(page.locator('#games .card')).toHaveCount(1);
  308 | 
  309 |   await openSeance(page);
  310 |   await page.locator('#groupProfile').selectOption('copains');
  311 |   await openTab(page, 'Bibliothèque');
  312 |   await expect(page.locator('#favoritesGroup')).toHaveText('(groupe Copains)');
  313 |   await expect(page.locator('#games .card')).toHaveCount(0);
  314 | 
  315 |   await openSeance(page);
  316 |   await page.locator('#groupProfile').selectOption('college');
  317 |   await openTab(page, 'Bibliothèque');
  318 |   await expect(page.locator('#games .card')).toHaveCount(1);
  319 |   await expect(page.locator('#games .card h3').first()).toHaveText(title);
  320 | });
  321 | 
  322 | test('contraintes de main en main : tirages cochés en plein écran, « Suivant » relance', async ({ page }) => {
  323 |   await openApp(page);
  324 |   await openTab(page, 'Régie');
  325 |   await page.locator('#live .regie-draw > summary').click();
  326 |   // Rien n'est coché au départ (D35) : on coche trois catégories.
  327 |   await page.evaluate(() => { for (const k of ['Lieu', 'Émotion', 'Mot']) drawToggle(Object.keys(DRAW_DEFAULTS).indexOf(k), true); });
  328 |   await page.getByRole('button', { name: /de main en main/ }).click();
  329 |   const view = page.locator('#passView');
  330 |   await expect(view).toBeVisible();
  331 |   const enabled = await page.evaluate(() => Object.keys(DRAW_DEFAULTS).filter(k => drawEnabled[k] !== false).length);
  332 |   await expect(page.locator('#passList .pass-item')).toHaveCount(enabled);
  333 |   const before = await page.locator('#passList .pass-val').allTextContents();
  334 |   let changed = false;
  335 |   for (let i = 0; i < 5 && !changed; i++) {
  336 |     await view.getByRole('button', { name: /Suivant/ }).click();
  337 |     changed = (await page.locator('#passList .pass-val').allTextContents()).some((v, j) => v !== before[j]);
  338 |   }
  339 |   expect(changed).toBe(true);
  340 |   const nextBox = await view.getByRole('button', { name: /Suivant/ }).boundingBox();
  341 |   expect(nextBox.height).toBeGreaterThanOrEqual(64);
  342 |   await view.getByRole('button', { name: '✕ Quitter' }).click();
  343 |   await expect(view).toBeHidden();
  344 | });
  345 | 
  346 | test('fil rouge : la séance suivante suit les priorités du trimestre et varie d’après la dernière séance', async ({ page }) => {
  347 |   page.on('dialog', d => d.accept());
  348 |   await openApp(page);
  349 |   await openSeance(page);
  350 |   await page.locator('#filRouge > summary').click();
  351 |   await page.locator('#filTrimester').selectOption('0');
  352 |   await expect(page.locator('#filFocus')).toHaveText('1er trimestre : Écoute, Énergie');
  353 |   await page.getByRole('button', { name: /Proposer la séance suivante/ }).click();
  354 |   await expect(page.locator('#plan>.card:not(.session-objective)')).toHaveCount(5);
  355 |   const values = await page.evaluate(() => SLIDER_GROUPS.map((g, i) => [g.name, Number(document.getElementById('dynamic' + i).value)]));
  356 |   for (const [name, v] of values) expect(v).toBe(['Écoute', 'Énergie'].includes(name) ? (v === 70 ? 70 : 90) : 30);
  357 |   await expect(page.locator('#filStatus')).toContainText('séance n° 1 pour Club collège');
  358 | 
  359 |   await page.getByRole('button', { name: 'Enregistrer la séance', exact: true }).click();
  360 |   await page.getByRole('button', { name: /Proposer la séance suivante/ }).click();
  361 |   await expect(page.locator('#filStatus')).toContainText('séance n° 2');
  362 | 
  363 |   await page.locator('#filRouge .fil-edit > summary').click();
  364 |   await page.locator('#filEditor fieldset').nth(1).getByLabel('Imaginaire').check();
  365 |   await page.locator('#filTrimester').selectOption('1');
```