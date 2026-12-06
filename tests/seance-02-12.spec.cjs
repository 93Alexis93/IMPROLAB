'use strict';

const { test, expect } = require('@playwright/test');
const { openApp, openTab, openSeance, library } = require('./helpers.cjs');

// Séance du 02/12 : exercices 3-21 et 3-22, variante « Avec du game » sur 2-6.
const MIME = 'Tu fais quoi ? Surtout pas ça !';
const NOUVELLES = [
  { id: '3-21', titre: 'L’un joue tous les personnages', extrait: 'la mère qui organise Noël', niveau: '★★★', niveauFiltre: '3', secondaires: ['Corps'] },
  { id: '3-22', titre: 'Du game dans une impro', extrait: 'triples saltos', niveau: '★★', niveauFiltre: '2', secondaires: ['Imaginaire'] }
];

test('données : 3-21 et 3-22 en Saison 3, Scène ; astuces sur 3-21, méthode DRE sur 3-22 ; variante posée sur 2-6', () => {
  const byId = Object.fromEntries(library.exercices.map(e => [e.id, e]));
  for (const { id, titre, niveau, secondaires } of NOUVELLES) {
    const e = byId[id];
    expect(e.titre).toBe(titre);
    expect(e.section).toBe('Saison 3');
    expect(e.objectif_pedagogique).toBe('Scène');
    expect(library.categories_pedagogiques).toContain(e.objectif_pedagogique);
    expect(e.categories_secondaires).toEqual(secondaires);
    expect(e.origine).toBe('notes_personnelles');
    expect(e.statut).toBe('clarifié');
    expect(e.qualite_fiche).toBe('clarifiée');
    expect(e.contact_physique).toBe('aucun');
    expect(e.effectif_conseille).toBe('2 joueurs');
    expect(e.niveau).toBe(niveau);
    expect(e.duree_minutes).toBe(8);
    expect(e.conseils_animation.statut).toContain('à valider par Alexis');
    expect(e.accompagnement_pedagogique.statut).toContain('à valider par Alexis');
  }
  expect(byId['3-21'].astuces).toHaveLength(3);
  expect('astuces' in byId['3-22']).toBe(false);
  expect('principes_travailles' in byId['3-21']).toBe(false);
  expect(byId['3-22'].principes_travailles).toEqual(byId['3-20'].principes_travailles);
  expect(byId['3-22'].regle_clarifiee).toContain('dans la merde');
  const mime = byId['2-6'];
  expect(mime.variantes).toEqual([{ nom: 'Avec du game', texte_original: 'Variante avec du game : le mime que tu donnes à faire à l’autre doit être particulièrement difficile. Par exemple, cirer ses échasses au lieu de cirer ses chaussures.', origine: 'notes_personnelles' }]);
});

test('Bibliothèque : 3-21 et 3-22 s’affichent, se cherchent et passent les filtres', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openApp(page);
  await openTab(page, 'Bibliothèque');
  const search = page.locator('#search');
  const openFilters = () => page.evaluate(() => { const d = document.querySelector('#filterFold'); if (d) d.open = true; });
  for (const { titre, extrait, niveauFiltre } of NOUVELLES) {
    await search.fill(titre);
    const card = page.locator('#games .card', { hasText: titre }).first();
    await expect(card).toBeVisible();
    await card.locator('details.fiche-more > summary').click();
    await expect(card).toContainText(extrait);
    // Recherche dans le texte de la règle.
    await search.fill(extrait);
    await expect(page.locator('#games .card', { hasText: titre })).toHaveCount(1);
    await search.fill(titre);
    await openFilters();
    await page.locator('#categoryFilter').selectOption('Scène');
    await page.locator('#levelFilter').selectOption(niveauFiltre);
    await page.locator('#contactFilter').selectOption('aucun');
    await expect(page.locator('#games .card', { hasText: titre })).toHaveCount(1);
    // Aucun usage décidé : la fiche sort quand on filtre sur un usage, revient sans filtre.
    const usage = await page.locator('#usageFilter option').nth(1).getAttribute('value');
    await page.locator('#usageFilter').selectOption(usage);
    await expect(page.locator('#games .card', { hasText: titre })).toHaveCount(0);
    await page.locator('#usageFilter').selectOption('');
    await page.locator('#categoryFilter').selectOption('Énergie');
    await expect(page.locator('#games .card', { hasText: titre })).toHaveCount(0);
    for (const id of ['#categoryFilter', '#levelFilter', '#contactFilter']) await page.locator(id).selectOption('');
  }
  expect(errors).toEqual([]);
});

test('Bibliothèque et séance : 2-6 montre la variante « Avec du game »', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'Bibliothèque');
  await page.locator('#search').fill('Qu’est-ce que tu fais');
  const card = page.locator('#games .card', { hasText: MIME }).first();
  await expect(card.locator('.exercise-variant-names')).toHaveText('🔀 Variante : Avec du game');
  await card.locator('details.fiche-more > summary').click();
  await expect(card.locator('.exercise-variant')).toContainText('Variante « Avec du game » :');
  await expect(card.locator('.exercise-variant')).toContainText('cirer ses échasses');
  await openSeance(page);
  const html = await page.evaluate(t => coachDetailsHtml(t), MIME);
  expect(html).toContain('🔀 Variante « Avec du game »');
  expect(html).toContain('cirer ses échasses');
});

test('séance : 3-21 et 3-22 s’ajoutent à la main', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await openApp(page);
  await openSeance(page);
  await page.evaluate(() => { document.querySelector('#seance details.add-exercise').open = true; });
  for (const { titre } of NOUVELLES) {
    const value = await page.locator('#manualGame option', { hasText: titre }).first().getAttribute('value');
    await page.locator('#manualGame').selectOption(value);
    await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
    await expect(page.locator('#plan')).toContainText(titre);
  }
  expect(errors).toEqual([]);
});

test('astuces : visibles dans la fiche de 3-21 (Bibliothèque et séance), absentes ailleurs', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'Bibliothèque');
  await page.locator('#search').fill('L’un joue tous les personnages');
  const card = page.locator('#games .card', { hasText: 'L’un joue tous les personnages' }).first();
  await card.locator('details.fiche-more > summary').click();
  await expect(card.locator('.exercise-tips li')).toHaveCount(3);
  await expect(card.locator('.exercise-tips')).toContainText('endroit précis de la scène');
  await page.locator('#search').fill('Du game dans une impro');
  const other = page.locator('#games .card', { hasText: 'Du game dans une impro' }).first();
  await other.locator('details.fiche-more > summary').click();
  await expect(other.locator('.exercise-tips')).toHaveCount(0);
  await openSeance(page);
  const html = await page.evaluate(() => coachDetailsHtml('L’un joue tous les personnages'));
  expect(html).toContain('💡 Astuces');
  expect(html).toContain('une voix particulière');
  expect(await page.evaluate(() => coachDetailsHtml('Du game dans une impro'))).not.toContain('💡 Astuces');
});

test('principe : 3-22 apparaît sous la méthode DRE et dans le filtre « Principe »', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'Bibliothèque');
  await page.evaluate(() => { const d = document.querySelector('#filterFold'); if (d) d.open = true; });
  const value = await page.locator('#principleFilter option', { hasText: 'DRE' }).first().getAttribute('value');
  await page.locator('#principleFilter').selectOption(value);
  await expect(page.locator('#games .card', { hasText: 'Du game dans une impro' })).toHaveCount(1);
  await expect(page.locator('#games .card', { hasText: 'L’expert et ses fans' })).toHaveCount(1);
});
