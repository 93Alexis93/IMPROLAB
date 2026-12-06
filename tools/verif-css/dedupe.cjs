// Retire les déclarations prouvées mortes : pour chaque sélecteur de la règle, une autre déclaration
// de la même propriété, sur le même sélecteur, gagne toujours (même contexte ou contexte plus large).
// node dedupe.cjs entree.css sortie.css
const fs = require('fs'); const postcss = require('postcss'); const sp = require('postcss-selector-parser');
const [inp, outp] = process.argv.slice(2);
const root = postcss.parse(fs.readFileSync(inp, 'utf8'));
const RISQUE = /color-mix|dvh|svh|lvh|env\(|clamp\(|min\(|max\(|-webkit-|-moz-|:has|@supports|round\(|oklch|lab\(|lch\(/i;
function contexte(node) { const c = []; let p = node.parent; while (p && p.type !== 'root') { if (p.type === 'atrule') c.unshift('@' + p.name + ' ' + p.params.toLowerCase().replace(/\s+/g, '')); else c.unshift('?'); p = p.parent; } return c; }
function canon(sel) {
  let out = ''; sp(r => { out = r.toString(); }).processSync(sel);
  // espaces normalisés hors guillemets
  return out.trim().replace(/("[^"]*"|'[^']*')|\s*([>+~])\s*|\s+/g, (m, q, comb) => q ? q : comb ? comb : ' ');
}
let ordre = 0; const entrees = new Map(); const decls = [];
root.walkRules(rule => {
  if (rule.parent.type === 'atrule' && /keyframes/i.test(rule.parent.name)) return;
  const ctx = contexte(rule); if (ctx.includes('?')) return;
  let sels; try { sels = rule.selectors.map(canon); } catch (e) { return; }
  rule.each(d => {
    if (d.type !== 'decl') return;
    const info = { d, rule, ctx, sels, ordre: ordre++, imp: !!d.important, prop: d.prop.toLowerCase() };
    decls.push(info);
    for (const s of sels) { const k = s + '|' + info.prop; if (!entrees.has(k)) entrees.set(k, []); entrees.get(k).push(info); }
  });
});
const prefixe = (a, b) => a.length <= b.length && a.every((x, i) => x === b[i]); // a s'applique dès que b s'applique
let morts = 0; const exemples = [];
for (const info of decls) {
  if (RISQUE.test(info.d.value)) continue;
  const mort = info.sels.every(s => {
    const liste = entrees.get(s + '|' + info.prop);
    return liste.some(e => {
      if (e === info || e.rule === info.rule) return false;          // doublons d'une même règle : souvent des replis voulus
      if (RISQUE.test(e.d.value)) return false;
      if (!prefixe(e.ctx, info.ctx)) return false;                   // e doit s'appliquer partout où info s'applique
      if (e.imp && !info.imp) return true;                           // important gagne, quel que soit l'ordre
      if (e.imp === info.imp && e.ordre > info.ordre) return true;   // même importance : le dernier gagne
      return false;
    });
  });
  if (mort) { morts++; if (exemples.length < 12) exemples.push(info.sels.join(',') + ' { ' + info.d.toString() + ' }'); info.d.remove(); }
}
// Règles et blocs vidés.
let vides = 0;
for (let i = 0; i < 3; i++) root.walk(n => { if ((n.type === 'rule' || (n.type === 'atrule' && n.nodes)) && n.nodes.filter(x => x.type !== 'comment').length === 0 && n.nodes.length === 0) { n.remove(); vides++; } });
fs.writeFileSync(outp, root.toString());
let imp = 0, tot = 0; root.walkDecls(d => { tot++; if (d.important) imp++; });
console.log('déclarations mortes retirées :', morts, '· règles vidées :', vides, '· restent', tot, 'déclarations dont', imp, '!important');
exemples.forEach(x => console.log('  ', x.slice(0, 160)));
