// IMPRO LAB : Séance : curseurs, timeline, objectifs, générateur, éditeur, favoris, export et import, historique.
// Sorti d’index.html sans modification (D49). Les fichiers js/ se chargent dans l’ordre de leur numéro.
const IMPRO_CATEGORIES=["Énergie","Écoute","Corps","Construction","Scène","Émotions","Amusement","Lâcher-prise","Cohésion","Imaginaire"];
const DEFAULT_DYNAMICS={"Énergie":3,"Écoute":3,"Corps":3,"Construction":3,"Scène":4,"Émotions":2,"Amusement":4,"Lâcher-prise":3,"Cohésion":4,"Imaginaire":3};
const SLIDER_GROUPS=[{name:'Énergie',cats:['Énergie','Corps']},{name:'Écoute',cats:['Écoute','Cohésion']},{name:'Construction',cats:['Construction']},{name:'Scène',cats:['Scène','Émotions']},{name:'Imaginaire',cats:['Imaginaire']},{name:'Amusement',cats:['Amusement','Lâcher-prise']}];
function groupDefault(i){const c=SLIDER_GROUPS[i].cats;return Math.round(c.reduce((t,x)=>t+DEFAULT_DYNAMICS[x]*20,0)/c.length)}
function groupFromSaved(i,saved){const vals=[];for(const c of SLIDER_GROUPS[i].cats){if(Object.prototype.hasOwnProperty.call(saved,c)){const v=Number(saved[c]);if(Number.isFinite(v))vals.push(v)}}const v=vals.length?Math.round(vals.reduce((t,x)=>t+x,0)/vals.length):groupDefault(i);return Math.max(0,Math.min(100,v))}
function saveGroupValue(i,n){try{const saved=JSON.parse(localStorage.getItem('impro-session-dynamics-v1')||'{}');SLIDER_GROUPS[i].cats.forEach(c=>{saved[c]=n});localStorage.setItem('impro-session-dynamics-v1',JSON.stringify(saved));localStorage.setItem('impro-random-dynamics-v1',JSON.stringify(saved))}catch{}}
function getDynamics(){const values={};SLIDER_GROUPS.forEach((g,i)=>{const v=Number(document.getElementById('dynamic'+i).value);g.cats.forEach(c=>{values[c]=v})});return values}
function gameAffinity(g,category){return g[1]===category?3:(g[11]||[]).includes(category)?1:0}
function flexibleScorePick(scored){
 if(!scored.length)return null;
 const values=scored.map(x=>x.score),best=Math.max(...values),low=Math.min(...values),spread=best-low;
 // On garde une large zone de choix : les critères orientent le tirage sans l'enfermer.
 const tolerance=Math.max(4,spread*0.58,Math.abs(best)*0.32);
 let shortlist=scored.filter(x=>x.score>=best-tolerance);
 if(shortlist.length<Math.min(12,scored.length))shortlist=scored.slice().sort((a,b)=>b.score-a.score).slice(0,Math.min(12,scored.length));
 return shortlist[Math.floor(Math.random()*shortlist.length)].g;
}
function chooseDynamicGame(pool,slot,weights,counts,history){
 const recent=new Set(history.slice(0,20));
 const fresh=pool.filter(g=>!recent.has(g[0]));
 const source=fresh.length>=Math.min(8,pool.length)?fresh:pool;
 const scored=source.map(g=>{let score=0;for(const c of IMPRO_CATEGORIES)score+=(weights[c]||0)*gameAffinity(g,c);score+=gameAffinity(g,slot)*8;score-=(counts[g[0]]||0)*3;if(recent.has(g[0]))score-=Math.max(8,Math.abs(score)*0.25);return {g,score}});
 return flexibleScorePick(scored)||pool[Math.floor(Math.random()*pool.length)];
}
function chooseTimelineGame(pool,stage,weights,counts,history,freedom=0){
 const recent=new Set(history);
 const fb=readGroupFeedback();
 const fresh=pool.filter(g=>!recent.has(g[0]));
 const source=fresh.length>=Math.min(8,pool.length)?fresh:(pool.length>1?pool: fresh);
 if(freedom>=3){
  // Après trois séances de suite avec les mêmes réglages, la diversité prend le dessus.
  return source[Math.floor(Math.random()*source.length)]||pool[Math.floor(Math.random()*pool.length)];
 }
 const scored=source.map(g=>{
  let score=0;
  const sliderInfluence=freedom>=2?0.12:freedom===1?0.4:1;
  for(const c of IMPRO_CATEGORIES)score+=(weights[c]||0)/20*gameAffinity(g,c)*sliderInfluence;
  const timelineFit=Math.max(...stage.focus.map(c=>gameAffinity(g,c)*(0.65+(weights[c]||0)/100)));
  score+=timelineFit*3.5*sliderInfluence;
  score+=(weights[g[1]]||0)/100*0.7*sliderInfluence;
  score-=(counts[g[0]]||0)*2;
  score+=gameFeedbackBonus(g[0],fb);
  if(recent.has(g[0]))score-=10;
  return {g,score};
 });
 return flexibleScorePick(scored)||source[Math.floor(Math.random()*source.length)]||pool[Math.floor(Math.random()*pool.length)];
}
function updateDynamic(i){const el=document.getElementById('dynamic'+i);const n=Number(el.value);document.getElementById('dynamicValue'+i).textContent=n+' %';el.style.setProperty('--fill',n+'%');const other=document.getElementById('randomDynamic'+i);if(other){other.value=n;document.getElementById('randomDynamicValue'+i).textContent=n+' %';other.style.setProperty('--fill',n+'%')}saveGroupValue(i,n)}
function resetDynamics(){for(let i=0;i<SLIDER_GROUPS.length;i++){document.getElementById('dynamic'+i).value=groupDefault(i);updateDynamic(i)}}
function initDynamics(){let saved={};try{saved=JSON.parse(localStorage.getItem('impro-session-dynamics-v1')||'{}')}catch{}for(let i=0;i<SLIDER_GROUPS.length;i++){document.getElementById('dynamic'+i).value=groupFromSaved(i,saved);updateDynamic(i)}}
const SOFT_TIMELINE=[
 {name:'Mise en énergie',focus:['Énergie','Corps','Amusement','Lâcher-prise']},
 {name:'Connexion collective',focus:['Écoute','Cohésion','Lâcher-prise','Amusement']},
 {name:'Exploration',focus:['Corps','Émotions','Construction','Imaginaire']},
 {name:'Improvisation',focus:['Scène','Construction','Émotions','Imaginaire','Écoute']},
 {name:'Scène finale',focus:['Scène','Construction','Écoute','Émotions','Imaginaire']}];
function timelineCategory(stage,weights){const ranked=stage.focus.map(c=>({c,score:weights[c]||0})).sort((a,b)=>b.score-a.score);return ranked[0].score>0?ranked[0].c:stage.focus[0]}
function buildTimelineMinutes(duration){
 const units=Math.round(duration/5);
 const finalUnits=Math.min(units-4,Math.max(3,Math.round(units*0.35)));
 const firstUnits=units-finalUnits;
 const weights=[1,1.2,1.3,1.5];
 const extras=firstUnits-4;
 const exact=weights.map(w=>extras*w/weights.reduce((a,b)=>a+b,0));
 const allocation=exact.map(Math.floor);
 let left=extras-allocation.reduce((a,b)=>a+b,0);
 const order=exact.map((v,i)=>({i,rem:v-Math.floor(v)})).sort((a,b)=>b.rem-a.rem);
 for(let i=0;i<left;i++)allocation[order[i].i]++;
 return allocation.map(n=>(n+1)*5).concat(finalUnits*5);
}
// D49 — Des plans qui tiennent dans la durée réelle.
// L'installation et le rangement sont déduits de la durée ; la clôture est une carte fixe, toujours en dernier.
// Le jeu se répartit sur le temps restant, au prorata de buildTimelineMinutes (3 min minimum par exercice).
const PLAN_TIMING_KEY='impro-plan-timing-v1';
const PLAN_TIMING_DEFAULT={setup:5,closing:3};
function planTiming(){let v={};try{v=JSON.parse(localStorage.getItem(PLAN_TIMING_KEY)||'{}')||{}}catch{}const n=(x,d,min,max)=>{const k=Number(x);return Number.isInteger(k)&&k>=min&&k<=max?k:d};return{setup:n(v.setup,PLAN_TIMING_DEFAULT.setup,0,30),closing:n(v.closing,PLAN_TIMING_DEFAULT.closing,1,15)}}
function planTimingRender(){const t=planTiming();const a=document.getElementById('planSetup'),b=document.getElementById('planClosing');if(a)a.value=t.setup;if(b)b.value=t.closing}
function planTimingSave(){const a=document.getElementById('planSetup'),b=document.getElementById('planClosing');const t={setup:Math.max(0,Math.min(30,Math.round(Number(a?.value)||0))),closing:Math.max(1,Math.min(15,Math.round(Number(b?.value)||PLAN_TIMING_DEFAULT.closing)))};try{localStorage.setItem(PLAN_TIMING_KEY,JSON.stringify(t))}catch{}planTimingRender();const c=document.querySelector('#plan>.card.plan-closing small');if(c)c.textContent=c.textContent.replace(/\d+/,t.closing);if(planCards().length)persistPlan()}
function fitMinutes(base,total){const sum=base.reduce((a,b)=>a+b,0)||1;const exact=base.map(m=>m*total/sum);const out=exact.map(x=>Math.max(3,Math.floor(x)));let diff=total-out.reduce((a,b)=>a+b,0);const order=exact.map((x,i)=>({i,r:x-Math.floor(x)})).sort((a,b)=>b.r-a.r||b.i-a.i);for(let k=0;diff>0;k++,diff--)out[order[k%order.length].i]++;while(diff<0){const j=out.indexOf(Math.max(...out));out[j]--;diff++}return out}
const CLOSING_TITLE='Clôture';
function closingCardHtml(minutes){return '<div class="card plan-closing" data-role="closing"><small>'+minutes+' min · Clôture</small><h3 class="exercise-title">'+CLOSING_TITLE+'</h3><p>Cercle de clôture : chacun dit en une phrase ce qu’il garde de la séance. Toujours en dernier, jamais raccourcie par le générateur.</p></div>'}
function isClosingCard(c){return !!c&&(c.dataset.role==='closing'||c.classList.contains('plan-closing'))}
function closingCard(){return planCards().find(isClosingCard)||null}
// Copie les marques de la séance (clôture, « à sauter si retard ») lors d'une relecture sûre du plan.
function planMarksCopy(from,to){if(isClosingCard(from)){to.classList.add('plan-closing');to.dataset.role='closing'}else if(from.dataset.skip==='1')to.dataset.skip='1'}
function toggleSkip(i){const cards=planCards(),c=cards[i];if(!c||isClosingCard(c))return;const on=c.dataset.skip!=='1';cards.forEach(x=>delete x.dataset.skip);if(on)c.dataset.skip='1';persistPlan()}
function cardMinutes(c){return +(c.querySelector(':scope>small')?.textContent.match(/\d+/)?.[0]||5)}
function gameOfCard(c){const t=(c.querySelector('h3')?.textContent||'').trim();return Array.isArray(data)?data.find(g=>displayTitle(g[0])===t||g[0]===t)||null:null}
// Déroulé : écrit à partir des cartes réellement présentes, dans leur ordre, avec la catégorie de chaque jeu.
function planFlowText(){const cards=planCards().filter(c=>!isClosingCard(c));if(!cards.length)return'';const item=c=>{const g=gameOfCard(c);const t=(c.querySelector('h3')?.textContent||'').trim();return '« '+t+' »'+(g&&g[1]?' ('+g[1]+')':'')};const items=cards.map(item);let s='On démarre avec '+items[0]+'.';if(items.length>2)s+=' On enchaîne avec '+(items.length>3?items.slice(1,-2).join(', ')+', puis '+items.at(-2):items[1])+'.';if(items.length>1)s+=' '+(items.length>2?'On termine':'On poursuit')+' avec '+items.at(-1)+'.';if(closingCard())s+=' La clôture ferme la séance.';return s}
function planFlowSync(){const obj=document.querySelector('#plan>.card.session-objective');if(!obj)return;let fold=obj.querySelector('details.objective-fold');if(!fold){fold=document.createElement('details');fold.className='objective-fold';const s=document.createElement('summary');s.textContent='🧭 Déroulé de la séance';fold.append(s);obj.append(fold)}const text=planFlowText();fold.querySelectorAll(':scope>p').forEach(p=>p.remove());const p=document.createElement('p');p.className='plan-flow';p.textContent=text;fold.append(p);fold.hidden=!text}
// Jeux récents : un titre une seule fois, le plus récent d'abord, sans espaces en trop.
function recentGamesClean(list){const seen=new Set(),out=[];for(const x of Array.isArray(list)?list:[]){if(typeof x!=='string')continue;const t=x.trim();if(t&&!seen.has(t)){seen.add(t);out.push(t)}}return out}
function recentGamesRead(){try{return recentGamesClean(JSON.parse(localStorage.getItem('impro-recent-games')||'[]'))}catch{return[]}}
function recentGamesWrite(list){try{localStorage.setItem('impro-recent-games',JSON.stringify(recentGamesClean(list).slice(0,80)))}catch{}}
// Régie : titres dont le chrono a été lancé pour la séance en cours (sert au journal, D49).
const LIVE_PLAYED_KEY='impro-live-played-v1';
function livePlayedRead(){try{const v=JSON.parse(localStorage.getItem(LIVE_PLAYED_KEY)||'[]');return Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,60):[]}catch{return[]}}
function livePlayedMark(t){if(!t)return;const a=livePlayedRead();if(a.includes(t))return;a.push(t);try{localStorage.setItem(LIVE_PLAYED_KEY,JSON.stringify(a))}catch{}}
function livePlayedClear(){try{localStorage.removeItem(LIVE_PLAYED_KEY)}catch{}}
const OBJECTIVE_GUIDANCE={
 'Énergie':['Mettre le groupe en disponibilité de jeu et installer une énergie commune.','Les exercices retenus invitent chacun à s’engager dans l’action, sans chercher la performance.','À observer : participation de tous, intensité ajustée et plaisir de jouer.'],
 'Écoute':['Développer l’écoute active et la capacité à rebondir sur les propositions des partenaires.','Les jeux sélectionnés valorisent l’attention, les réactions et la construction à plusieurs.','À observer : des propositions accueillies et réutilisées plutôt que simplement juxtaposées.'],
 'Corps':['Faire du corps et de l’espace des ressources pour jouer et raconter.','Les exercices invitent à varier les postures, les déplacements et les présences scéniques.','À observer : des choix physiques lisibles et adaptés à l’espace partagé.'],
 'Construction':['Apprendre à faire avancer une improvisation avec des propositions concrètes et cohérentes.','Les exercices accompagnent le groupe dans l’installation d’une situation puis son évolution.','À observer : des éléments repris, des relations qui se précisent et une progression perceptible.'],
 'Scène':['Réinvestir les outils travaillés dans une scène jouée collectivement.','Les exercices préparent les comédiens à poser une situation, écouter leurs partenaires et faire évoluer l’action.','À observer : une scène compréhensible, des enjeux qui avancent et une fin assumée.'],
 'Émotions':['Explorer des émotions lisibles et leur influence sur les relations entre personnages.','Les jeux invitent à nuancer les réactions et à laisser les émotions transformer la scène.','À observer : des émotions incarnées, évolutives et au service de la situation.'],
 'Amusement':['Installer le plaisir de jouer et le droit d’essayer sans peur de l’erreur.','Les exercices favorisent la spontanéité, les surprises et l’engagement de chacun.','À observer : une participation libre, des propositions osées et une écoute bienveillante.'],
 'Lâcher-prise':['Oser proposer, accepter l’imprévu et renoncer à tout contrôler.','Les jeux entraînent le groupe à accueillir les idées qui surgissent et à s’y adapter.','À observer : des réponses spontanées et des propositions acceptées sans blocage.'],
 'Cohésion':['Renforcer la confiance et le sentiment de jouer ensemble.','Les exercices demandent aux participants de se soutenir et de faire une place à chacun.','À observer : une attention collective, des relais entre joueurs et une réussite partagée.'],
 'Imaginaire':['Développer la capacité à inventer un univers et à le rendre concret pour le public.','Les exercices stimulent les images, les personnages et les détails qui nourrissent la fiction.','À observer : des propositions précises, partagées et réutilisées dans le jeu.']
};
function buildPrincipalObjective(games,parts=[]){
 const scores={};
 games.forEach(g=>{
  const primary=g[1];
  if(primary)scores[primary]=(scores[primary]||0)+3;
  (Array.isArray(g[11])?g[11]:[]).forEach(c=>{scores[c]=(scores[c]||0)+1});
 });
 const ranked=Object.keys(scores).sort((a,b)=>(scores[b]-scores[a])||((getDynamics()[b]||0)-(getDynamics()[a]||0)));
 const category=ranked[0]||'Scène';
 const goals={
  'Énergie':'mettre le groupe en disponibilité de jeu et installer une énergie commune',
  'Écoute':'développer l’écoute collective et la capacité à rebondir sur les propositions des partenaires',
  'Corps':'faire du corps et de l’espace des ressources pour jouer et raconter',
  'Construction':'apprendre à faire avancer une improvisation avec des propositions concrètes et cohérentes',
  'Scène':'réinvestir les outils travaillés dans une scène jouée collectivement',
  'Émotions':'explorer des émotions lisibles et leur influence sur les relations entre personnages',
  'Amusement':'installer le plaisir de jouer et le droit d’essayer sans peur de l’erreur',
  'Lâcher-prise':'oser proposer, accueillir l’imprévu et s’adapter aux idées des partenaires',
  'Cohésion':'renforcer la confiance et le sentiment de jouer ensemble',
  'Imaginaire':'inventer un univers commun et rendre ses détails concrets pour le public'
 };
 const describeRule=g=>{
  let rule=String(g&&g[2]||g&&g[4]||'').replace(/\s+/g,' ').trim();
  if(!rule)return '';
  const first=rule.split(/(?<=[.!?])\s+/)[0].trim();
  rule=first.length>=35&&first.length<=150?first:(rule.length>145?rule.slice(0,142).replace(/\s+\S*$/,'')+'…':rule);
  return rule.replace(/[.!?]+$/,'');
 };
 const quoteGame=(g,i)=>{
  const title=displayTitle(g&&g[0]||'cet exercice');
  const rule=describeRule(g);
  return '<b>'+escapeText(title)+'</b>'+(rule?' — '+escapeText(rule):'');
 };
 if(!games.length)return '<div class="card session-objective"><strong>Fil conducteur de la séance</strong><p>La séance n’a pas encore assez d’exercices pour formuler un objectif pédagogique personnalisé.</p></div>';
 const first=games[0],last=games[games.length-1];
 const middle=games.length>2?games[Math.floor((games.length-1)/2)]:games.length>1?games[1]:null;
 const firstStage=parts[0]&&parts[0][2]?parts[0][2].name:'mise en route';
 const lastStage=parts[games.length-1]&&parts[games.length-1][2]?parts[games.length-1][2].name:'fin de séance';
 const progression=middle&&middle!==first&&middle!==last
  ?'On démarre pendant la phase « '+firstStage+' » avec '+quoteGame(first,0)+'. Puis la phase intermédiaire s’appuie sur '+quoteGame(middle,1)+', pour faire évoluer le travail au-delà du premier exercice.'
  :'On démarre avec '+quoteGame(first,0)+', puis on poursuit avec les autres jeux pour installer progressivement ce travail.';
 const finale=last!==first
  ?'La phase « '+lastStage+' » se termine avec '+quoteGame(last,games.length-1)+'. Elle permet de réinvestir le fil conducteur dans le dernier exercice, en s’appuyant sur sa consigne réelle.'
  :'Le jeu retenu sert de point de départ : ajoute d’autres exercices pour construire une progression jusqu’à une scène finale.';
 return '<div class="card session-objective"><strong>Fil conducteur : '+escapeText(category)+'</strong><p>Aujourd’hui, l’objectif est de '+escapeText(goals[category]||goals['Scène'])+'.</p><details class="objective-fold"><summary>🧭 Déroulé de la séance</summary><p>'+progression+'</p><p>'+finale+'</p></details></div>';
}
// Niveaux (★ à ★★★) issus de la revue d'Alexis : affichage, difficulté progressive et plafond par groupe.
function levelCount(v){const n=(String(v||'').match(/★/g)||[]).length;return n>=1&&n<=3?n:0}
function levelStars(g){const n=g&&g[13]||0;return n?'★'.repeat(n):''}
const STAGE_LEVELS=[[1,2],[1,2],[2],[2,3],[2,3]];
function profileMaxLevel(){const p=GROUP_PROFILES.find(x=>x.id===activeProfileId());return p&&p.maxLevel||3}
function withinGroupLevel(g){return !(g&&g[13])||g[13]<=profileMaxLevel()}
function pairedTitles(g){return g&&Array.isArray(g[15])?g[15]:[]}
function clashesWith(g,titles){return pairedTitles(g).some(t=>titles.includes(t)||titles.includes(displayTitle(t)))}
function capToGroup(list,min){const capped=list.filter(withinGroupLevel);return capped.length>=min?capped:list}
function preferStageLevel(list,i){const want=STAGE_LEVELS[i];if(!want)return list;const preferred=list.filter(g=>!g[13]||want.includes(g[13]));return preferred.length?preferred:list}
function isEligibleGame(g,{includeExternal=true,includeIncomplete=false}={}){return !!(g&&g[6]&&g[5]&&g[2]&&g[2].trim().length>20&&!['notes originales','proposition à valider','à confirmer'].includes((g[12]||'').toLowerCase())&&(includeIncomplete||g[9]!=='incomplète')&&(includeExternal||g[8]==='notes_personnelles'||g[8]==='creation_improlab'||g[8]==='interview_alexis'))}
function generate(){
 syncGuidedControls();
 const duration=+document.getElementById('duration').value;
 const adult=document.getElementById('public').selectedIndex===1;
 const dynamics=getDynamics();
 const timing=planTiming();
 const playable=duration-timing.setup-timing.closing;
 if(playable<SOFT_TIMELINE.length*3){alert('Séance trop courte : '+duration+' min moins '+timing.setup+' min d’installation et '+timing.closing+' min de clôture ne laissent pas 3 min par exercice. Allonge la séance ou réduis l’installation.');return}
 const mins=fitMinutes(buildTimelineMinutes(duration),playable);
 const parts=SOFT_TIMELINE.map((stage,i)=>[timelineCategory(stage,dynamics),mins[i],stage]);
 const allowed=data.filter(g=>isEligibleGame(g,{includeExternal:true,includeIncomplete:true}));
 if(allowed.length<5){alert('Pas assez d’exercices disponibles. Vérifie le statut de la bibliothèque dans l’onglet Jeux.');return}
 const includeExternal=false;
 const excludedForGroup=readExcluded();
 const candidates=capToGroup(allowed.filter(g=>isEligibleGame(g,{includeExternal,includeIncomplete:true})&&!excludedForGroup.includes(g[0])),5);
 if(candidates.length<5){alert('Pas assez de jeux disponibles pour créer une séance.');return}
 let history=recentGamesRead();
 let counts={};try{counts=trimKeys(JSON.parse(localStorage.getItem('impro-game-usage-v1')||'{}')||{})}catch{}
 let rounds=[];try{rounds=JSON.parse(localStorage.getItem('impro-session-rounds-v1')||'[]');if(!Array.isArray(rounds))rounds=[]}catch{}
 const signature=JSON.stringify({duration,includeExternal,dynamics:Object.fromEntries(IMPRO_CATEGORIES.map(c=>[c,Math.round(dynamics[c]||0)]))});
 let sameRun=0;
 for(const round of rounds){if(round.signature===signature)sameRun++;else break}
 const protectedIds=[...new Set(rounds.slice(0,3).flatMap(round=>Array.isArray(round.ids)?round.ids:[]))];
 const selected=[];
 const selectedGames=[];
 let html='';
 const firstSession=!readHistory().some(v=>historyGroupId(v)===activeProfileId());
 const NAME_USAGE='apprentissage des prénoms';
 for(let i=0;i<parts.length;i++){
  const [category,minutes,stage]=parts[i];
  // Contraintes pédagogiques fixes : démarrer avec énergie/lâcher-prise/amusement,
  // et terminer par un exercice dont la catégorie principale est Scène.
  // Les jeux qu'Alexis a étiquetés « chauffe » ou « début de séance » peuvent aussi ouvrir la séance.
  const stageEligible=g=>i===0
   ? ['Énergie','Lâcher-prise','Amusement'].includes(g[1])||gameUsages(g).some(u=>OPENING_USAGES.includes(u))
   : i===parts.length-1 ? g[1]==='Scène' : true;
  let unused=candidates.filter(g=>stageEligible(g)&&isEligibleGame(g,{includeExternal,includeIncomplete:false})&&!selected.includes(g[0])&&!clashesWith(g,selected)&&!protectedIds.includes(g[0])&&!history.slice(0,25).includes(g[0]));
  // Relâcher l'historique avant les séances précédentes, sans relâcher la contrainte pédagogique.
  if(!unused.length)unused=candidates.filter(g=>stageEligible(g)&&isEligibleGame(g,{includeExternal,includeIncomplete:false})&&!selected.includes(g[0])&&!clashesWith(g,selected)&&!protectedIds.includes(g[0]));
  if(!unused.length)unused=candidates.filter(g=>stageEligible(g)&&isEligibleGame(g,{includeExternal,includeIncomplete:false})&&!selected.includes(g[0])&&!clashesWith(g,selected));
  if(!unused.length)break;
  unused=preferStageLevel(unused,i);
  // Première séance d'un groupe : un jeu pour apprendre les prénoms dès l'ouverture (ou à l'étape suivante).
  // La rotation garde la priorité : un jeu de prénoms est préféré s'il n'a pas été proposé récemment (il y en a deux dans la bibliothèque).
  if(firstSession&&i<=1&&!selectedGames.some(x=>gameUsages(x).includes(NAME_USAGE))){const names=candidates.filter(x=>gameUsages(x).includes(NAME_USAGE)&&stageEligible(x)&&isEligibleGame(x,{includeExternal,includeIncomplete:false})&&!selected.includes(x[0])&&!clashesWith(x,selected)&&!protectedIds.includes(x[0])&&!history.slice(0,25).includes(x[0]));if(names.length)unused=names}
  const g=chooseTimelineGame(unused,stage,dynamics,counts,history.concat(protectedIds),sameRun);
  selected.push(g[0]);
  selectedGames.push(g);
  counts[g[0]]=(counts[g[0]]||0)+1;
  const coach=coachDetailsHtml(g[0]);
  // Étiquette : la vraie catégorie du jeu (data-category garde la catégorie visée par l'étape, pour Remplacer).
  html+='<div class="card" data-stage-index="'+i+'" data-category="'+escapeText(category)+'"'+(i===parts.length-2?' data-skip="1"':'')+'><small>'+minutes+' min · '+escapeText(stage.name)+' · '+escapeText(g[1]||category)+(g[13]?' · '+levelStars(g):'')+'</small><h3 class="exercise-title">'+escapeText(displayTitle(g[0]))+'</h3>'+coach+'</div>';
 }
 try{localStorage.setItem('impro-game-usage-v1',JSON.stringify(counts));}catch{}
 recentGamesWrite([...selected,...history]);
 try{localStorage.setItem('impro-session-rounds-v1',JSON.stringify([{signature,ids:selected,at:Date.now()},...rounds].slice(0,12)));}catch{}
 document.getElementById('plan').innerHTML=buildPrincipalObjective(selectedGames,parts)+html+closingCardHtml(timing.closing);
 liveIndex=0;livePlayedClear();persistPlan();liveNotesClear();
 const firstNote=document.getElementById('planSummary');if(firstNote&&firstSession&&selectedGames.some(x=>gameUsages(x).includes(NAME_USAGE)))firstNote.textContent=(firstNote.textContent?firstNote.textContent.trim()+' ':'')+'Première séance avec le groupe '+profileName(activeProfileId())+' : un jeu pour apprendre les prénoms est placé au début.';
declencher('seanceGeneree');
}
function update(){let m=Math.floor(remaining/60),s=remaining%60;document.getElementById('timer').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}function start(){if(interval){clearInterval(interval);interval=null;return}interval=setInterval(()=>{if(remaining>0){remaining--;update()}else{clearInterval(interval);interval=null;alert('Temps écoulé !')}},1000)}function reset(){clearInterval(interval);interval=null;remaining=Math.max(1,+document.getElementById('mins').value||5)*60;update()}function draw(){let a=['Gare','Forêt','Restaurant','Ascenseur','Bibliothèque','Terrain de foot'],b=['Joie','Panique','Jalousie','Sérénité','Embarras'],c=['Touriste perdu','Prof enthousiaste','Pirate vegan','Magicien nul','Voisin'];let pick=x=>x[Math.floor(Math.random()*x.length)];document.getElementById('draw').textContent=pick(a)+' · '+pick(b)+' · '+pick(c)}
function persistPlan(){localStorage.setItem('impro-last-plan',document.getElementById('plan').innerHTML);refreshEditor()}
function readFavorites(){try{const value=JSON.parse(localStorage.getItem('impro-favorites')||'[]');return Array.isArray(value)?(a=>[...new Set(a.filter(x=>typeof x==='string').map(x=>x.trim()).filter(Boolean))])(value):[]}catch{return[]}}
function isFavorite(name){return readFavorites().includes(name)}
function toggleFavorite(i){let name=data[i][0],a=readFavorites();a=a.includes(name)?a.filter(x=>x!==name):[...a,name];try{localStorage.setItem('impro-favorites',JSON.stringify(a))}catch{}renderGames(true)}
function ficheFold(c){const h=c.querySelector(':scope>h3');if(h&&!c.querySelector(':scope>.exercise-aliases')){const a=aliasesHtml(h.textContent.trim());if(a)h.insertAdjacentHTML('afterend',a)}const loose=[...c.children].filter(el=>el.matches('figure.exercise-schema,details.coach-quick,details.coach-attribution'));if(!loose.length){if(h&&!c.querySelector(':scope>details.fiche-more')&&libraryPayload){const html=coachDetailsHtml(h.textContent.trim());if(html){const t=document.createElement('div');t.innerHTML=html;const actions=c.querySelector(':scope>.edit-actions');if(actions)actions.before(...t.childNodes);else c.append(...t.childNodes)}}return}let more=c.querySelector(':scope>details.fiche-more');if(!more){more=document.createElement('details');more.className='fiche-more';more.innerHTML='<summary>📖 Voir la fiche complète</summary><div class="fiche-more-body"></div>';loose[0].before(more)}const body=more.querySelector('.fiche-more-body')||more;loose.forEach(el=>body.append(el))}
function ficheCloseAll(){document.querySelectorAll('details.fiche-more[open]').forEach(d=>d.open=false)}
addEventListener('beforeprint',()=>document.querySelectorAll('details.fiche-more:not([open]),#plan details.objective-fold:not([open])').forEach(d=>{d.open=true;d.dataset.printOpened='1'}));addEventListener('afterprint',()=>document.querySelectorAll('details.fiche-more[data-print-opened],#plan details.objective-fold[data-print-opened]').forEach(d=>{d.open=false;delete d.dataset.printOpened}));
function planCards(){return Array.from(document.querySelectorAll('#plan>.card')).filter(e=>e.querySelector('h3'))}
function refreshEditor(){
 let cards=planCards(),sum=0;
 // La clôture reste la dernière carte, quoi qu'il arrive (ajout à la main, ancien plan, import).
 const closing=cards.find(isClosingCard);if(closing&&cards.at(-1)!==closing){closing.parentNode.append(closing);cards=planCards()}
 const lastMovable=closing?cards.length-2:cards.length-1;
 cards.forEach((c,i)=>{
  ficheFold(c);
  let small=c.querySelector('small'),minutes=+(small?.textContent.match(/\d+/)?.[0]||5);
  let meta=c.querySelector(':scope>.plan-meta');
  if(!meta){meta=document.createElement('div');meta.className='plan-meta';(c.querySelector(':scope>h3')||small||c.firstChild)?.after(meta)}
  const skip=c.dataset.skip==='1'&&!isClosingCard(c);
  meta.innerHTML='<span class="plan-time">'+sum+' à '+(sum+minutes)+' min</span>'+(skip?'<span class="skip-badge">⏭ À sauter si retard</span>':'')+(isClosingCard(c)?'<span class="closing-lock">🔒 Toujours en dernier</span>':'<button type="button" class="skip-toggle" aria-pressed="'+skip+'" aria-label="À sauter si retard : '+escapeText((c.querySelector('h3')?.textContent||'').trim())+'" onclick="toggleSkip('+i+')">'+(skip?'Retirer « à sauter »':'⏭ À sauter si retard ?')+'</button>');
  sum+=minutes;
  let actions=c.querySelector('.edit-actions');
  if(isClosingCard(c)){actions?.remove();return}
  if(!actions){actions=document.createElement('div');actions.className='edit-actions';c.append(actions)}
  actions.innerHTML='<button aria-label="Monter exercice '+(i+1)+'" onclick="moveExercise('+i+',-1)" '+(i===0?'disabled':'')+'>↑</button><button aria-label="Descendre exercice '+(i+1)+'" onclick="moveExercise('+i+',1)" '+(i>=lastMovable?'disabled':'')+'>↓</button><button onclick="changeMinutes('+i+',-1)">− 1 min</button><span>'+minutes+' min</span><button onclick="changeMinutes('+i+',1)">+ 1 min</button><button onclick="replaceExercise('+i+')">🔄 Remplacer</button><button aria-label="Écarter exercice '+(i+1)+' pour ce groupe" title="Ne plus proposer ce jeu à ce groupe" onclick="excludeExercise('+i+')">🚫 Écarter</button><button aria-label="Retirer exercice '+(i+1)+'" onclick="removeExercise('+i+')">✕</button>';
 });
 // Total = jeu + installation et rangement. Au-delà de la durée choisie, le plan est signalé intenable.
 const target=+document.getElementById('duration').value,setup=planTiming().setup,total=sum+setup,diff=total-target;const summary=document.getElementById('planSummary');const n=cards.filter(c=>!isClosingCard(c)).length;
 summary.textContent=cards.length?n+' exercice'+(n>1?'s':'')+(closing?' + clôture':'')+' · '+sum+' min de jeu + '+setup+' min d’installation et rangement = '+total+' minutes / '+target+' minutes'+(diff>0?' · ⚠️ Plan intenable : '+diff+' min de trop. Raccourcis un exercice ou saute celui marqué « à sauter si retard ».':diff<0?' · '+(-diff)+' min de marge':' ✓'):'Aucun exercice dans la séance';
 summary.classList.toggle('plan-warning',cards.length>0&&!!diff);summary.classList.toggle('plan-overflow',cards.length>0&&diff>0);if(cards.length&&diff>0)summary.setAttribute('role','alert');else summary.removeAttribute('role');
 planFlowSync();
}
function moveExercise(i,delta){let cards=planCards(),j=i+delta;if(j<0||j>=cards.length||isClosingCard(cards[i])||isClosingCard(cards[j]))return;let parent=document.getElementById('plan');if(delta<0)parent.insertBefore(cards[i],cards[j]);else parent.insertBefore(cards[j],cards[i]);persistPlan()}
function changeMinutes(i,delta){let c=planCards()[i];if(!c)return;let small=c.querySelector('small'),n=+(small.textContent.match(/\d+/)?.[0]||5),next=Math.max(1,Math.min(90,n+delta));small.textContent=small.textContent.replace(/\d+/,next);persistPlan()}
function clearSession(){if(!planCards().length)return;if(!confirm('Effacer tous les exercices de la séance en cours ? Cette action ne supprime pas les séances enregistrées dans l’historique.'))return;liveStop();document.getElementById('plan').replaceChildren();localStorage.removeItem('impro-last-plan');liveIndex=0;refreshEditor();liveReset()}
function removeExercise(i){if(isClosingCard(planCards()[i]))return;planCards()[i]?.remove();liveIndex=0;persistPlan()}
function replaceExercise(i){
 const c=planCards()[i];if(!c)return;
 const includeExternal=false;
 const oldTitle=c.querySelector('h3')?.textContent||'';
 const oldGame=data.find(g=>g[0]===oldTitle||displayTitle(g[0])===oldTitle);
 const eligible=data.filter(g=>isEligibleGame(g,{includeExternal}));
 const used=planCards().filter(x=>x!==c).map(x=>x.querySelector('h3')?.textContent||'');
 const excludedForGroup=readExcluded();
 const available=capToGroup(eligible,1).filter(g=>g[0]!==oldGame?.[0]&&displayTitle(g[0])!==oldTitle&&!used.includes(g[0])&&!used.includes(displayTitle(g[0]))&&!clashesWith(g,used)&&!excludedForGroup.includes(g[0]));
 if(!available.length){document.getElementById('planSummary').textContent='Aucun autre jeu admissible disponible sans doublon dans cette séance.';return}
 const small=c.querySelector('small');
 let stageIndex=Number.isInteger(Number(c.dataset.stageIndex))&&c.dataset.stageIndex!==''?Number(c.dataset.stageIndex):-1;
 if(stageIndex<0||stageIndex>=SOFT_TIMELINE.length)stageIndex=SOFT_TIMELINE.findIndex(stage=>small?.textContent.includes(stage.name));
 const category=c.dataset.category||oldGame?.[1]||'';
 let pool=available;
 if(category){
  const primary=available.filter(g=>g[1]===category);
  const secondary=available.filter(g=>(g[11]||[]).includes(category));
  if(primary.length)pool=primary;
  else if(secondary.length)pool=secondary;
 }
 if(stageIndex>=0)pool=preferStageLevel(pool,stageIndex);
 const weights=getDynamics();
 let counts={};try{counts=JSON.parse(localStorage.getItem('impro-game-usage-v1')||'{}')||{}}catch{}
 let history=recentGamesRead();
 const stage=stageIndex>=0?SOFT_TIMELINE[stageIndex]:{name:'Remplacement',focus:category?[category,...IMPRO_CATEGORIES.filter(x=>x!==category)]:IMPRO_CATEGORIES};
 const g=chooseTimelineGame(pool,stage,weights,counts,history,0);
 if(!g){document.getElementById('planSummary').textContent='Aucun remplacement différent admissible pour cette étape et cette catégorie.';return}
 if(stageIndex>=0)c.dataset.stageIndex=String(stageIndex);
 if(category)c.dataset.category=category;
 c.querySelector('h3').textContent=displayTitle(g[0]);
 const sm=c.querySelector(':scope>small');if(sm){const parts=sm.textContent.split(' · ');if(parts.length>=3){parts[2]=g[1]||parts[2];if(parts[3]&&/★/.test(parts[3]))parts[3]=levelStars(g)||parts[3];sm.textContent=parts.join(' · ')}}
 const ruleParagraph=Array.from(c.children).find(el=>el.tagName==='P'&&!el.classList.contains('coach-attribution')&&!el.classList.contains('exercise-aliases')&&!el.classList.contains('fiche-consigne'));
 if(ruleParagraph)ruleParagraph.textContent=g[2];
 c.querySelectorAll(':scope>.fiche-more,:scope>.exercise-aliases,:scope>figure.exercise-schema,.coach-quick,.coach-attribution').forEach(el=>el.remove());
 const panel=document.createElement('div');panel.innerHTML=coachDetailsHtml(g[0],g[3]);const actionsRow=c.querySelector(':scope>.edit-actions');if(actionsRow)actionsRow.before(...panel.childNodes);else c.append(...panel.childNodes);
 persistPlan()
}
function exportSession(){let cards=planCards();if(!cards.length){alert('Crée une séance avant de l’exporter.');return}let payload={format:'impro-lab-session',version:1,exportedAt:new Date().toISOString(),html:document.getElementById('plan').innerHTML};let blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='impro-lab-seance.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function importSession(input){let file=input.files?.[0];if(!file)return;try{if(file.size>150000)throw Error('Fichier trop volumineux');let payload=JSON.parse(await file.text());if(payload.format!=='impro-lab-session'||payload.version!==1||typeof payload.html!=='string')throw Error('Format non reconnu');let doc=new DOMParser().parseFromString(payload.html,'text/html');let cards=Array.from(doc.querySelectorAll('.card'));if(cards.length>30||!cards.length)throw Error('Nombre d’exercices invalide');let out=document.createElement('div');cards.forEach(c=>{let el=document.createElement('div');el.className='card';if(c.classList.contains('session-objective')){el.classList.add('session-objective');const strong=document.createElement('strong');strong.textContent=c.querySelector('strong')?.textContent||'Objectif principal de la séance';el.append(strong);c.querySelectorAll('p').forEach(n=>{const p=document.createElement('p');p.textContent=n.textContent;el.append(p)});out.append(el);return}planMarksCopy(c,el);let small=c.querySelector('small')?.textContent||'5 min',title=c.querySelector('h3')?.textContent||'Exercice',rule=c.querySelector('p:not(.plan-flow)')?.textContent||'';let sm=document.createElement('small'),h=document.createElement('h3'),p=document.createElement('p');sm.textContent=small;h.textContent=title;p.textContent=rule;el.append(sm,h,p);out.append(el)});document.getElementById('plan').replaceChildren(...out.children);liveIndex=0;persistPlan();tab('seance')}catch(e){alert('Import impossible : '+e.message)}finally{input.value=''}}

function addManual(){if(typeof manualAdd==='function')return manualAdd();let g=data[+document.getElementById('manualGame').value],m=Math.max(1,Math.min(60,+document.getElementById('manualMins').value||8));if(!g)return;if(!isEligibleGame(g,{includeExternal:false})){document.getElementById('planSummary').textContent='Cet exercice ne peut pas être ajouté : sa fiche ne respecte pas les critères d’admissibilité du générateur.';return}const before=closingCard();(before?before:document.getElementById('plan')).insertAdjacentHTML(before?'beforebegin':'beforeend','<div class="card"><small>'+m+' min</small><h3 class="exercise-title" style="color:'+categoryColor(g[1])+'">'+escapeText(displayTitle(g[0]))+'</h3>'+coachDetailsHtml(g[0],g[3])+'</div>');persistPlan()}
function readHistory(){try{const value=JSON.parse(localStorage.getItem('impro-history')||'[]');return Array.isArray(value)?value.filter(v=>v&&typeof v==='object'):[]}catch{return[]}}
function saveSession(){const nAvant=planCards().length;try{let html=document.getElementById('plan').innerHTML;if(!planCards().length){alert('Ajoute un exercice.');return}let a=readHistory();const entry={date:new Date().toISOString(),html,groupe:profileName(activeProfileId()),groupeId:activeProfileId()};const live=liveNotesForPlan();if(live.count)entry.bilan={retours:live.votes,notes:live.text};a.unshift(entry);localStorage.setItem('impro-history',JSON.stringify(a.slice(0,50)));if(live.count){rebuildGroupFeedback(activeProfileId());liveNotesClear()}alert('Séance enregistrée sur cet appareil. Retrouve-la dans Plus → Historique.'+(live.count?' Tes avis et notes de la Régie sont dans son carnet de bord.':''))}finally{declencher('seanceEnregistree',nAvant)}}
function renderHistory(){try{termReportRender();let a=readHistory();document.getElementById('historyResult').innerHTML=a.length?a.map((v,i)=>'<div class="card"><h3>'+new Date(v.date).toLocaleDateString('fr-FR')+(historyGroupId(v)?' · '+escapeText(profileName(historyGroupId(v))):typeof v.groupe==='string'&&v.groupe?' · '+escapeText(v.groupe):'')+'</h3><button onclick="loadSession('+i+')">Réutiliser</button>'+historyReviewHtml(v,i)+'</div>').join(''):'<p>Aucune séance enregistrée.</p>'}finally{declencher('historique')}}
// Carnet de bord : quelques mots après la séance, rangés avec la séance dans l'historique, et une phrase prête pour les parents.
const REVIEW_FIELDS=[['marche','Ce qui a marché','reviewWorked'],['brille','Qui a brillé','reviewShone'],['retravailler','À retravailler','reviewNext'],['notes','Notes prises pendant la séance','reviewLiveNotes']];
function historyReview(v){const r=v&&v.bilan&&typeof v.bilan==='object'?v.bilan:{};const t=x=>typeof x==='string'?x.slice(0,1000):'';return Object.fromEntries(REVIEW_FIELDS.map(([k])=>[k,t(r[k])]))}
function historyObjective(v){try{const doc=new DOMParser().parseFromString(String(v&&v.html||''),'text/html');return(doc.querySelector('.session-objective p')?.textContent||'').trim()}catch{return''}}
function parentSentence(v){const r=historyReview(v);const date=new Date(v&&v.date);const day=isNaN(date)?'':' du '+date.toLocaleDateString('fr-FR');const group=typeof v?.groupe==='string'&&v.groupe?' ('+v.groupe+')':'';let s='Séance d’impro'+day+group+'.';const goal=historyObjective(v);if(goal)s+=' '+goal;if(r.marche)s+=' Ce qui a bien marché : '+r.marche.replace(/[.\s]+$/,'')+'.';if(r.brille)s+=' Bravo à '+r.brille.replace(/[.\s]+$/,'')+'.';return s}
function historyReviewHtml(v,i){const r=historyReview(v);const done=REVIEW_FIELDS.some(([k])=>r[k]);return '<details class="history-review"><summary>📝 Carnet de bord'+(done?' · rempli':'')+'</summary>'+REVIEW_FIELDS.map(([k,label,id])=>'<label>'+label+'<textarea id="'+id+i+'" rows="2" maxlength="1000">'+escapeText(r[k])+'</textarea></label>').join('')+historyVotesHtml(v,i)+'<button type="button" onclick="saveHistoryReview('+i+')">Enregistrer le carnet</button><p class="muted" id="reviewStatus'+i+'" aria-live="polite"></p><label>Phrase pour les parents<textarea id="reviewParents'+i+'" rows="3" readonly>'+escapeText(parentSentence(v))+'</textarea></label><button type="button" onclick="copyParentSentence('+i+')">📋 Copier la phrase</button></details>'}
function saveHistoryReview(i){const a=readHistory();if(!a[i])return;const get=id=>(document.getElementById(id)?.value||'').trim().slice(0,1000);a[i].bilan=Object.fromEntries(REVIEW_FIELDS.map(([k,,id])=>[k,get(id+i)]));try{localStorage.setItem('impro-history',JSON.stringify(a.slice(0,50)))}catch{}const s=document.getElementById('reviewStatus'+i);if(s)s.textContent='Carnet enregistré sur cet appareil.';const parents=document.getElementById('reviewParents'+i);if(parents)parents.value=parentSentence(a[i]);const sum=s?.closest('details')?.querySelector('summary');if(sum)sum.textContent='📝 Carnet de bord'+(REVIEW_FIELDS.some(([k])=>a[i].bilan[k])?' · rempli':'')}
async function copyParentSentence(i){const el=document.getElementById('reviewParents'+i),s=document.getElementById('reviewStatus'+i);if(!el)return;try{await navigator.clipboard.writeText(el.value);if(s)s.textContent='Phrase copiée.'}catch{el.focus();el.select();if(s)s.textContent='Sélectionne la phrase puis copie-la.'}}
function loadSession(i){let a=readHistory();if(!a[i])return;const doc=new DOMParser().parseFromString(a[i].html||'','text/html');const safe=document.createElement('div');Array.from(doc.querySelectorAll('.card')).slice(0,30).forEach(c=>{const el=document.createElement('div');el.className='card';planMarksCopy(c,el);if(/^\d+$/.test(c.dataset.stageIndex||''))el.dataset.stageIndex=c.dataset.stageIndex;if(c.dataset.category)el.dataset.category=String(c.dataset.category).slice(0,40);if(c.classList.contains('session-objective')){el.classList.add('session-objective');const strong=document.createElement('strong');strong.textContent=c.querySelector('strong')?.textContent||'Objectif principal de la séance';el.append(strong);const ps=[...c.querySelectorAll('p')];ps.slice(0,1).forEach(n=>{const p=document.createElement('p');p.textContent=n.textContent;el.append(p)});if(ps.length>1){const fold=document.createElement('details');fold.className='objective-fold';const sum=document.createElement('summary');sum.textContent='🧭 Déroulé de la séance';fold.append(sum);ps.slice(1).forEach(n=>{const p=document.createElement('p');p.textContent=n.textContent;fold.append(p)});el.append(fold)}safe.append(el);return}for(const tag of ['small','h3','p']){const n=c.querySelector(tag==='p'?':scope>p:not(.exercise-aliases):not(.fiche-consigne)':':scope>'+tag);if(n){const item=document.createElement(tag);item.textContent=n.textContent;el.append(item)}}if(el.querySelector('h3'))safe.append(el)});document.getElementById('plan').replaceChildren(...safe.children);liveIndex=0;persistPlan();tab('seance')}
function makeGroups(){let a=document.getElementById('names').value.split(/\n|,/).map(x=>x.trim()).filter(Boolean);if(a.length<2){alert('Saisis au moins deux prénoms.');return}for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}let n=Math.min(a.length,Math.max(2,+document.getElementById('groupCount').value||2)),groups=Array.from({length:n},()=>[]);a.forEach((v,i)=>groups[i%n].push(v));document.getElementById('groupsResult').innerHTML=groups.map((g,i)=>'<div class="card"><b>Groupe '+(i+1)+'</b><p></p></div>').join('');document.querySelectorAll('#groupsResult .card p').forEach((p,i)=>p.textContent=groups[i].join(' · '))}


