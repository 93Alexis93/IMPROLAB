'use strict';
// D60 : lots 1 à 3 de la revue du 11 décembre 2026 — barre du bas, loupe dans l'en-tête, Préparer raccourci, Régie allégée.
const { test, expect } = require('@playwright/test');
const { openApp, openTab } = require('./helpers.cjs');

const NAV = 'nav[aria-label="Navigation principale"]';
const ECRANS = ['home', 'seance', 'jeux', 'live', 'random', 'groupes', 'historique', 'principes', 'spectacle', 'solo', 'cahier'];

test('barre du bas : Accueil, Préparer, Bibliothèque, Régie, Plus ; Exercice aléatoire dans « Plus »', async ({ page }) => {
  await openApp(page);
  const items = page.locator(`${NAV} > button, ${NAV} > details > summary`);
  // « Biblio\u00adthèque » porte une césure conditionnelle : elle se coupe au lieu de déborder si la police est large.
  await expect(items).toHaveText([/Accueil/, /Préparer/, /Biblio\u00ad?thèque/, /Régie/, /Plus/]);
  await page.locator(`${NAV} > button[aria-label="Bibliothèque"]`).click();
  await expect(page.locator('#jeux')).toBeVisible();
  await expect(page.locator(`${NAV} > button[aria-label="Bibliothèque"]`)).toHaveAttribute('aria-current', 'page');
  await expect(page.locator(`${NAV} .more-navigation-menu button`, { hasText: 'Exercice aléatoire' })).toHaveCount(1);
  // Aucun libellé ne déborde de son onglet, même à 320 px de large (premier iPhone SE), où « Bibliothèque » s'affiche « Biblio ».
  for (const w of [320, 375, 390]) {
    await page.setViewportSize({ width: w, height: 667 });
    const deborde = await page.evaluate(nav => [...document.querySelectorAll(nav + ' > button, ' + nav + ' > details > summary')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.innerText), NAV);
    expect(deborde, w + ' px').toEqual([]);
  }
  // « Au hasard » en tête de la Bibliothèque : ouvre l'Exercice aléatoire avec un tirage fait.
  const hasard = page.getByRole('button', { name: '🎲 Au hasard' });
  expect((await hasard.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await hasard.click();
  await expect(page.locator('#random')).toBeVisible();
  await expect(page.locator('#randomExerciseUse')).toBeVisible();
});

for (const [nom, w, h] of [['iPhone SE', 375, 667], ['iPhone 13', 390, 844]]) {
  test(`loupe (${nom}) : dans l'en-tête, elle ne recouvre jamais le contenu en défilant`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openApp(page);
    await page.evaluate(() => { tab('seance'); generate(); });
    for (const id of ECRANS) {
      await page.evaluate(i => tab(i), id);
      for (const y of [0, 300, 900]) {
        await page.evaluate(v => scrollTo(0, v), y);
        const touches = await page.evaluate(() => {
          const l = document.querySelector('.ap-loupe'); const r = l.getBoundingClientRect();
          const s = [...document.querySelectorAll('main>section')].find(x => !x.hidden);
          return [...s.querySelectorAll('h2,h3,p,label,summary,button,input,select')].filter(e => {
            const q = e.getBoundingClientRect();
            return q.width && q.right > r.left + 2 && q.left < r.right - 2 && q.bottom > r.top + 2 && q.top < r.bottom - 2;
          }).map(e => e.textContent.trim().slice(0, 30));
        });
        expect(touches, id + ' à ' + y + ' px').toEqual([]);
      }
    }
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator('.ap-loupe')).toBeInViewport();
  });

  test(`Préparer (${nom}) : groupe, durée et « Générer » visibles sans défiler ; une séance prête s'ouvre directement`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openApp(page);
    await openTab(page, 'Préparer');
    const nav = await page.locator(NAV).boundingBox();
    for (const sel of ['#groupProfile', '#guidedDuration', '#prepFold button.btn-primary[onclick="generate()"]']) {
      const b = await page.locator(sel).boundingBox();
      expect(b.y + b.height, sel).toBeLessThanOrEqual(nav.y);
    }
    await expect(page.locator('#prepFold')).toHaveAttribute('open', '');
    await expect(page.locator('#prepFold .prep-fold-titre')).toHaveText('Groupe et durée');
    await page.getByRole('button', { name: 'Générer ma séance' }).click();
    // On revient sur Préparer : la séance prête est en haut, la préparation est repliée.
    await openTab(page, 'Accueil');
    await openTab(page, 'Préparer');
    await expect(page.locator('#prepFold')).not.toHaveAttribute('open', '');
    await expect(page.locator('#prepFold .prep-fold-titre')).toHaveText('Préparer une autre séance');
    await expect(page.locator('#prepFoldInfo')).toHaveText('· Club collège · 55 min');
    const resume = await page.locator('#planSummary').boundingBox();
    expect(resume.y + resume.height).toBeLessThanOrEqual(nav.y);
    const debut = await page.locator('#plan>.card').first().boundingBox();
    expect(debut.y).toBeLessThan(nav.y - 60);
    // Le repli se rouvre d'un toucher, rien n'a disparu.
    await page.locator('#prepFold > summary').click();
    await expect(page.locator('#groupProfile')).toBeVisible();
    await expect(page.locator('#filRouge')).toBeVisible();
    await expect(page.locator('#seance details.advanced-dynamics')).toBeVisible();
  });
}

test('Régie : au démarrage du chrono, seuls le chrono et l’exercice en cours restent ouverts', async ({ page }) => {
  await openApp(page);
  await page.evaluate(() => { tab('seance'); generate(); });
  await openTab(page, 'Régie');
  await expect(page.getByRole('button', { name: '↺ Zéro' })).toBeVisible();
  // On ouvre des volets avant de lancer.
  await page.evaluate(() => document.querySelectorAll('#live details').forEach(d => { d.open = true; }));
  await page.locator('#liveStart').click();
  const ouverts = await page.evaluate(() => [...document.querySelectorAll('#live details[open]')].map(d => d.querySelector('summary')?.textContent.trim()));
  expect(ouverts).toEqual([expect.stringContaining('Exercice en cours')]);
  await expect(page.locator('#liveTitle')).toBeVisible();
  await expect(page.locator('#liveVoteUp')).toBeVisible();
  await expect(page.locator('#liveNoteInput')).toBeHidden();
  // Tout se rouvre d'un toucher.
  await page.locator('#live .live-note-fold > summary').click();
  await expect(page.locator('#liveNoteInput')).toBeVisible();
  await page.locator('#liveStart').click();
});
