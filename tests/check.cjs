'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');

const indexHtml = fs.readFileSync('index.html', 'utf8');
const lib = JSON.parse(fs.readFileSync('library.json', 'utf8'));
const baseline = JSON.parse(fs.readFileSync('tests/library.baseline.json', 'utf8'));
// D49 : le script vit dans js/, chargé dans l'ordre des balises <script src> d'index.html.
const scriptFiles = [...indexHtml.matchAll(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>/g)].map(m => m[1]);
assert.ok(scriptFiles.length >= 11, 'Scripts js/ absents de index.html');
for (const file of scriptFiles) assert.ok(fs.existsSync(file), 'Script manquant : ' + file);
assert.ok(!indexHtml.includes('<script>'), 'Plus de script écrit dans index.html : il vit dans js/');
const script = scriptFiles.map(file => fs.readFileSync(file, 'utf8')).join('\n');
// Les contrôles ci-dessous portent, comme avant le découpage, sur la page et son script réunis.
const html = indexHtml + '\n' + script;
// Plus aucune fonction remplacée par-dessus (« const x = window.f; window.f = function… ») : les ajouts passent par crochet().
for (const file of scriptFiles) assert.ok(!/=\s*window\.[A-Za-z]+;\s*\n?\s*(?:if[^\n]*\n\s*)?window\.[A-Za-z]+\s*=\s*function/.test(fs.readFileSync(file, 'utf8')), 'Fonction remplacée par-dessus dans ' + file);
const swSource = fs.readFileSync('sw.js', 'utf8');
for (const file of scriptFiles) assert.ok(swSource.includes("'./" + file + "'"), 'Script absent du cache hors ligne : ' + file);

assert.ok(script, 'Script absent');
new Function(script);

assert.equal(lib.exercices.length, baseline.nombre_fiches, 'Nombre de fiches différent de la référence d’intégrité');
assert.equal(lib.exercices.length, Object.keys(baseline.fiches).length, 'La référence ne protège pas toutes les fiches');
const ids = lib.exercices.map(e => e.id);
const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
for (const id of new Set(duplicateIds)) assert.fail(`Fiche ${id}, champ « id » : identifiant dupliqué`);
const originCounts = {};
for (const e of lib.exercices) { const origin = e.origine || '(absente)'; originCounts[origin] = (originCounts[origin] || 0) + 1; }
const sortedOriginCounts = Object.fromEntries(Object.entries(originCounts).sort(([a],[b]) => a.localeCompare(b)));
assert.deepEqual(sortedOriginCounts, baseline.comptages_origine, 'Répartition des fiches par origine différente de la référence');

assert.ok(lib.exercices.filter(e => e.origine === 'notes_personnelles' && e.regle_clarifiee).length >= 22, 'Pas assez de règles personnelles clarifiées');
for (const e of lib.exercices) assert.equal(typeof e.texte_original, 'string', `Fiche ${e.id}, champ « texte_original » : doit être une chaîne`);
for (const fn of ['generate','refreshEditor','moveExercise','changeMinutes','replaceExercise','removeExercise','clearSession','exportSession','importSession','liveNext','livePrevious','liveToggle','loadLibrary']) assert.ok(script.includes('function '+fn+'('), 'Fonction manquante : '+fn);
for (const name of ['seance','jeux','groupes','historique','live']) assert.ok(html.includes('id="'+name+'"'), 'Section absente : '+name);
for (const name of ['principes','cahier','random','public','plan','manualGame','libraryStatus','liveStart','randomExerciseUse']) assert.ok(html.includes('id="'+name+'"'), 'Élément absent : '+name);
for (const file of ['sw.js','manifest.webmanifest','icon.svg']) assert.ok(fs.existsSync(file), 'Fichier manquant : '+file);
for (const e of lib.exercices) {
  assert.ok(e.id && e.titre, `Fiche ${e.id || '(sans id)'}, champ « id/titre » : fiche mal formée`);
  assert.equal(typeof e.eligible_generateur, 'boolean', `Fiche ${e.id}, champ « eligible_generateur » : booléen attendu`);
}
assert.ok(lib.exercices.some(e => e.eligible_generateur), 'Le générateur ne possède aucune fiche éligible');
const durationStart = html.indexOf('<select id="duration" aria-label="Durée de la séance">');
const durationEnd = html.indexOf('</select>', durationStart);
const durationMarkup = durationStart < 0 || durationEnd < 0 ? '' : html.slice(durationStart, durationEnd);
const durationOptions = [...durationMarkup.matchAll(/<option value="(\d+)"/g)].map(match => Number(match[1]));
assert.equal(durationOptions.length, 18, 'Le menu doit proposer 18 durées');
assert.equal(durationOptions[0], 35, 'La durée minimale doit être de 35 minutes');
assert.equal(durationOptions.at(-1), 120, 'La durée maximale doit être de 120 minutes');
assert.ok(durationOptions.every((duration, index) => index === 0 || duration - durationOptions[index - 1] === 5), 'Les durées doivent progresser par pas de 5 minutes');
assert.match(durationMarkup, /value="55" selected/, 'La durée par défaut doit être de 55 minutes');
assert.ok(script.includes('function buildTimelineMinutes(duration)'), 'Répartition dynamique des durées absente');
const timelineSource = script.match(/function buildTimelineMinutes\(duration\)\{[\s\S]*?\n\}/);
assert.ok(timelineSource, 'La fonction de répartition des durées doit pouvoir être isolée pour les tests');
const buildTimelineMinutes = new Function(timelineSource[0] + '; return buildTimelineMinutes;')();
for (let duration = 35; duration <= 120; duration += 5) {
  const parts = buildTimelineMinutes(duration);
  assert.equal(parts.length, 5, `Séance de ${duration} min : cinq étapes attendues`);
  assert.ok(parts.every(minutes => Number.isInteger(minutes) && minutes >= 5 && minutes % 5 === 0), `Séance de ${duration} min : chaque étape doit être un multiple de 5 positif`);
  assert.equal(parts.reduce((sum, minutes) => sum + minutes, 0), duration, `Séance de ${duration} min : le total doit rester exact`);
  assert.ok(parts[4] >= 15, `Séance de ${duration} min : la scène finale doit durer au moins 15 minutes`);
}

assert.ok(/function buildPrincipalObjective\(games(?:,parts=\[\])?\)/.test(script), 'Objectif pédagogique principal absent');
assert.ok(script.includes('function coachDetailsHtml(') && script.includes('class="coach-quick"') && script.includes('🎓 Consigne') && script.includes('📖 Explication complète du jeu'),'Fiche d’accompagnement pédagogique absente des exercices de séance');
assert.ok(/buildPrincipalObjective\(selectedGames(?:,parts)?\)/.test(script), 'Objectif calculé à partir des exercices sélectionnés absent');
for (const feature of ['touchstart','touchend','Date.now()-liveAnchor','impro-favorites','impro-recent-games','serviceWorker.register','planSummary']) assert.ok(html.includes(feature), 'Fonction manquante : '+feature);
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
assert.equal(manifest.display,'standalone','Manifest : champ « display » doit valoir standalone');
assert.ok(fs.readFileSync('sw.js','utf8').includes('library.json'),'Service worker : bibliothèque absente du cache');
assert.ok(fs.existsSync('schemas.json'), 'Schémas pédagogiques absents');
const schemaData = JSON.parse(fs.readFileSync('schemas.json', 'utf8'));
assert.equal(Object.keys(schemaData.fiches || {}).length, 14, 'Les schémas : 13 du premier lot, plus 3-23 (positions sur scène)');
const supportedSchemaTypes = new Set(['circle-transmission','circle-duel','circle-direction','diamond-leader','square-pairs','four-zones','two-lines','stage-entries','line-center-pair','stage-grid-levels']);
for (const [id, schema] of Object.entries(schemaData.fiches)) {
  assert.ok(lib.exercices.some(exercice => exercice.id === id), `Schéma sans fiche correspondante : ${id}`);
  assert.ok(schema && typeof schema.type === 'string' && supportedSchemaTypes.has(schema.type), `Type de schéma non rendu : ${id} (${schema?.type})`);
  assert.ok(typeof schema.caption === 'string' && schema.caption.trim().length > 0, `Légende de schéma absente : ${id}`);
}
assert.ok(schemaData.fiches['1-12'].caption.includes('quatre') && schemaData.fiches['1-12'].caption.includes('huit'), 'Le schéma 1-12 doit rappeler le doublement des frappes');
assert.ok(schemaData.fiches['1-42'].caption.includes('libéré'), 'Le schéma 1-42 doit rappeler la délivrance');
assert.ok(schemaData.fiches['1-49'].caption.includes('pile') && schemaData.fiches['1-49'].caption.includes('avance'), 'Le schéma 1-49 doit rappeler le signal et l’avancée de l’équipe');
assert.ok(fs.readFileSync('sw.js','utf8').includes('schemas.json'), 'Service worker : schémas absents du cache');
assert.ok(html.includes('id="guidedDuration"') && !html.includes('data-ambiance') && !script.includes('applyAmbiances'), 'Préparation guidée absente ou bloc ambiances encore présent');
assert.ok(fs.readFileSync('styles.css','utf8').includes('label[hidden]'), 'Les labels masqués doivent rester masqués malgré les styles globaux');
const stylesheet = fs.readFileSync('styles.css','utf8');
assert.ok(stylesheet.includes('@page{size:A4'), 'Mise en page A4 à l’impression absente');
assert.ok(stylesheet.includes('@media print{') && stylesheet.includes('#plan>.card'), 'Styles d’impression des séances absents');
assert.ok(stylesheet.includes('.exercise-schema svg{max-width:32mm'), 'Les schémas doivent être adaptés à l’impression');
assert.ok(script.includes('const SLIDER_GROUPS='), 'Regroupement des six curseurs absent');
{ const groups=[...script.match(/const SLIDER_GROUPS=(\[[^;]*\]);/)[1].matchAll(/cats:\[([^\]]*)\]/g)].map(m=>m[1].split(',').map(x=>x.trim().replace(/['"]/g,'')));
  const cats=script.match(/const IMPRO_CATEGORIES=(\[[^\]]*\])/)[1].split(',').map(x=>x.trim().replace(/[\[\]"']/g,''));
  assert.strictEqual(groups.length,6,'Il doit y avoir six curseurs');
  assert.deepStrictEqual(groups.flat().sort(),[...cats].sort(),'Chaque catégorie doit appartenir à un et un seul curseur'); }
assert.ok(script.includes("function resetDynamics(){") && !script.includes('data-ambiance'), 'La réinitialisation des curseurs est absente');
assert.ok(script.includes("localStorage.setItem('impro-session-dynamics-v1'") && script.includes("localStorage.setItem('impro-random-dynamics-v1'"), 'Persistance partagée des curseurs absente');
assert.ok(script.includes("other.value=n") && script.includes("document.getElementById('dynamic'+i)"), 'Synchronisation des curseurs entre les deux générateurs absente');
assert.ok(html.includes('min-height:44px') || fs.readFileSync('styles.css','utf8').includes('min-height:44px'), 'Cibles tactiles de 44 px absentes');

// D37 : plus de tirage sur l’Accueil (doublon avec Exercice aléatoire), place à la prochaine séance et au principe du jour.
assert.ok(!script.includes('function quickDraw(') && script.includes('function homeRender(') && !html.includes('id="homeNext"') && html.includes('id="homeChallenge"') && html.includes('id="homePrinciple"'), 'Accueil : échauffement, principe du jour et défi du jour attendus, sans tirage ni séance');


for (const e of lib.exercices) {
  assert.ok(e.conseils_animation, `Fiche ${e.id}, champ « conseils_animation » : conseils manquants`);
  for (const key of ['consigne_courte','variante_facile','variante_difficile','points_vigilance','statut']) assert.ok(e.conseils_animation[key], `Fiche ${e.id}, champ « conseils_animation.${key} » : conseil manquant`);
}
assert.ok(html.includes('Fiche animateur'),'Fiches animateur absentes');
assert.ok(script.includes('<div class="fiche-more-body">'+"'"+'+schemaMarkup([ex.titre])+'), 'Les schémas doivent aussi être disponibles dans les fiches coach (repli « Voir la fiche complète »)');
assert.equal(lib.categories_pedagogiques.length,10,'Nombre de catégories pédagogiques inattendu');
const categories = ['Énergie','Écoute','Corps','Construction','Scène','Émotions','Amusement','Lâcher-prise','Cohésion','Imaginaire'];
assert.deepEqual(lib.categories_pedagogiques,categories,'Liste des catégories pédagogiques modifiée');
assert.ok(!lib.categories_pedagogiques.includes('Concentration'),'Concentration ne doit pas être une catégorie pédagogique');
for (const e of lib.exercices.filter(item => item.eligible_generateur)) {
  assert.ok(categories.includes(e.objectif_pedagogique), `Fiche ${e.id}, champ « objectif_pedagogique » : catégorie de génération inconnue « ${e.objectif_pedagogique} »`);
  assert.ok(!(e.categories_secondaires || []).includes('Concentration'), `Fiche ${e.id}, champ « categories_secondaires » : Concentration est interdite dans les catégories de génération`);
}
for (const category of categories) assert.ok(html.includes('<option>'+category+'</option>') && html.includes('"'+category+'"'), 'Catégorie absente du flux : '+category);
assert.ok(!html.includes('<option>Concentration</option>'),'Catégorie non reconnue encore présente dans le filtre');

const firstNameGame = lib.exercices.find(e => e.id === '2-36');
assert.ok(firstNameGame, 'Fiche 2-36 absente');
assert.equal(firstNameGame.statut,'validée par le coach','Fiche 2-36, champ « statut » inattendu');
assert.equal(firstNameGame.eligible_generateur,true,'Fiche 2-36, champ « eligible_generateur » inattendu');
assert.equal(firstNameGame.objectif_pedagogique,'Écoute','Fiche 2-36, champ « objectif_pedagogique » inattendu');
assert.deepEqual(firstNameGame.categories_secondaires,['Cohésion','Énergie'],'Fiche 2-36, champ « categories_secondaires » inattendu');
// 2-20 « Take et give le focus » est devenue un principe, avec le texte d’Alexis.
assert.ok(!lib.exercices.some(e => e.id === '2-20'), 'Fiche 2-20 : doit être retirée des exercices');
assert.ok(lib.principes_improvisation.some(p => p.titre === 'Take et give le focus' && p.texte_original === 'Take et give le focus' && p.detail.includes('s’effacer en regardant son partenaire')), 'Principe « Take et give le focus » absent');
assert.ok(!lib.exercices.some(e => e.id === '3-2'), 'Fiche 3-2 « Impro libre » : doit être retirée');
assert.ok(!lib.exercices.some(e => e.origine === 'recherche_web'), 'Les exercices issus de recherches externes doivent être retirés');
assert.ok(!('sources_externes' in lib), 'La section sources_externes doit être retirée');

for (const e of lib.exercices) {
  if (e.categories_secondaires) {
    assert.ok(Array.isArray(e.categories_secondaires), `Fiche ${e.id}, champ « categories_secondaires » : tableau attendu`);
    for (const category of e.categories_secondaires) {
      assert.ok(categories.includes(category), `Fiche ${e.id}, champ « categories_secondaires » : catégorie inconnue « ${category} »`);
      assert.notEqual(category,e.objectif_pedagogique,`Fiche ${e.id}, champ « categories_secondaires » : doublon de l’objectif principal`);
    }
  }
}
assert.ok(script.includes('(x.g[11]||[]).includes(cat)'),'Filtre secondaire absent');
assert.ok(script.includes('function gameAffinity(g,category)'),'Prise en compte des catégories secondaires absente');
assert.ok(script.includes('SOFT_TIMELINE') && script.includes('chooseTimelineGame'),'Timeline souple manquante');
for (let i=0;i<6;i++) assert.ok(html.includes('id="dynamic'+i+'"'),'Curseur dynamique absent : '+i);
assert.ok(!html.includes('id="dynamic6"') && !html.includes('id="randomDynamic6"'),'Il ne doit plus y avoir que six curseurs');
assert.ok(script.includes('buildTimelineMinutes(duration)') && /buildPrincipalObjective\(selectedGames(?:,parts)?\)/.test(script), 'Générateur adaptatif et objectif pédagogique absents');

assert.ok(script.includes('impro-session-dynamics-v1') && script.includes('impro-random-dynamics-v1') && script.includes('chooseDynamicGame'),'Curseurs indépendants absents');
assert.ok(html.includes('welcome-tutorial') && ['Tire un exercice','Prépare ta séance','Anime avec la régie'].every(step => html.includes(step)),'Tutoriel d’accueil absent');
assert.equal(lib.ressource_cahier_coach.listes.Mot.length,20,'Liste de mots du cahier de coach : longueur inattendue');
for (const word of ['Transmission','Crépitement','Mirage']) assert.ok(lib.ressource_cahier_coach.listes.Mot.includes(word),'Mot du cahier de coach manquant : '+word);
assert.ok(html.includes('id="randomExerciseCategories"') && html.includes('function pickRandomExercise(') && html.includes('function useRandomExercise('),'Générateur d’exercice aléatoire absent');
for (let i=0;i<6;i++) assert.ok(html.includes('id="randomDynamic'+i+'"'),'Curseur du générateur absent : '+i);
assert.ok(script.includes('function getRandomDynamics()') && script.includes('function updateRandomDynamic(i)'),'Priorités du générateur absentes');
assert.ok(html.includes('Object.prototype.hasOwnProperty.call(DRAW_DEFAULTS,category)'),'Les listes du cahier ne doivent pas créer de catégories de tirage inconnues');


const sw = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
// La version du cache change à chaque livraison : on vérifie qu'elle existe
// et que l'URL d'enregistrement porte la même version (sinon iPhone garde l'ancien cache).
const cacheVersion = (sw.match(/const CACHE='impro-lab-offline-(v\d+[\w-]*)'/) || [])[1];
assert.ok(cacheVersion, 'Version du cache hors ligne introuvable');
assert.ok(new RegExp("serviceWorker\\.register\\('\\./sw\\.js\\?v=\\d{8}-" + cacheVersion + "'").test(html), 'L’URL du service worker doit porter la version du cache ('+cacheVersion+')');
for (const asset of ['./index.html','./styles.css','./schemas.json','./library.json']) {
  assert.ok(sw.includes("'"+asset+"'"), 'Ressource essentielle absente du cache hors ligne : '+asset);
}
assert.ok(sw.includes("{ignoreSearch:true}"), 'Le cache hors ligne doit ignorer les paramètres de requête');
assert.ok(sw.includes("caches.delete(k)"), 'Le service worker doit supprimer les anciens caches');

console.log('IMPRO LAB : contrôles statiques et cohérence des données OK');
console.log('Timeline souple et six curseurs OK');

// Usages tirés des commentaires de revue d'Alexis (D17) : tableaux de libellés non vides.
for (const e of lib.exercices) if ('usages' in e) {
  assert.ok(Array.isArray(e.usages) && e.usages.length > 0, `Fiche ${e.id}, champ « usages » : tableau non vide attendu`);
  for (const u of e.usages) assert.ok(typeof u === 'string' && u.trim() === u && u.length > 0, `Fiche ${e.id}, champ « usages » : libellé invalide`);
}
assert.ok(lib.exercices.filter(e => (e.usages || []).includes('spectacle')).length >= 4, 'Usages : jeux de spectacle attendus');
const idsSet = new Set(lib.exercices.map(e => e.id));
for (const e of lib.exercices) if ('jamais_avec' in e) {
  assert.ok(Array.isArray(e.jamais_avec) && e.jamais_avec.length > 0, `Fiche ${e.id}, champ « jamais_avec » : tableau non vide attendu`);
  for (const other of e.jamais_avec) {
    assert.ok(idsSet.has(other) && other !== e.id, `Fiche ${e.id}, « jamais_avec » : identifiant inconnu ${other}`);
    const back = lib.exercices.find(x => x.id === other);
    assert.ok((back.jamais_avec || []).includes(e.id), `Fiches ${e.id} et ${other} : lien « jamais_avec » à rendre réciproque`);
  }
}
for (const [a, b] of [['2-25', '1-14'], ['2-17', '1-58'], ['2-14', '1-56']]) assert.ok((lib.exercices.find(e => e.id === a).jamais_avec || []).includes(b), `Doublon ${a} / ${b} : ne doivent pas tomber dans la même séance`);
for (const id of ['2-24', '2-28', '2-32', '2-33']) assert.ok(!/reste à (préciser|confirmer)|mentionnée dans la note originale/.test(lib.exercices.find(e => e.id === id).regle_clarifiee), `Fiche ${id} : la règle doit intégrer le commentaire de revue`);
