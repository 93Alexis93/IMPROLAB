'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { openApp, openTab, waitForReady, importBackup } = require('./helpers.cjs');

// D61 : lot 4 (écran « À relire ») et lot 6 (aperçu avant de restaurer, passage sur un autre appareil).
const ROOT = path.join(__dirname, '..');
const lib = JSON.parse(fs.readFileSync(path.join(ROOT, 'library.json'), 'utf8'));
const solo = JSON.parse(fs.readFileSync(path.join(ROOT, 'solo-mots.json'), 'utf8'));

test('À relire : dans « Plus », tous les points en attente, avec leur contenu réel', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'À relire');
  const app = page.locator('#relireApp');
  await expect(app.locator('.relire-item').first()).toBeVisible();
  const nbSolo = Object.values(solo.listes).filter(l => Array.isArray(l) && l.length).length;
  const nbCreations = lib.exercices.filter(e => /à tester/i.test(e.statut)).length;
  const attendu = 5 + 1 + 1 + 4 + nbSolo + 1 + nbCreations;
  await expect(app.locator('.relire-item')).toHaveCount(attendu);
  await expect(app.locator('.relire-compte')).toHaveText(`0 sur ${attendu} relus`);
  await expect(app.locator('.relire-item[data-id="defis-ecoute"] h4')).toHaveText('Écoute (16 défis)');
  // Doublons : entrées présentes à la fois dans le cahier et dans les listes du code.
  await expect(app.locator('.relire-item[data-id="tirages-doublons"] h4')).toContainText('38 entrées');
  await expect(app.locator('.relire-item[data-id="titres-espace"]')).toContainText('1-21 · Abécédaire');
  await expect(app.locator('.relire-item[data-id="principe-15"] h4')).toHaveText('L’enjeu interne et l’enjeu externe');
  await expect(app.locator('.relire-item[data-id="creation-3-6"]')).toBeVisible();
  // Les phrases « Avec ce groupe » affichées sont bien celles de la fiche coach.
  const source = fs.readFileSync(path.join(ROOT, 'js/15-seance-plus.js'), 'utf8');
  for (const morceau of ['montre-le une fois avec deux volontaires avant de lancer tout le monde.', ' : rappelle la règle en une phrase et lance vite.', ' : tu peux viser la version plus difficile.', ' : commence par la version facile et coupe tôt si ça ne prend pas.']) {
    expect(source).toContain(morceau);
    await expect(app.locator('.relire-citation', { hasText: morceau.trim() })).toHaveCount(1);
  }
  // Rien ne déborde, même sur un petit écran.
  for (const w of [320, 375]) {
    await page.setViewportSize({ width: w, height: 667 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), w + ' px').toBe(true);
  }
});

test('À relire : OK, À corriger avec une note, gardés après rechargement, filtre et retours à envoyer', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'À relire');
  const app = page.locator('#relireApp');
  await expect(app.locator('.relire-item').first()).toBeVisible();
  const total = await app.locator('.relire-item').count();
  const ecoute = app.locator('.relire-item[data-id="defis-ecoute"]');
  await ecoute.getByRole('button', { name: '✓ OK' }).click();
  await expect(ecoute.getByRole('button', { name: '✓ OK' })).toHaveAttribute('aria-pressed', 'true');
  const audace = app.locator('.relire-item[data-id="defis-audace"]');
  await expect(audace.locator('textarea')).toBeHidden();
  await audace.getByRole('button', { name: '✎ À corriger' }).click();
  await expect(audace.locator('textarea')).toBeFocused();
  await audace.locator('textarea').fill('« Un petit risque » va plutôt dans Écoute.');
  await expect(app.locator('.relire-compte')).toHaveText(`2 sur ${total} relus · 1 à corriger`);

  await page.reload();
  await waitForReady(page);
  await openTab(page, 'À relire');
  await expect(app.locator('.relire-compte')).toHaveText(`2 sur ${total} relus · 1 à corriger`);
  await expect(audace.locator('textarea')).toHaveValue('« Un petit risque » va plutôt dans Écoute.');

  await app.getByRole('button', { name: 'À corriger', exact: true }).click();
  await expect(app.locator('.relire-item')).toHaveCount(1);
  await app.getByRole('button', { name: 'Reste à relire' }).click();
  await expect(app.locator('.relire-item')).toHaveCount(total - 2);
  await app.getByRole('button', { name: 'Tout', exact: true }).click();
  // Un deuxième toucher sur « OK » annule le choix.
  await ecoute.getByRole('button', { name: '✓ OK' }).click();
  await expect(ecoute.getByRole('button', { name: '✓ OK' })).toHaveAttribute('aria-pressed', 'false');

  // « Envoyer mes retours » : sans partage ni presse-papiers, le texte s'affiche à copier.
  await page.evaluate(() => { navigator.share = undefined; Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }); });
  await app.getByRole('button', { name: '📤 Envoyer mes retours' }).click();
  const texte = app.locator('#relireTexte');
  await expect(texte).toBeVisible();
  await expect(texte).toHaveValue(/À corriger :\n- \[defis-audace\] Audace \(5 défis\) : « Un petit risque » va plutôt dans Écoute\./);
  // Les choix font partie de « Tout sauvegarder ».
  expect(await page.evaluate(() => Object.keys(backupPayload().data))).toContain('impro-relire-v1');
});

test('restaurer : aperçu du fichier à côté de l’appareil, « Annuler » ne touche à rien, « Remplacer » restaure', async ({ page }) => {
  await openApp(page);
  const seance = n => ({ date: '2026-12-0' + n + 'T10:00:00.000Z', groupe: 'Club collège', html: '<div class="card"><h3>Jeu ' + n + '</h3></div>' });
  await page.evaluate(h => { localStorage.setItem('impro-history', JSON.stringify(h)); localStorage.setItem('impro-rosters-v1', JSON.stringify({ college: [{ name: 'Lina' }] })); }, [seance(1), seance(2), seance(3)]);
  const backup = { format: 'impro-lab-sauvegarde', version: 1, exportedAt: '2026-12-01T09:30:00.000Z', data: {
    'impro-history': JSON.stringify([seance(1)]),
    'impro-rosters-v1': JSON.stringify({ college: [{ name: 'Max' }, { name: 'Jo' }], copains: [{ name: 'Sam' }] }),
    'impro-show-v1': JSON.stringify({ title: 'Gala de juin', items: [] })
  } };
  const fichier = { name: 'sauvegarde.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) };
  await openTab(page, 'Accueil');
  await page.locator('#backupImport').setInputFiles(fichier);
  const apercu = page.locator('#backupPreview');
  await expect(apercu).toBeVisible();
  await expect(apercu).toContainText('Sauvegarde du 1 décembre 2026');
  const ligne = label => apercu.locator('tr', { has: page.locator('th', { hasText: label }) });
  await expect(ligne('Séances enregistrées').locator('td')).toHaveText(['1', '3']);
  await expect(ligne('Joueurs dans les groupes').locator('td')).toHaveText(['3', '1']);
  await expect(ligne('Spectacle').locator('td')).toHaveText(['«\u00a0Gala de juin\u00a0»', '—']);
  await expect(apercu.getByRole('alert')).toContainText('séances enregistrées (3 ici, 1 dans le fichier)');
  // Rien n'a encore changé sur l'appareil.
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('impro-history')).length)).toBe(3);
  await apercu.getByRole('button', { name: 'Annuler' }).click();
  await expect(apercu).toBeHidden();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('impro-history')).length)).toBe(3);

  const recharge = page.waitForEvent('load');
  await importBackup(page, fichier);
  await recharge;
  await waitForReady(page);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('impro-history')).length)).toBe(1);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('impro-show-v1')).title)).toBe('Gala de juin');
  await expect(page.locator('#backupUndo')).toBeVisible();
});

test('passer sur un autre appareil : le guide et « Envoyer ma sauvegarde » qui produit le fichier', async ({ page }) => {
  await openApp(page);
  await openTab(page, 'Accueil');
  await page.evaluate(() => { document.querySelector('.home-backup').open = true; navigator.share = undefined; });
  const guide = page.locator('.backup-transfer');
  await guide.locator('summary').click();
  await expect(guide).toContainText('Rien n’est remplacé avant que tu valides');
  const download = page.waitForEvent('download');
  await guide.getByRole('button', { name: '📲 Envoyer ma sauvegarde' }).click();
  expect((await download).suggestedFilename()).toMatch(/^impro-lab-sauvegarde-\d{4}-\d{2}-\d{2}\.json$/);
});
