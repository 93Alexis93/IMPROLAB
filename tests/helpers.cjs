'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { expect } = require('@playwright/test');
const library = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'library.json'), 'utf8'));
// 1-61 et 2-31 sont mises de côté dans l’appli (D35) ; elles restent dans library.json.
const APP_HIDDEN_IDS = ['1-61', '2-31'];
const appExercices = library.exercices.filter(item => !APP_HIDDEN_IDS.includes(item.id));
const libraryCount = appExercices.length;
const originCount = origin => appExercices.filter(item => item.origine === origin).length;

async function waitForReady(page, { dismissWelcome = true } = {}) {
  await expect(page.locator('#libraryStatus')).toContainText(`${libraryCount} exercices`, { timeout: 15000 });
  const screen = page.locator('#welcomeScreen');
  const enter = page.getByRole('button', { name: 'Entrer dans IMPRO LAB' });
  if (dismissWelcome) {
    if (await enter.isVisible().catch(() => false)) await enter.click();
    await expect(screen).toBeHidden({ timeout: 5000 });
  } else {
    await expect(screen).toBeVisible({ timeout: 5000 });
  }
}

async function openApp(page, options = {}) {
  // Chaque test commence avec un stockage propre. Le marqueur de session évite
  // de vider à nouveau le stockage lors d'un reload effectué pendant le test.
  await page.addInitScript(() => {
    if (sessionStorage.getItem('__improlab_test_storage_initialized') !== '1') {
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem('__improlab_test_storage_initialized', '1');
    }
  });
  await page.goto('/');
  await waitForReady(page, options);
}

// Ouvre un onglet par son libellé : Accueil, Préparer, Bibliothèque et
// Régie sont visibles ; les autres sont rangés dans le menu « Plus » (D60).
async function openTab(page, name) {
  const nav = page.getByRole('navigation', { name: 'Navigation principale' });
  const button = nav.getByRole('button', { name, exact: true });
  if (!(await button.isVisible())) await nav.locator('.more-navigation > summary').click();
  await button.click();
}

// Le générateur de séance (durée, curseurs, bouton) est dans l'onglet Préparer.
// D60 : groupe, durée, « Générer » et réglages sont dans le repli « Groupe et durée »,
// refermé quand le groupe a déjà une séance. Comme un coach qui vient préparer, on le déplie.
async function openSeance(page) {
  await openTab(page, 'Préparer');
  await expect(page.locator('#seance')).toBeVisible();
  await openPrep(page);
}
async function openPrep(page) {
  const fold = page.locator('#prepFold');
  if (!(await fold.evaluate(el => el.open))) await fold.locator(':scope > summary').click();
}

// La préparation guidée propose quelques durées ; les autres passent par
// « Autre durée (réglage fin) », qui affiche la liste complète #duration.
async function setDuration(page, minutes) {
  const value = String(minutes);
  await openPrep(page);
  const guided = page.locator('#guidedDuration');
  const offered = await guided.locator('option').evaluateAll(options => options.map(o => o.value));
  if (offered.includes(value)) {
    await guided.selectOption(value);
  } else {
    await guided.selectOption('custom');
    await page.locator('#duration').selectOption(value);
  }
  await expect(page.locator('#duration')).toHaveValue(value);
}

// Les dix curseurs de catégories sont repliés dans « Réglages fins ».
async function openFineSettings(page) {
  await openPrep(page);
  const details = page.locator('#seance details.advanced-dynamics');
  if (!(await details.evaluate(el => el.open))) await details.locator(':scope > summary').click();
}

async function reloadApp(page, options = {}) {
  await page.reload();
  await waitForReady(page, options);
}

// D61 : importer une sauvegarde montre d'abord un aperçu ; on valide « Remplacer ».
async function importBackup(page, files) {
  await page.locator('#backupImport').setInputFiles(files);
  await page.getByRole('button', { name: 'Remplacer par cette sauvegarde' }).click();
}

module.exports = { importBackup, openTab, openSeance, openPrep, setDuration, openFineSettings, openApp, reloadApp, libraryCount, originCount, library, waitForReady };
