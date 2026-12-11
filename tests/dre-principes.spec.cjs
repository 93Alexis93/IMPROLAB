'use strict';

const { test, expect } = require('@playwright/test');
const { openApp, openTab, library } = require('./helpers.cjs');

// 06/12 : la méthode DRE dans les principes de jeu, bouton « Mes notes personnelles », variante visible sur la carte.
const DRE = /Le game dans le jeu\s*:\s*la méthode DRE/;
const IAO = 'Iya ! L’énergie passe, les règles s’empilent';

async function openPrinciples(page) {
  await openTab(page, 'Principes et conseils');
  await page.locator('#principesHome .principes-entry').nth(0).click();
  await expect(page.locator('#principesContent .principle-card').first()).toBeVisible();
}

test('données : DRE ajoutée en fin de principes-impro.json, texte identique à la note d’Alexis', () => {
  const coach = require('../principes-impro.json').principes;
  expect(coach).toHaveLength(15);
  const p = coach.find(x => x.id === 14);
  const note = library.principes_improvisation.find(n => DRE.test(n.titre));
  expect(p.id).toBe(14);
  expect(p.titre).toBe(note.titre);
  expect(p.formulation_originale).toBe(note.texte_original);
  expect(p.niveau_difficulte).toBe('Pro');
  expect(p.principe).toContain('La méthode DRE en donne trois familles');
  expect(p.exemple).toContain('sortir d’une pièce');
  expect(p.conseils).toBeUndefined();
});

test('Principes : carte DRE dans la liste, niveau Pro, sans conseils vides', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openApp(page);
  await openPrinciples(page);
  const card = page.locator('#principesContent .principle-card', { has: page.locator('.principle-title', { hasText: DRE }) });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText('La méthode DRE en donne trois familles');
  await expect(card).toContainText('pétanque');
  await expect(card.locator('.principle-level')).toHaveText('Pro');
  await expect(card.locator('.principle-example')).toContainText('sortir d’une pièce');
  await expect(card.locator('.principle-advice-group')).toHaveCount(0);
  await expect(card.locator('.principle-draft')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('Principes : le bouton du haut ouvre les notes personnelles, les plus récentes d’abord', async ({ page }) => {
  await openApp(page);
  await openPrinciples(page);
  const n = library.principes_improvisation.length;
  const button = page.locator('#principesContent .principes-notes-jump');
  await expect(button).toHaveText(`📝 Mes notes personnelles (${n})`);
  const box = await button.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  const firstCard = await page.locator('#principesContent .principle-card').first().boundingBox();
  expect(box.y).toBeLessThan(firstCard.y);
  const fold = page.locator('#personalNotes');
  await expect(fold).not.toHaveAttribute('open', '');
  await button.click();
  await expect(fold).toHaveAttribute('open', '');
  const first = fold.locator('article[data-note-principe]').first();
  await expect(first).toBeInViewport();
  await expect(first.locator('h3')).toHaveText(DRE);
  await expect(first).toHaveAttribute('data-note-principe', String(n - 1));
});

test('Bibliothèque : la carte IAO montre « 🔀 Variante : Avec du game » sans ouvrir la fiche', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'Bibliothèque');
  await page.locator('#search').fill('IAO');
  const card = page.locator('#games .card', { hasText: IAO }).first();
  const badge = card.locator('.exercise-variant-names');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText('🔀 Variante : Avec du game');
  await page.locator('#search').fill('Le jeu des chaises');
  await expect(page.locator('#games .card', { hasText: 'Le jeu des chaises' }).first().locator('.exercise-variant-names')).toHaveCount(0);
  await page.locator('#search').fill('');
  // 2-9 (IAO), 2-6 (variante du 02/12) et 3-23 (positions sur scène, 09/12).
  await expect(page.locator('#games .exercise-variant-names')).toHaveCount(3);
});

test('Principes : la recherche « game » trouve la méthode DRE', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'Principes et conseils');
  await page.locator('#principesSearch').fill('game');
  await expect(page.locator('#principesSearchCount')).toContainText('résultat');
  const match = page.locator('#principesSearchResults .search-match', { hasText: DRE });
  await expect(match).toHaveCount(1);
  await expect(match).toContainText('Principe · Pro');
});

test('loupe : un appui sur la méthode DRE ouvre Principes avec 1 résultat', async ({ page }) => {
  await openApp(page);
  await page.locator('.ap-loupe').click();
  await page.locator('#apChercheChamp').fill('game');
  await page.locator('.ap-cherche-item', { hasText: DRE }).first().click();
  await expect(page.locator('#principesSearchCount')).toHaveText(/^1 résultat pour/);
  await expect(page.locator('#principesSearchResults .search-match', { hasText: DRE })).toHaveCount(1);
});

test('loupe : atteignable après une recherche et un défilement, dans l’en-tête (D60)', async ({ page }) => {
  await openApp(page);
  await page.locator('.ap-loupe').click();
  await page.locator('#apChercheChamp').fill('chaises');
  await page.locator('.ap-cherche-item', { hasText: 'Le jeu des chaises' }).first().click();
  await expect(page.locator('#apCherche')).toBeHidden();
  expect(await page.evaluate(() => document.body.classList.contains('ap-cherche-ouverte'))).toBe(false);
  expect(await page.evaluate(() => document.activeElement && document.activeElement.id)).not.toBe('apChercheChamp');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  // D60 : la loupe est posée dans l'en-tête et défile avec lui ; on la retrouve en remontant.
  await page.evaluate(() => window.scrollTo(0, 0));
  const loupe = page.locator('.ap-loupe');
  await expect(loupe).toBeInViewport();
  const box = await loupe.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.height).toBeGreaterThanOrEqual(44);
  await loupe.click();
  await expect(page.locator('#apChercheChamp')).toBeVisible();
});

// 07/12 : principe « L’enjeu interne et l’enjeu externe », rédigé d’après les mots d’Alexis, à valider.
test('Principes : carte « L’enjeu interne et l’enjeu externe », niveau Pro, marquée à relire', async ({ page }) => {
  const p = require('../principes-impro.json').principes.find(x => x.id === 15);
  expect(p.titre).toBe('L’enjeu interne et l’enjeu externe');
  expect(p.statut).not.toBe('validé');
  expect(p.formulation_originale).toContain('météorite');
  await openApp(page);
  await openPrinciples(page);
  const card = page.locator('#principesContent .principle-card', { has: page.locator('.principle-title', { hasText: 'L’enjeu interne et l’enjeu externe' }) });
  await expect(card).toHaveCount(1);
  await expect(card.locator('.principle-level')).toHaveText('Pro');
  await expect(card.locator('.principle-draft')).toHaveCount(1);
  await expect(card).toContainText('celui que le public préfère');
  // Aussi trouvée par la recherche des principes.
  await page.evaluate(() => { tab('principes'); });
  await page.locator('#principesSearch').fill('enjeu interne');
  await expect(page.locator('#principesSearchResults')).toContainText('L’enjeu interne et l’enjeu externe');
});
