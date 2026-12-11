'use strict';

const { test, expect } = require('@playwright/test');
const { openApp, openTab, openSeance, library } = require('./helpers.cjs');

// Séance du 09/12 avec Tim : 3-23 « Les positions sur scène » (avec schéma) et 3-24 « Le lieu à deviner ».
const POSITIONS = 'Les positions sur scène';
const LIEU = 'Le lieu à deviner';
const schemas = require('../schemas.json');

test('données : 3-23 et 3-24 ajoutées en fin de liste, 3-9 intacte', () => {
  const byId = Object.fromEntries(library.exercices.map(e => [e.id, e]));
  expect(library.exercices.slice(-2).map(e => e.id)).toEqual(['3-23', '3-24']);
  const p = byId['3-23'];
  expect(p.titre).toBe(POSITIONS);
  expect(p.objectif_pedagogique).toBe('Corps');
  expect(p.categories_secondaires).toEqual(['Scène', 'Écoute']);
  expect(p.niveau).toBe('★★');
  expect(p.effectif_conseille).toBe('3 comédiens, puis 4');
  expect(p.texte_original).toContain('une case (A à F) et une orientation (N, S, E, O)');
  expect(p.variantes).toHaveLength(1);
  expect(p.variantes[0].texte_original).toContain('pendant un silence, sans couper la scène');
  const l = byId['3-24'];
  expect(l.titre).toBe(LIEU);
  expect(l.objectif_pedagogique).toBe('Écoute');
  expect(l.categories_secondaires).toEqual(['Corps']);
  expect(l.texte_original).toBe('Une personne sort. Les autres jouent un lieu (un marché par exemple). Elle revient et doit le trouver en décrivant ce que chacun fait.');
  for (const e of [p, l]) {
    expect(e.section).toBe('Saison 3');
    expect(library.categories_pedagogiques).toContain(e.objectif_pedagogique);
    expect(e.origine).toBe('notes_personnelles');
    expect(e.contact_physique).toBe('aucun');
    expect(e.conseils_animation.statut).toContain('à valider par Alexis');
    expect(e.accompagnement_pedagogique.statut).toContain('à valider par Alexis');
  }
  expect(byId['3-9'].titre).toBe('Action puis réplique');
  expect(schemas.fiches['3-23'].type).toBe('stage-grid-levels');
  expect(schemas.fiches['3-24']).toBeUndefined();
});

async function openPositions(page) {
  await openApp(page);
  await openTab(page, 'Bibliothèque');
  await page.locator('#search').fill(POSITIONS);
  const card = page.locator('#games .card', { hasText: POSITIONS }).first();
  await expect(card).toBeVisible();
  await card.locator('details.fiche-more > summary').click();
  return card;
}

test('Bibliothèque : le schéma de 3-23 montre les six cases, les orientations et les étages, en grand sur iPhone', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const card = await openPositions(page);
  await expect(card.locator('.exercise-variant-names')).toHaveText('🔀 Variante : Une position à justifier');
  const figure = card.locator('figure.exercise-schema.exercise-schema--wide');
  await expect(figure).toBeVisible();
  const svg = figure.locator('svg');
  await expect(svg).toHaveAttribute('viewBox', '0 0 320 262');
  const texts = await svg.locator('text').allTextContents();
  for (const t of ['A', 'B', 'C', 'D', 'E', 'F', 'N', 'S', 'O', 'FOND', 'PUBLIC', 'Étages', '1', '0', '−1', '−2', '−3', 'debout', 'allongé', 'assis par terre', 'assis sur une chaise ou accroupi', 'au-dessus de debout']) expect(texts).toContain(t);
  // Lisible sur iPhone : le schéma prend presque toute la largeur de la carte, la légende passe dessous.
  const box = await svg.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(280);
  const cap = await figure.locator('figcaption').boundingBox();
  expect(cap.y).toBeGreaterThan(box.y + box.height - 1);
  // Les autres schémas gardent leur petite taille.
  await page.locator('#search').fill('');
  expect(await page.locator('#games figure.exercise-schema:not(.exercise-schema--wide)').count()).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('schéma de 3-23 : contrasté en thème sombre et à l’impression', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const card = await openPositions(page);
  const svg = card.locator('figure.exercise-schema--wide svg');
  const lum = c => { const [r, g, b] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const dark = await svg.evaluate(el => getComputedStyle(el).color);
  expect(lum(dark)).toBeGreaterThan(0.6);
  await page.emulateMedia({ colorScheme: 'light', media: 'print' });
  const printed = await svg.evaluate(el => ({ color: getComputedStyle(el).color, width: el.getBoundingClientRect().width }));
  expect(lum(printed.color)).toBeLessThan(0.2);
  expect(printed.width).toBeGreaterThan(200);
});

test('3-24 s’affiche, sans schéma ; les deux fiches s’ajoutent à une séance', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openApp(page);
  await openTab(page, 'Bibliothèque');
  await page.locator('#search').fill(LIEU);
  const card = page.locator('#games .card', { hasText: LIEU }).first();
  await card.locator('details.fiche-more > summary').click();
  await expect(card).toContainText('en décrivant ce que chacun fait');
  await expect(card.locator('figure.exercise-schema')).toHaveCount(0);
  await openSeance(page);
  await page.evaluate(() => { document.querySelector('#seance details.add-exercise').open = true; });
  for (const titre of [POSITIONS, LIEU]) {
    const value = await page.locator('#manualGame option', { hasText: titre }).first().getAttribute('value');
    await page.locator('#manualGame').selectOption(value);
    await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await expect(page.locator('#plan')).toContainText(titre);
  }
  const html = await page.evaluate(t => coachDetailsHtml(t), POSITIONS);
  expect(html).toContain('exercise-schema--wide');
  expect(html).toContain('🔀 Variante « Une position à justifier »');
  expect(errors).toEqual([]);
});
