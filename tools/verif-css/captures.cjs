// Captures de référence : node captures.cjs <dossier>
const { chromium, devices } = require('playwright');
const fs = require('fs'); const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const BASE = 'http://127.0.0.1:8765/';
const SEED = `(()=>{let a=12345;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();`;
const HIDE = `.rf-scene,.rf-mot,.toast,#toast{display:none!important} *{caret-color:transparent!important}`;
const gabarits = { se: { viewport: { width: 375, height: 667 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }, i13: { ...devices['iPhone 13'], deviceScaleFactor: 1 } };
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [g, opts] of Object.entries(gabarits)) for (const scheme of ['light', 'dark']) {
    const ctx = await b.newContext({ ...opts, colorScheme: scheme });
    await ctx.addInitScript(SEED);
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(g + scheme + ': ' + e.message));
    await p.clock.install({ time: new Date('2026-12-03T18:30:00') });
    await p.clock.resume();
    const shot = async (name) => { await p.addStyleTag({ content: HIDE }); await p.waitForTimeout(350); await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: `${out}/${g}-${scheme}-${name}.png`, fullPage: true, animations: 'disabled' }); };
    await p.goto(BASE); await p.waitForFunction(() => /exercices/.test(document.querySelector('#libraryStatus')?.textContent || ''));
    await shot('00-bienvenue');
    await p.getByRole('button', { name: 'Entrer dans IMPRO LAB' }).click(); await p.waitForTimeout(2300);
    const nav = p.getByRole('navigation', { name: 'Navigation principale' });
    const go = async (name) => { const btn = nav.getByRole('button', { name: new RegExp(name + '$') }); if (!(await btn.isVisible())) await nav.locator('.more-navigation > summary').click(); await btn.click(); await p.waitForTimeout(250); };
    await shot('01-accueil');
    await go('Préparer'); await shot('02-preparer-vide');
    await p.getByRole('button', { name: 'Générer ma séance' }).click(); await shot('03-preparer-seance');
    await go('Exercice aléatoire'); await shot('04-aleatoire');
    await go('Régie'); await shot('05-regie');
    await go('Bibliothèque'); await shot('06-bibliotheque');
    await go('Groupes'); await shot('07-groupes');
    await go('Cahier de coach'); await shot('08-cahier');
    await go('Principes et conseils'); await shot('09-principes');
    await go('Préparer'); await p.getByRole('button', { name: 'Enregistrer la séance', exact: true }).click(); await p.waitForTimeout(1700);
    await go('Historique'); await shot('10-historique');
    await go('Spectacle'); await shot('11-spectacle');
    await go('Accueil'); await nav.locator('.more-navigation > summary').click(); await p.waitForTimeout(300); await shot('12-menu-plus');
    await p.keyboard.press('Escape'); await nav.locator('.more-navigation > summary').click(); await go('Régie'); await p.getByRole('button', { name: 'Plein écran' }).click(); await p.waitForTimeout(1300); await shot('13-plein-ecran');
    await ctx.close();
  }
  console.log('erreurs', errs); await b.close();
})();
