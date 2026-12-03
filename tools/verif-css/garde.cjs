// node g3.cjs ancien.css nouveau.css [complet]
const fs = require('fs'); const h = require('./cssh.cjs');
(async () => {
  const [a, b, mode] = process.argv.slice(2);
  const env = mode === 'complet' ? await h.openPages() : await h.openPages([[375, 667], [1100, 800]], ['light', 'dark']);
  const t = Date.now();
  const d = await h.guard(env, fs.readFileSync(a, 'utf8'), fs.readFileSync(b, 'utf8'), { limit: 8 });
  console.log(d.length ? d.length + ' écart(s)' : 'aucun écart', '·', env.pages.length, 'pages ·', Math.round((Date.now() - t) / 1000), 's');
  d.slice(0, 40).forEach(x => console.log('  ', x));
  await env.browser.close();
})();
