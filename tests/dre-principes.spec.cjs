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
  expect(coach).toHaveLength(14);
  const p = coach[13];
  const note = library.principes_improvisation.find(n => DRE.test(n.titre));
  expect(p.id).toBe(14);
  expect(p.titre).toBe(note.titre);
  expect(p.formulation_originale).toBe(note.texte_original);
  expect(p.principe).toBe(note.detail);
  expect(p.conseils).toBeUndefined();
  expect(p.exemple).toBeUndefined();
});

test('Principes : carte DRE dans la liste, sans niveau ni conseils vides', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openApp(page);
  await openPrinciples(page);
  const card = page.locator('#principesContent .principle-card', { has: page.locator('.principle-title', { hasText: DRE }) });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText('D comme déclenchement, R comme règlement, E comme empêchement');
  await expect(card).toContainText('pétanque');
  await expect(card.locator('.principle-level')).toHaveCount(0);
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
  await expect(page.locator('#games .exercise-variant-names')).toHaveCount(1);
});
