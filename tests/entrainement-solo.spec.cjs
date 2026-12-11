'use strict';
// D57 : « Entraînement solo » — deux roulettes (verbe d'action + nom commun), écran à part ouvert depuis « Plus ».
const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { openApp, openTab } = require('./helpers.cjs');

const MOTS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'solo-mots.json'), 'utf8'));
const L = MOTS.listes;
const NOMS = [...L.aliments, ...L.lieux, ...L.animaux, ...L.objets];

// La roulette tourne environ 1,5 s : on attend qu'elle soit arrêtée avant de lire le tirage.
async function fin(page) {
  await expect(page.locator('#solo .solo-tirage, #solo .solo-erreur').first()).toBeVisible();
  await expect(page.locator('#solo .solo-tirage[aria-busy="true"]')).toHaveCount(0, { timeout: 5000 });
}
async function openSolo(page) {
  await openTab(page, 'Entraînement solo');
  await expect(page.locator('#solo')).toBeVisible();
  await fin(page);
}
const verbe = page => page.locator('#solo .solo-roulette[data-roulette="verbe"] .solo-mot');
const nom = page => page.locator('#solo .solo-roulette[data-roulette="nom"] .solo-mot');
const emotion = page => page.locator('#solo .solo-roulette[data-roulette="verbe"] .solo-mot-sec');
const tirer = page => page.locator('#solo .solo-tirer');
async function tirerEtAttendre(page) { await tirer(page).click(); await fin(page); }
async function ouvrirReglages(page) { await page.locator('#solo details.solo-reglages').evaluate(d => { d.open = true; }); }

test('données : solo-mots.json est un brouillon séparé, aux tailles demandées, sans doublon', () => {
  expect(MOTS.statut).toMatch(/[Bb]rouillon.*Alexis/);
  expect(L.verbes_action).toHaveLength(40);
  expect(L.verbes_emotion).toHaveLength(15);
  for (const c of ['aliments', 'lieux', 'animaux', 'objets']) expect(L[c]).toHaveLength(25);
  for (const liste of Object.values(L)) expect(new Set(liste).size).toBe(liste.length);
  // Noms avec leur article, pour lire « Cacher + une baguette ».
  for (const n of NOMS) expect(n).toMatch(/^(un|une) /);
});

test('navigation : « Plus » → Entraînement solo ouvre l’écran avec un premier tirage', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openApp(page);
  await openSolo(page);
  await expect(page.locator('main > section:visible')).toHaveCount(1);
  await expect(verbe(page)).toHaveText(new RegExp('^(' + L.verbes_action.join('|') + ')$'));
  expect(NOMS).toContain((await nom(page).textContent()).trim());
  // Résultat annoncé au lecteur d'écran sous la forme « Verbe + nom ».
  await expect(page.locator('#solo .solo-annonce')).toHaveText((await verbe(page).textContent()) + ' + ' + (await nom(page).textContent()));
  // Verbe d'émotion désactivé par défaut, les quatre catégories cochées.
  await expect(emotion(page)).toHaveCount(0);
  await ouvrirReglages(page);
  await expect(page.locator('#solo [data-option="emotion"]')).not.toBeChecked();
  await expect(page.locator('#solo [data-choix="nom"]:checked')).toHaveCount(4);
  expect(errors).toEqual([]);
});

test('« Tirer » relance les deux roulettes, sans jamais répéter le mot qui vient de sortir', async ({ page }) => {
  // 25 tirages : sans animation, pour tester le tirage lui-même (la roulette a ses propres tests plus bas).
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page);
  await openSolo(page);
  let v = (await verbe(page).textContent()).trim(), n = (await nom(page).textContent()).trim();
  for (let i = 0; i < 25; i++) {
    await tirerEtAttendre(page);
    const v2 = (await verbe(page).textContent()).trim(), n2 = (await nom(page).textContent()).trim();
    expect(v2).not.toBe(v);
    expect(n2).not.toBe(n);
    v = v2; n = n2;
  }
});

test('le petit bouton ne relance qu’une roulette', async ({ page }) => {
  await openApp(page);
  await openSolo(page);
  const n = (await nom(page).textContent()).trim();
  const v = (await verbe(page).textContent()).trim();
  await page.getByRole('button', { name: 'Relancer seulement : Verbe' }).click();
  await fin(page);
  await expect(verbe(page)).not.toHaveText(v);
  await expect(nom(page)).toHaveText(n);
  const v2 = (await verbe(page).textContent()).trim();
  await page.getByRole('button', { name: 'Relancer seulement : Nom commun' }).click();
  await fin(page);
  await expect(nom(page)).not.toHaveText(n);
  await expect(verbe(page)).toHaveText(v2);
});

test('la case « verbe d’émotion » ajoute une seconde ligne, tirée dans la liste des émotions', async ({ page }) => {
  await openApp(page);
  await openSolo(page);
  await ouvrirReglages(page);
  await page.locator('#solo [data-option="emotion"]').check();
  await expect(emotion(page)).toHaveCount(1);
  await fin(page);
  const e = (await emotion(page).textContent()).replace(/^Émotion : /, '');
  expect(L.verbes_emotion).toContain(e);
  await expect(page.locator('#solo .solo-annonce')).toContainText('Émotion : ' + e);
  await tirerEtAttendre(page);
  await expect(emotion(page)).not.toHaveText('Émotion : ' + e);
  await page.locator('#solo [data-option="emotion"]').uncheck();
  await expect(emotion(page)).toHaveCount(0);
});

test('catégories : aucune cochée → message clair et tirage du nom désactivé ; une seule → noms de cette catégorie', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page);
  await openSolo(page);
  await ouvrirReglages(page);
  for (const c of ['aliments', 'lieux', 'animaux', 'objets']) await page.locator(`#solo [data-choix="nom"][value="${c}"]`).uncheck();
  await expect(page.locator('#soloMessage')).toBeVisible();
  await expect(page.locator('#soloMessage')).toHaveText('Coche au moins une catégorie pour tirer un nom.');
  await expect(tirer(page)).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Relancer seulement : Nom commun' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Relancer seulement : Verbe' })).toBeEnabled();
  await expect(nom(page)).toHaveText('—');
  await page.locator('#solo [data-choix="nom"][value="animaux"]').check();
  await expect(page.locator('#soloMessage')).toBeHidden();
  await expect(tirer(page)).toBeEnabled();
  for (let i = 0; i < 15; i++) {
    expect(L.animaux).toContain((await nom(page).textContent()).trim());
    await tirerEtAttendre(page);
  }
});

test.describe('fichier de mots indisponible ou incomplet', () => {
  // Sans service worker, pour que la route remplace vraiment le fichier.
  test.use({ serviceWorkers: 'block' });

  test('erreur de chargement : message et « Réessayer », qui recharge', async ({ page }) => {
    let refuse = true;
    await page.route('**/solo-mots.json*', route => refuse ? route.abort() : route.continue());
    await openApp(page);
    await openSolo(page);
    await expect(page.locator('#solo .solo-erreur')).toContainText('n’ont pas pu être chargés');
    await expect(page.locator('#solo .solo-tirer')).toHaveCount(0);
    refuse = false;
    await page.getByRole('button', { name: '↻ Réessayer' }).click();
    await fin(page);
    await expect(verbe(page)).toHaveText(new RegExp('^(' + L.verbes_action.join('|') + ')$'));
  });

  test('fichier de forme incorrecte : message d’erreur, pas de plantage', async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route('**/solo-mots.json*', route => route.fulfill({ contentType: 'application/json', body: '{"mots":[1,2]}' }));
    await openApp(page);
    await openSolo(page);
    await expect(page.locator('#solo .solo-erreur')).toContainText('format inattendu');
    expect(errors).toEqual([]);
  });

  test('liste vide : message, « Tirer » désactivé, l’autre roulette reste utilisable', async ({ page }) => {
    const listes = { ...L, verbes_action: [] };
    await page.route('**/solo-mots.json*', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ listes }) }));
    await openApp(page);
    await openSolo(page);
    await expect(page.locator('#soloMessage')).toContainText('la liste est vide');
    await expect(tirer(page)).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Relancer seulement : Verbe' })).toBeDisabled();
    const n = (await nom(page).textContent()).trim();
    expect(NOMS).toContain(n);
    await page.getByRole('button', { name: 'Relancer seulement : Nom commun' }).click();
    await fin(page);
    await expect(nom(page)).not.toHaveText(n);
  });
});

// Contraste : texte contre son fond opaque, ou contre la couleur la moins favorable du dégradé de la carte.
async function contrastes(page) {
  return page.evaluate(() => {
    const rgb = s => (s.match(/[\d.]+/g) || []).map(Number);
    const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    const fonds = el => {
      for (let e = el; e; e = e.parentElement) {
        const s = getComputedStyle(e), c = rgb(s.backgroundColor);
        if (c.length >= 3 && (c[3] === undefined || c[3] > 0.95)) return [c];
        const stops = [...s.backgroundImage.matchAll(/rgba?\([^)]*\)/g)].map(m => rgb(m[0]));
        if (stops.length) return stops;
      }
      return [rgb(getComputedStyle(document.documentElement).backgroundColor)];
    };
    return [...document.querySelectorAll('#solo .solo-mot, #solo .solo-mot-sec, #solo .solo-plus, #solo .solo-relance, #solo .solo-tirer, #solo .solo-message:not([hidden]), #solo .solo-case, #solo legend, #solo .solo-reglages > summary')]
      .map(el => ({ el: el.className || el.tagName, min: Math.min(...fonds(el).map(f => ratio(rgb(getComputedStyle(el).color), f))) }));
  });
}

for (const colorScheme of ['light', 'dark']) {
  test(`accessibilité (${colorScheme}) : cibles d’au moins 44 px et contraste d’au moins 4,5`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await openApp(page);
    await openSolo(page);
    await ouvrirReglages(page);
    await page.locator('#solo [data-option="emotion"]').check();
    await fin(page);
    for (const b of await page.locator('#solo button, #solo .solo-case').all()) {
      const box = await b.boundingBox();
      expect(box.height, await b.textContent()).toBeGreaterThanOrEqual(44);
    }
    for (const c of await contrastes(page)) expect(c.min, c.el).toBeGreaterThanOrEqual(4.5);
    // Message d'erreur (aucune catégorie) : même exigence.
    for (const c of ['aliments', 'lieux', 'animaux', 'objets']) await page.locator(`#solo [data-choix="nom"][value="${c}"]`).uncheck();
    for (const c of await contrastes(page)) if (c.el === 'solo-message') expect(c.min).toBeGreaterThanOrEqual(4.5);
  });
}

test('roulette : les mots défilent puis s’arrêtent sur le tirage, verbe puis nom, en moins de 2 s', async ({ page }) => {
  await openApp(page);
  await openSolo(page);
  // Relevé des textes affichés pendant le tour, toutes les 30 ms, à partir de l'appui sur « Tirer ».
  await page.evaluate(() => {
    window.__vus = { verbe: [], nom: [] }; window.__debut = Date.now();
    window.__releve = setInterval(() => {
      const v = document.querySelector('#solo [data-roulette="verbe"] .solo-mot'), n = document.querySelector('#solo [data-roulette="nom"] .solo-mot');
      if (v) window.__vus.verbe.push([Date.now() - window.__debut, v.textContent]);
      if (n) window.__vus.nom.push([Date.now() - window.__debut, n.textContent]);
    }, 30);
    // L'instant d'arrêt est relevé dans la page, quand « aria-busy » disparaît : la mesure ne compte pas
    // le temps que Playwright met à le constater (2,09 s mesurées ainsi sur la CI pour un tour de 1,2 s).
    const solo = document.getElementById('solo');
    window.__arret = null; let parti = false;
    new MutationObserver((l, o) => { const occupe = !!solo.querySelector('.solo-tirage[aria-busy="true"]'); if (occupe) parti = true; else if (parti && window.__arret === null) { window.__arret = Date.now() - window.__debut; o.disconnect(); } }).observe(solo, { attributes: true, attributeFilter: ['aria-busy'], subtree: true, childList: true });
    document.querySelector('#solo .solo-tirer').click();
  });
  // Pendant le tour : occupé, boutons en attente, rien d'annoncé.
  await expect(page.locator('#solo .solo-tirage')).toHaveAttribute('aria-busy', 'true');
  await expect(tirer(page)).toBeDisabled();
  await expect(page.locator('#solo .solo-annonce')).toHaveText('');
  await fin(page);
  const { vus, duree } = await page.evaluate(() => { clearInterval(window.__releve); return { vus: window.__vus, duree: window.__arret }; });
  expect(duree).not.toBeNull();
  expect(duree).toBeLessThan(2000);
  const v = (await verbe(page).textContent()).trim(), n = (await nom(page).textContent()).trim();
  // Plusieurs mots différents sont passés, tous tirés des bonnes listes.
  expect(new Set(vus.verbe.map(x => x[1])).size).toBeGreaterThan(3);
  expect(new Set(vus.nom.map(x => x[1])).size).toBeGreaterThan(3);
  for (const [, m] of vus.verbe) expect(L.verbes_action).toContain(m);
  for (const [, m] of vus.nom) expect(NOMS).toContain(m);
  // Le verbe s'arrête avant le nom (dernier instant où chacun montrait encore un autre mot).
  const arret = (liste, final) => { let t = 0; for (const [ms, m] of liste) if (m !== final) t = ms; return t; };
  expect(arret(vus.verbe, v)).toBeLessThan(arret(vus.nom, n));
  // À l'arrêt : boutons rendus, résultat annoncé.
  await expect(tirer(page)).toBeEnabled();
  await expect(page.locator('#solo .solo-annonce')).toHaveText(v + ' + ' + n);
});

test('roulette coupée quand l’iPhone demande moins de mouvements : résultat immédiat', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openApp(page);
  await openSolo(page);
  await tirer(page).click();
  await expect(page.locator('#solo .solo-tirage[aria-busy="true"]')).toHaveCount(0);
  await expect(tirer(page)).toBeEnabled();
  expect(await verbe(page).evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  expect(L.verbes_action).toContain((await verbe(page).textContent()).trim());
});

test('changer une case pendant que la roulette tourne : elle s’arrête net, sans erreur', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openApp(page);
  await openSolo(page);
  await ouvrirReglages(page);
  await tirer(page).click();
  await page.locator('#solo [data-option="emotion"]').check();
  await expect(page.locator('#solo .solo-tirage[aria-busy="true"]')).toHaveCount(0);
  await expect(tirer(page)).toBeEnabled();
  const v = (await verbe(page).textContent()).trim();
  expect(L.verbes_action).toContain(v);
  // L'ancienne roulette ne reprend pas la main après coup.
  await page.waitForTimeout(1600);
  await expect(verbe(page)).toHaveText(v);
  expect(errors).toEqual([]);
});

test('« Tirer » et le résultat tiennent dans le premier écran (iPhone 13)', async ({ page }) => {
  await openApp(page);
  await openSolo(page);
  await page.evaluate(() => scrollTo(0, 0));
  const t = await tirer(page).boundingBox();
  const nav = await page.locator('nav[aria-label="Navigation principale"]').boundingBox();
  expect(t.y + t.height).toBeLessThanOrEqual(nav.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

// D57-c : roulette « Enjeu » facultative (principe « L’enjeu interne et l’enjeu externe »).
const enjeu = page => page.locator('#solo .solo-roulette[data-roulette="enjeu"] .solo-phrase');
const INTERNES = L.enjeux_internes.map(x => 'Enjeu interne : ' + x);
const EXTERNES = L.enjeux_externes.map(x => 'Enjeu externe : ' + x);

test('données : deux listes d’enjeux (internes, externes), 20 phrases chacune, sans doublon', () => {
  expect(L.enjeux_internes).toHaveLength(20);
  expect(L.enjeux_externes).toHaveLength(20);
  expect(L.enjeux_internes.join(' ')).toContain('amoureux');
  expect(L.enjeux_externes.join(' ')).toContain('météorite');
});

test('enjeu : absent par défaut, la case l’ajoute avec son type, Interne/Externe filtrent', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await openApp(page);
  await openSolo(page);
  await expect(page.locator('#solo .solo-roulette[data-roulette="enjeu"]')).toHaveCount(0);
  await expect(page.locator('#solo .solo-plus')).toHaveCount(1);
  await ouvrirReglages(page);
  await page.locator('#solo [data-option="enjeu"]').check();
  await expect(enjeu(page)).toHaveCount(1);
  expect([...INTERNES, ...EXTERNES]).toContain((await enjeu(page).textContent()).trim());
  // L'annonce garde « verbe + nom », l'enjeu suit en phrase.
  const annonce = (await page.locator('#solo .solo-annonce').textContent()).trim();
  expect(annonce).toBe((await verbe(page).textContent()).trim() + ' + ' + (await nom(page).textContent()).trim() + '. ' + (await enjeu(page).textContent()).trim());
  // Seulement les internes.
  await page.locator('#solo [data-choix="enjeu"][value="enjeux_externes"]').uncheck();
  for (let i = 0; i < 8; i++) { await tirerEtAttendre(page); expect(INTERNES).toContain((await enjeu(page).textContent()).trim()); }
  // Aucun type coché : message clair, « Tirer » bloqué.
  await page.locator('#solo [data-choix="enjeu"][value="enjeux_internes"]').uncheck();
  await expect(page.locator('#soloMessage')).toHaveText('Coche au moins un type d’enjeu.');
  await expect(tirer(page)).toBeDisabled();
  // Décocher l'enjeu : tout redevient normal.
  await page.locator('#solo [data-option="enjeu"]').uncheck();
  await expect(tirer(page)).toBeEnabled();
  await expect(page.locator('#solo .solo-roulette[data-roulette="enjeu"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('enjeu : la roulette tourne aussi et s’arrête sur une phrase entière, sans débordement', async ({ page }) => {
  await openApp(page);
  await openSolo(page);
  await ouvrirReglages(page);
  await page.locator('#solo [data-option="enjeu"]').check();
  await page.getByRole('button', { name: 'Relancer seulement : Enjeu' }).click();
  await expect(page.locator('#solo .solo-tirage[aria-busy="true"]')).toHaveCount(1);
  await fin(page);
  expect([...INTERNES, ...EXTERNES]).toContain((await enjeu(page).textContent()).trim());
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
