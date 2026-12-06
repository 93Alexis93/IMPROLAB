'use strict';
// D48 : masque d'ouverture une fois par jour ; principe et défi du jour repliés sur l'Accueil.
const { test, expect } = require('@playwright/test');
const { openApp, reloadApp } = require('./helpers.cjs');

test('masque d’ouverture : une seule fois par jour', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-03T09:00:00') });
  await page.clock.resume();
  await openApp(page, { dismissWelcome: false });
  await page.getByRole('button', { name: 'Entrer dans IMPRO LAB' }).click();
  await expect(page.locator('.rf-scene .rf-masque')).toHaveCount(1);
  await expect(page.locator('.rf-scene')).toHaveCount(0, { timeout: 4000 });
  // Même jour : ouverture immédiate.
  await reloadApp(page);
  await page.waitForTimeout(300);
  await expect(page.locator('.rf-scene')).toHaveCount(0);
  // Le lendemain : le masque revient.
  await page.clock.setSystemTime(new Date('2026-12-04T08:00:00'));
  await reloadApp(page);
  await expect(page.locator('.rf-scene .rf-masque')).toHaveCount(1);
});

test('accueil : principe et défi du jour repliés, titre visible, dépliés au toucher', async ({ page }) => {
  await openApp(page);
  for (const id of ['#homePrinciple', '#homeChallenge']) {
    const card = page.locator(id);
    const title = card.locator(':scope > h3');
    await expect(title).toBeVisible();
    await expect(title).toHaveAttribute('role', 'button');
    await expect(title).toHaveAttribute('aria-expanded', 'false');
    await expect(card.locator(':scope > p').first()).toBeHidden();
    expect((await title.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await title.click();
    await expect(title).toHaveAttribute('aria-expanded', 'true');
    await expect(card.locator(':scope > p').first()).toBeVisible();
  }
  // Le défi reste ouvert après un nouveau rendu (« Un autre défi »), titre toujours bouton.
  await page.locator('#homeChallenge').getByRole('button', { name: /Un autre défi/ }).click();
  await expect(page.locator('#homeChallenge > h3')).toHaveAttribute('aria-expanded', 'true');
  // Changer d'écran referme les cartes, comme les fiches.
  await page.evaluate(() => { tab('seance'); tab('home'); });
  await expect(page.locator('#homeChallenge > h3')).toHaveAttribute('aria-expanded', 'false');
  await page.locator('#homePrinciple > h3').click();
  // Au clavier aussi.
  const principle = page.locator('#homePrinciple > h3');
  await principle.focus();
  await page.keyboard.press('Enter');
  await expect(principle).toHaveAttribute('aria-expanded', 'false');
  // L'Accueil fermé tient en moins de deux écrans d'iPhone 13.
  const screens = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
  expect(screens).toBeLessThan(2);
});
