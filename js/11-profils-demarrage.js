// IMPRO LAB : Profils de groupe, jeux écartés, partage de séance, puis démarrage de l'appli.
// Sorti d’index.html sans modification (D49). Les fichiers js/ se chargent dans l’ordre de leur numéro.
// Profils de groupe : chaque groupe garde ses six priorités, sa durée et sa rotation d'exercices.
// Les clés habituelles (curseurs, rotation) contiennent toujours l'état du groupe actif ;
// au changement de groupe, elles sont rangées dans le profil quitté puis remplacées par celles du profil choisi.
const GROUP_PROFILES=[{id:'college',name:'Club collège',publicIndex:0,roster:'college',maxLevel:2},{id:'copains',name:'Copains',publicIndex:1,roster:'copains',maxLevel:2},{id:'asso',name:'Association',publicIndex:1,roster:'troupe',maxLevel:3}];
const GROUP_PROFILES_KEY='impro-group-profiles-v1';
// Clés rangées dans le profil quitté puis remplacées : rotation des exercices et favoris (un jeu favori l'est pour un groupe).
// La séance en cours et ses avis de Régie suivent aussi le groupe : changer de groupe ne remplace plus la séance préparée pour un autre.
const GROUP_ROTATION_KEYS=['impro-recent-games','impro-game-usage-v1','impro-session-rounds-v1','impro-favorites','impro-last-plan','impro-live-notes-v1','impro-live-played-v1'];
function readGroupProfiles(){try{const v=JSON.parse(localStorage.getItem(GROUP_PROFILES_KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return{}}}
function activeProfileId(){const id=readGroupProfiles().active;return GROUP_PROFILES.some(p=>p.id===id)?id:GROUP_PROFILES[0].id}
// Noms de groupes modifiables : rangés à part, le nom d'origine reste la référence interne (identifiant college, copains, asso).
const GROUP_NAMES_KEY='impro-group-names-v1';
function readGroupNames(){try{const v=JSON.parse(localStorage.getItem(GROUP_NAMES_KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return{}}}
function profileName(id){const p=GROUP_PROFILES.find(x=>x.id===id)||GROUP_PROFILES[0];const n=readGroupNames()[p.id];return typeof n==='string'&&n.trim()?n.trim().slice(0,40):p.name}
function groupNamesRender(){for(const id of ['groupProfile','randomGroupProfile','termGroup']){const sel=document.getElementById(id);if(!sel)continue;[...sel.options].forEach(o=>{if(GROUP_PROFILES.some(p=>p.id===o.value))o.textContent=profileName(o.value)})}}
function renameGroup(){const id=activeProfileId(),p=GROUP_PROFILES.find(x=>x.id===id);const status=document.getElementById('groupProfileStatus');const answer=window.prompt('Nouveau nom pour le groupe « '+profileName(id)+' » (laisse vide pour revenir à « '+p.name+' »)',profileName(id));if(answer===null)return;const t=answer.replace(/\s+/g,' ').trim().slice(0,40);const taken=GROUP_PROFILES.some(x=>x.id!==id&&(profileName(x.id).toLocaleLowerCase('fr')===t.toLocaleLowerCase('fr')||x.name.toLocaleLowerCase('fr')===t.toLocaleLowerCase('fr')));if(t&&taken){if(status)status.textContent='Ce nom est déjà celui d’un autre groupe.';return}const names=readGroupNames();if(t&&t!==p.name)names[id]=t;else delete names[id];try{localStorage.setItem(GROUP_NAMES_KEY,JSON.stringify(names))}catch{}groupNamesRender();applyGroupProfileView(id);if(status)status.textContent='Le groupe s’appelle maintenant « '+profileName(id)+' ». Ses séances, réglages et avis sont conservés.'}
function snapshotGroupProfile(){const rotation={};for(const k of GROUP_ROTATION_KEYS){try{const v=localStorage.getItem(k);if(v!==null)rotation[k]=v}catch{}}return{dynamics:getDynamics(),guidedDuration:document.getElementById('guidedDuration')?.value||'55',duration:document.getElementById('duration')?.value||'55',rotation}}
function applyGroupProfileView(id){const p=GROUP_PROFILES.find(x=>x.id===id)||GROUP_PROFILES[0];groupNamesRender();for(const sid of ['groupProfile','randomGroupProfile']){const sel=document.getElementById(sid);if(sel)sel.value=p.id}const pub=document.getElementById('guidedPublic');if(pub)pub.selectedIndex=p.publicIndex;const levelInfo=document.getElementById('groupLevelInfo');if(levelInfo)levelInfo.textContent='Jeux jusqu’à '+'★'.repeat(p.maxLevel||3);syncGuidedControls();renderExcludedInfo();if(typeof filRender==='function'&&document.getElementById('filTrimester'))filRender();for(const id of ['rosterType','liveRosterType']){const s=document.getElementById(id);if(s)s.value=p.roster}if(typeof rosterState!=='undefined'&&document.getElementById('rosterList'))rosterRender()}
function switchProfile(id){
 if(!GROUP_PROFILES.some(p=>p.id===id))return;
 const from=activeProfileId();
 const status=document.getElementById('groupProfileStatus');
 if(id===from){applyGroupProfileView(id);return}
 const store=readGroupProfiles();
 const profiles=store.profiles&&typeof store.profiles==='object'&&!Array.isArray(store.profiles)?store.profiles:{};
 profiles[from]=snapshotGroupProfile();
 const next=profiles[id]&&typeof profiles[id]==='object'?profiles[id]:{};
 const rotation=next.rotation&&typeof next.rotation==='object'?next.rotation:{};
 for(const k of GROUP_ROTATION_KEYS){try{if(typeof rotation[k]==='string')localStorage.setItem(k,rotation[k]);else localStorage.removeItem(k)}catch{}}
 const dynamics=next.dynamics&&typeof next.dynamics==='object'?next.dynamics:{};
 for(let i=0;i<SLIDER_GROUPS.length;i++){document.getElementById('dynamic'+i).value=groupFromSaved(i,dynamics);updateDynamic(i)}
 const guided=document.getElementById('guidedDuration'),duration=document.getElementById('duration');
 const hasOption=(select,value)=>!!select&&[...select.options].some(o=>o.value===String(value));
 if(guided)guided.value=hasOption(guided,next.guidedDuration)?String(next.guidedDuration):'55';
 if(guided&&guided.value==='custom'&&hasOption(duration,next.duration))duration.value=String(next.duration);
 try{localStorage.setItem(GROUP_PROFILES_KEY,JSON.stringify({active:id,profiles}))}catch{}
 applyGroupProfileView(id);
 restorePlanFromStorage();liveIndex=0;if(typeof liveFeedbackRender==='function')liveFeedbackRender();
 const hasPlan=planCards().length>0;
 if(status)status.textContent='Groupe « '+profileName(id)+' » : ses priorités, sa durée et ses exercices déjà joués sont repris'+(hasPlan?', avec sa séance en cours.':'. Pas encore de séance préparée pour ce groupe.');
}
function initGroupProfile(){applyGroupProfileView(activeProfileId())}
// « Jamais avec ce groupe » : jeux écartés par groupe, ignorés par le générateur et par « Remplacer ».
const GROUP_EXCLUDED_KEY='impro-group-excluded-v1';
function readExcludedStore(){try{const v=JSON.parse(localStorage.getItem(GROUP_EXCLUDED_KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return{}}}
function readExcluded(id=activeProfileId()){const list=readExcludedStore()[id];return Array.isArray(list)?(a=>[...new Set(a.filter(x=>typeof x==='string').map(x=>x.trim()).filter(Boolean))])(list):[]}
function writeExcluded(list,id=activeProfileId()){const store=readExcludedStore();store[id]=[...new Set(list)].slice(0,200);try{localStorage.setItem(GROUP_EXCLUDED_KEY,JSON.stringify(store))}catch{}renderExcludedInfo()}
function excludeExercise(i){const c=planCards()[i];if(!c)return;const title=c.querySelector('h3')?.textContent||'';const g=data.find(x=>x[0]===title||displayTitle(x[0])===title);if(!g)return;writeExcluded([...readExcluded(),g[0]]);replaceExercise(i);const summary=document.getElementById('planSummary');if(summary)summary.textContent='« '+displayTitle(g[0])+' » ne sera plus proposé au groupe '+profileName(activeProfileId())+'.'}
function clearExcluded(){writeExcluded([]);const s=document.getElementById('groupProfileStatus');if(s)s.textContent='Tous les jeux sont de nouveau proposés au groupe '+profileName(activeProfileId())+'.'}
// Partage entre animateurs : résumé lisible + fichier importable (même format que l'export), via la feuille de partage de l'iPhone.
function sessionShareText(){const cards=planCards();const lines=cards.map((c,i)=>(i+1)+'. '+(c.querySelector('h3')?.textContent||'Exercice')+' · '+(c.querySelector('small')?.textContent||'').trim());const goal=document.querySelector('#plan .session-objective p')?.textContent||'';return 'Séance IMPRO LAB · '+profileName(activeProfileId())+(goal?'\n'+goal:'')+'\n'+lines.join('\n')+'\nPour la reprendre : Préparer → ⬆ Importer, avec le fichier joint.'}
async function shareSession(){const status=document.getElementById('planSummary');if(!planCards().length){alert('Crée une séance avant de la partager.');return}const payload={format:'impro-lab-session',version:1,exportedAt:new Date().toISOString(),groupe:profileName(activeProfileId()),html:document.getElementById('plan').innerHTML};const text=sessionShareText();let file=null;try{file=new File([JSON.stringify(payload,null,2)],'impro-lab-seance.json',{type:'application/json'})}catch{}try{if(navigator.share){const data={title:'Séance IMPRO LAB',text};if(file&&navigator.canShare&&navigator.canShare({files:[file]}))data.files=[file];await navigator.share(data);if(status)status.textContent=data.files?'Séance partagée avec son fichier.':'Résumé partagé. Pour le fichier, utilise « Exporter la séance ».';return}}catch(e){if(e&&e.name==='AbortError')return}exportSession();if(status)status.textContent='Partage indisponible sur cet appareil : le fichier de la séance a été téléchargé.'}
function renderExcludedInfo(){const el=document.getElementById('groupExcludedInfo');if(!el)return;const n=readExcluded().length;el.hidden=!n;el.querySelector('span').textContent=n+(n>1?' jeux écartés':' jeu écarté')+' pour ce groupe.'}

initDynamics();
initRandomDynamics();
initGroupProfile();
matchLoad();
soireeRender();
rosterLoad();
drawInit();
loadLibrary();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=20261207-v82-entrainement-solo',{updateViaCache:'none'}).then(reg=>reg.update()).catch(e=>console.warn('Mode hors ligne indisponible',e)));
function restorePlanFromStorage(){try{const saved=localStorage.getItem('impro-last-plan')||'';if(!saved)document.getElementById('plan').replaceChildren();if(saved){const doc=new DOMParser().parseFromString(saved,'text/html');const safe=document.createElement('div');doc.querySelectorAll('.card').forEach(c=>{const el=document.createElement('div');el.className='card';planMarksCopy(c,el);if(/^\d+$/.test(c.dataset.stageIndex||''))el.dataset.stageIndex=c.dataset.stageIndex;if(c.dataset.category)el.dataset.category=String(c.dataset.category).slice(0,40);if(c.classList.contains('session-objective')){el.classList.add('session-objective');const heading=document.createElement('strong');heading.textContent=c.querySelector('strong')?.textContent||'Objectif principal de la séance';el.append(heading);const ps=[...c.querySelectorAll('p')];ps.slice(0,1).forEach(n=>{const p=document.createElement('p');p.textContent=n.textContent;el.append(p)});if(ps.length>1){const fold=document.createElement('details');fold.className='objective-fold';const sum=document.createElement('summary');sum.textContent='🧭 Déroulé de la séance';fold.append(sum);ps.slice(1).forEach(n=>{const p=document.createElement('p');p.textContent=n.textContent;fold.append(p)});el.append(fold)}safe.append(el);return}for(const [tag,source] of [['small',':scope>small'],['h3',':scope>h3'],['p',':scope>p:not(.exercise-aliases):not(.fiche-consigne)']]){const n=c.querySelector(source);if(n){const item=document.createElement(tag);item.textContent=n.textContent;el.append(item)}}if(el.querySelector('h3'))safe.append(el)});document.getElementById('plan').replaceChildren(...safe.children)}}catch(e){console.warn('Séance précédente illisible',e)}refreshEditor()}
planTimingRender();restorePlanFromStorage();homeRender();let welcomeSeen=false;try{welcomeSeen=sessionStorage.getItem('improlab-welcome-seen')==='1'}catch{}try{welcomeSeen=welcomeSeen||localStorage.getItem('improlab-welcome-seen')==='1'}catch{}if(welcomeSeen)document.getElementById('welcomeScreen')?.remove();backupReminderRender();backupRequestPersist();
