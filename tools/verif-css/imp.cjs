// node imp.cjs entree.css sortie.css : retire les !important qui ne changent rien.
const fs = require('fs'); const postcss = require('postcss'); const h = require('./cssh.cjs');
const [inp, outp] = process.argv.slice(2);
const css = fs.readFileSync(inp, 'utf8'); const root = postcss.parse(css);
const ETATS = /:(hover|focus|focus-visible|focus-within|active|target|visited)\b/;
const cands = []; let gardes = { contexte: 0, selecteur: 0 };
root.walkDecls(d => {
  if (!d.important) return;
  const rule = d.parent; if (rule.type !== 'rule') { gardes.contexte++; return; }
  let p = rule.parent, ok = true; while (p && p.type !== 'root') { if (p.type === 'atrule' && /print|reduced-motion|keyframes|supports/i.test(p.name + p.params)) ok = false; p = p.parent; }
  if (!ok) { gardes.contexte++; return; }
  const targets = []; let lisible = true;
  for (const sel of rule.selectors) {
    if (ETATS.test(sel)) { lisible = false; break; }
    const m = sel.match(/::?(before|after)\b/);
    if (/::(?!before|after)/.test(sel)) { lisible = false; break; }
    targets.push({ sel: m ? sel.replace(/::?(before|after)\b/g, '').trim() || '*' : sel, pseudo: m ? '::' + m[1] : null, prop: d.prop, value: d.value });
  }
  if (!lisible) { gardes.selecteur++; return; }
  const s = d.source.start.offset, e = d.source.end.offset;
  const txt = css.slice(s, e);
  if (!/!\s*important\s*;?$/i.test(txt)) { gardes.contexte++; return; }
  const sansImp = txt.replace(/\s*!\s*important(\s*;?)$/i, '$1');
  cands.push({ id: cands.length, d, edits: [{ start: s, end: e, text: sansImp }], targets });
});
console.log('candidats', cands.length, 'gardés d’office', JSON.stringify(gardes));
(async () => {
  const t = Date.now();
  const env = await h.openPages();
  const { changed, seen } = await h.probe(env, css, cands);
  await env.browser.close();
  const surs = cands.filter(c => !changed.has(c.id) && seen.has(c.id));
  console.log('sans effet (retirables) :', surs.length, '· utiles :', changed.size, '· jamais rencontrés :', cands.filter(c => !seen.has(c.id) && !changed.has(c.id)).length, '·', Math.round((Date.now() - t) / 1000), 's');
  // Application du plus loin au plus près pour garder les positions.
  let out = css; for (const c of surs.sort((a, b) => b.edits[0].start - a.edits[0].start)) out = out.slice(0, c.edits[0].start) + c.edits[0].text + out.slice(c.edits[0].end);
  fs.writeFileSync(outp, out);
  fs.writeFileSync(outp + '.json', JSON.stringify(surs.map(c => c.edits[0].start)));
})();
