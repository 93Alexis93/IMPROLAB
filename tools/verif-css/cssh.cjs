// Banc de vérification CSS : pages témoins (tailles × thèmes) dans plusieurs états.
// guard(oldCss, newCss) : liste des écarts de styles calculés (tous éléments, ::before/::after).
// probe(baseCss, candidates) : pour chaque candidat (modification de texte), indique s'il change un style.
const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:8765/';
const SEED = `(()=>{let a=12345;Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
try{localStorage.setItem('improlab-masque-jour','2026-12-03')}catch(e){}`;
const SIZES = [[320, 568], [365, 740], [375, 667], [390, 664], [400, 800], [425, 900], [500, 900], [640, 900], [768, 1024], [1100, 800], [844, 390]];
const THEMES = ['light', 'dark'];

// Code exécuté dans la page.
const PAGE_LIB = () => {
  const TABS = ['home', 'seance', 'random', 'live', 'jeux', 'groupes', 'cahier', 'principes', 'historique', 'spectacle'];
  window.__variants = [];
  TABS.forEach(t => {
    window.__variants.push({ name: t, run: () => { tab(t); } });
    window.__variants.push({ name: t + '+ouvert', run: () => { tab(t); document.querySelectorAll('details').forEach(d => d.open = true); document.querySelectorAll('.home-repliable,.coach-list-card').forEach(c => c.classList.add('rf-open')); } });
  });
  window.__variants.push({ name: 'seance-vide', run: () => { tab('seance'); document.body.classList.add('rf-plan-vide'); } });
  window.__variants.push({ name: 'regie-plein', run: () => { document.body.classList.remove('rf-plan-vide'); tab('live'); document.body.classList.add('regie-full'); } });
  window.__variants.push({ name: 'scene', run: () => { document.body.classList.remove('regie-full'); tab('seance'); if (typeof stageOpen === 'function') stageOpen(0); } });
  window.__variants.push({ name: 'recherche', run: () => { if (typeof stageClose === 'function') stageClose(); tab('home'); const b = document.querySelector('.ap-loupe'); if (b) b.click(); } });
  window.__variants.push({ name: 'visite', run: () => { const f = document.querySelector('.ap-cherche-fermer'); if (f) f.click(); document.body.classList.remove('ap-cherche-ouverte'); if (window.apVisite) window.apVisite(); } });

  const style = document.createElement('style'); style.id = '__css';
  document.querySelectorAll('link[rel=stylesheet]').forEach(l => l.remove());
  document.head.appendChild(style);
  window.__setCss = css => { style.textContent = css; document.getAnimations().forEach(a => { try { a.pause(); a.currentTime = 0; } catch (e) {} }); };
  let customProps = [], props = [], pseudoSels = [];
  // list : propriétés personnalisées ; declared : propriétés écrites dans la feuille ; pseudos : sélecteurs de base des ::before/::after.
  window.__setCustom = (list, declared, pseudos) => {
    customProps = list; pseudoSels = pseudos || [];
    const probe = document.createElement('div'); const set = new Set(['width', 'height', 'display', 'visibility', 'opacity', 'color', 'font-size', 'line-height', 'content']);
    for (const d of declared || []) { probe.style.cssText = ''; try { probe.style.setProperty(d.prop, d.value); } catch (e) {} for (let i = 0; i < probe.style.length; i++) set.add(probe.style[i]); }
    props = [...set];
  };
  function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function styleString(cs) { let s = ''; for (const p of props) s += cs.getPropertyValue(p) + ';'; for (const p of customProps) s += cs.getPropertyValue(p) + ';'; return s; }
  window.__fp = () => {
    const els = document.querySelectorAll('*'); const out = [];
    const withPseudo = new Set(); for (const sel of pseudoSels) { try { document.querySelectorAll(sel).forEach(e => withPseudo.add(e)); } catch (e) {} }
    for (const el of els) {
      let s = styleString(getComputedStyle(el));
      if (withPseudo.has(el)) for (const ps of ['::before', '::after']) { const c = getComputedStyle(el, ps); s += ps + styleString(c); }
      out.push(hash(s));
    }
    return out;
  };
  window.__describe = i => { const el = document.querySelectorAll('*')[i]; return el ? el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '') : '?'; };
  // Valeurs ciblées : éléments correspondant aux sélecteurs, propriétés données.
  const expandCache = new Map();
  function expand(prop, value) {
    if (prop.startsWith('--')) return [prop];
    const k = prop + ':' + value; if (expandCache.has(k)) return expandCache.get(k);
    const probe = document.createElement('div'); try { probe.style.setProperty(prop, value.replace(/var\([^)]*\)/g, 'initial')); } catch (e) {}
    let out = []; for (let i = 0; i < probe.style.length; i++) out.push(probe.style[i]);
    if (!out.length) { probe.style.cssText = ''; probe.style.setProperty(prop, 'initial'); for (let i = 0; i < probe.style.length; i++) out.push(probe.style[i]); }
    expandCache.set(k, out); return out;
  }
  window.__target = (targets) => targets.map(t => {
    const props = t.props || expand(t.prop, t.value); if (!props.length) return null;
    let els = []; try { els = [...document.querySelectorAll(t.sel)]; } catch (e) { return null; }
    let s = '';
    for (const el of els) { const cs = getComputedStyle(el, t.pseudo || null); for (const p of props) s += p + ':' + cs.getPropertyValue(p) + ';'; }
    return els.length ? hash(s) + ':' + els.length : 0;
  });
};

async function buildPage(browser, [w, h], theme) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 900, hasTouch: true, colorScheme: theme, reducedMotion: 'no-preference' });
  await ctx.addInitScript(SEED);
  const p = await ctx.newPage();
  await p.clock.install({ time: new Date('2026-12-03T18:30:00') }); await p.clock.resume();
  await p.goto(BASE);
  await p.waitForFunction(() => /exercices/.test(document.querySelector('#libraryStatus')?.textContent || ''));
  await p.getByRole('button', { name: 'Entrer dans IMPRO LAB' }).click(); await p.waitForTimeout(700);
  // Un état riche : séance générée et enregistrée, joueurs, carnet.
  await p.evaluate(() => { tab('seance'); generate(); });
  p.on('dialog', d => d.accept());
  await p.evaluate(() => { saveSession(); });
  await p.evaluate(() => { tab('groupes'); document.getElementById('rosterInput').value = 'Léa\nSam\nNoé\nInès'; rosterAdd(); });
  await p.waitForTimeout(1600);
  await p.evaluate(PAGE_LIB);
  return { ctx, p, name: `${w}x${h}-${theme}` };
}

async function openPages(sizes = SIZES, themes = THEMES) {
  const browser = await chromium.launch();
  const pages = [];
  for (const t of themes) for (const s of sizes) pages.push(await buildPage(browser, s, t));
  return { browser, pages };
}

function customPropsOf(css) { return [...new Set(css.match(/--[A-Za-z0-9_-]+(?=\s*:)/g) || [])]; }
const postcss = require('postcss');
function declaredOf(css) { const seen = new Map(); postcss.parse(css).walkDecls(d => { if (!d.prop.startsWith('--') && !seen.has(d.prop)) seen.set(d.prop, d.value.replace(/var\([^)]*\)/g, 'initial')); }); return [...seen].map(([prop, value]) => ({ prop, value })); }
function pseudoSelsOf(css) { const out = new Set(); postcss.parse(css).walkRules(r => { for (const sel of r.selectors || []) if (/::?(before|after)\b/.test(sel)) { const base = sel.replace(/::?(before|after)\b/g, '').trim(); out.add(base || '*'); } }); return [...out]; }
function setupArgs(cssList) { const all = cssList.join('\n'); const declared = declaredOf(all); return { custom: customPropsOf(all), declared, pseudos: pseudoSelsOf(all) }; }

async function guard(env, oldCss, newCss, { limit = 30 } = {}) {
  const setup = setupArgs([oldCss, newCss]);
  const diffs = [];
  await Promise.all(env.pages.map(async pg => {
    const r = await pg.p.evaluate(async ({ oldCss, newCss, setup, limit }) => {
      __setCustom(setup.custom, setup.declared, setup.pseudos); const out = [];
      for (let v = 0; v < __variants.length; v++) {
        try { __variants[v].run(); } catch (e) { out.push(__variants[v].name + ' : erreur ' + e.message); continue; }
        await new Promise(r => setTimeout(r, 30));
        __setCss(oldCss); const a = __fp(); __setCss(newCss); const b = __fp();
        if (a.length !== b.length) { out.push(__variants[v].name + ' : nombre d’éléments ' + a.length + ' → ' + b.length); continue; }
        const bad = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) bad.push(__describe(i));
        if (bad.length) out.push(__variants[v].name + ' : ' + bad.length + ' élément(s) : ' + bad.slice(0, 4).join(' | '));
        if (out.length >= limit) break;
      }
      __setCss(oldCss);
      return out;
    }, { oldCss, newCss, setup, limit });
    for (const x of r) diffs.push(pg.name + ' · ' + x);
  }));
  return diffs;
}

// candidates : [{ id, css (texte complet modifié), targets: [{sel, pseudo, props}] }]
// Renvoie l'ensemble des id qui changent au moins une valeur ciblée, et ceux sans élément trouvé.
async function probe(env, baseCss, candidates) {
  const changed = new Set(), seen = new Set();
  const lite = candidates.map(c => ({ id: c.id, edits: c.edits, targets: c.targets }));
  await Promise.all(env.pages.map(async pg => {
    const r = await pg.p.evaluate(async ({ baseCss, lite }) => {
      const apply = (css, edits) => { let out = css; for (const e of [...edits].sort((x, y) => y.start - x.start)) out = out.slice(0, e.start) + e.text + out.slice(e.end); return out; };
      const changed = [], seen = [];
      for (let v = 0; v < __variants.length; v++) {
        try { __variants[v].run(); } catch (e) { continue; }
        await new Promise(r => setTimeout(r, 30));
        __setCss(baseCss);
        const before = lite.map(c => __target(c.targets));
        lite.forEach((c, i) => {
          if (before[i].some(x => x === null)) { changed.push(c.id); return; } // sélecteur illisible : on garde
          if (before[i].some(x => x)) seen.push(c.id);
          __setCss(apply(baseCss, c.edits));
          const after = __target(c.targets);
          if (after.some((x, j) => x !== before[i][j])) changed.push(c.id);
        });
        __setCss(baseCss);
      }
      return { changed, seen };
    }, { baseCss, lite });
    r.changed.forEach(x => changed.add(x)); r.seen.forEach(x => seen.add(x));
  }));
  return { changed, seen };
}

module.exports = { openPages, guard, probe, setupArgs, SIZES, THEMES };
