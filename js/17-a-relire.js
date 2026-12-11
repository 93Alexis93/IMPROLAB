/* IMPRO LAB : écran « À relire » (D61, lot 4, 11 décembre 2026).
   Rassemble ce que l'assistant a rédigé ou rangé et qu'Alexis n'a pas encore validé : familles des défis,
   entrées en double des tirages, titres avec une espace finale, phrases « Avec ce groupe » de la fiche coach,
   listes de mots du solo, carte « enjeu », créations à tester.
   Pour chaque point : « OK » ou « À corriger » avec un champ de correction. Les choix sont gardés sur l'appareil
   (clé impro-relire-v1, donc compris dans « Tout sauvegarder »). L'écran ne modifie jamais library.json ni les
   autres données : Alexis envoie ses retours (« Envoyer mes retours ») et les corrections sont reportées à la main.
   Le contenu est lu dans les fichiers à l'ouverture de l'écran : un point corrigé dans les données disparaît de lui-même. */
(function () {
  'use strict';
  var doc = document;
  var CLE = 'impro-relire-v1';
  var filtre = 'tout';
  var groupes = null;

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lire() { try { var v = JSON.parse(localStorage.getItem(CLE) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function ecrire(v) { try { localStorage.setItem(CLE, JSON.stringify(v)); } catch (e) { if (typeof storageWarn === 'function') storageWarn(); } }
  function jour() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function json(url) { return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw Error(url); return r.json(); }); }
  function puces(liste) { return '<ul class="relire-puces">' + liste.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  // Les longues listes restent repliées pour ne pas allonger l'écran.
  function liste(mots, nom) { return mots.length > 12 ? '<details class="relire-voir"><summary>Voir les ' + mots.length + ' ' + esc(nom) + '</summary>' + puces(mots) + '</details>' : puces(mots); }

  // Phrases de la fiche coach (js/15-seance-plus.js, conseilsGroupe), avec des chiffres d'exemple.
  var PHRASES_GROUPE = [
    ['nouveau', 'Jeu jamais joué par le groupe', 'Nouveau pour ce groupe : montre-le une fois avec deux volontaires avant de lancer tout le monde.'],
    ['deja', 'Jeu déjà joué', 'Déjà joué 3 fois avec ce groupe, la dernière le 4 décembre : rappelle la règle en une phrase et lance vite.'],
    ['bien', 'Jeu qui a bien marché (👍 en Régie)', 'Il a bien marché avec ce groupe (2 avis positifs) : tu peux viser la version plus difficile.'],
    ['coince', 'Jeu qui a coincé (👎 en Régie)', 'Il a coincé avec ce groupe (1 avis à revoir) : commence par la version facile et coupe tôt si ça ne prend pas.']
  ];
  var LISTES_SOLO = [['verbes_action', 'Verbes d’action', 'verbes'], ['verbes_emotion', 'Verbes d’émotion', 'verbes'], ['aliments', 'Aliments', 'noms'], ['lieux', 'Lieux', 'noms'], ['animaux', 'Animaux', 'noms'], ['objets', 'Objets', 'noms'], ['enjeux_internes', 'Enjeux internes', 'phrases'], ['enjeux_externes', 'Enjeux externes', 'phrases']];

  function construire(lib, principes, solo) {
    var out = [];
    var familles = typeof window.defisFamillesARelire === 'function' ? window.defisFamillesARelire() : [];
    if (familles.length) out.push({ titre: 'Défis du jour : les familles', intro: 'J’ai rangé les 60 défis en cinq familles, d’après leur titre. Un défi mal placé ? Note où il devrait aller.',
      items: familles.map(function (f) { return { id: 'defis-' + f.cle, titre: f.nom + ' (' + f.titres.length + ' défis)', corps: liste(f.titres, 'défis') }; }) });

    var cahier = (lib && lib.ressource_cahier_coach && lib.ressource_cahier_coach.listes) || {};
    var code = typeof DRAW_DEFAULTS_CODE === 'object' && DRAW_DEFAULTS_CODE ? DRAW_DEFAULTS_CODE : {};
    var doublons = Object.keys(cahier).map(function (c) { var a = Array.isArray(code[c]) ? code[c] : []; return [c, (cahier[c] || []).filter(function (x) { return a.indexOf(x) >= 0; })]; }).filter(function (d) { return d[1].length; });
    var nbDoublons = doublons.reduce(function (n, d) { return n + d[1].length; }, 0);
    if (nbDoublons) out.push({ titre: 'Tirages de la Régie : entrées en double', intro: 'Ces ' + nbDoublons + ' entrées sont à la fois dans ton cahier et dans les listes écrites dans le code. Tu ne vois aucun doublon au tirage : l’appli les fusionne.',
      items: [{ id: 'tirages-doublons', titre: 'Retirer du code les ' + nbDoublons + ' entrées déjà dans ton cahier', question: 'OK = je les retire du code. Ta liste de tirage reste la même.',
        corps: doublons.map(function (d) { return '<p class="relire-sous"><b>' + esc(d[0]) + ' (' + d[1].length + ')</b></p>' + liste(d[1], 'entrées'); }).join('') }] });

    var exos = (lib && Array.isArray(lib.exercices)) ? lib.exercices : [];
    var espaces = exos.filter(function (e) { return typeof e.titre === 'string' && e.titre !== e.titre.trim(); });
    if (espaces.length) out.push({ titre: 'Titres de fiches', intro: 'L’appli retire déjà l’espace à l’affichage. Le fichier, lui, n’est pas corrigé sans ton accord.',
      items: [{ id: 'titres-espace', titre: espaces.length + ' titres finissent par une espace dans library.json', question: 'OK = je retire l’espace dans le fichier. Rien d’autre ne change.',
        corps: puces(espaces.map(function (e) { return e.id + ' · ' + e.titre.trim(); })) }] });

    out.push({ titre: 'Fiche coach : phrases « Avec ce groupe »', intro: 'Rédigées par moi. Elles s’affichent sous chaque jeu de la fiche coach imprimée. Les chiffres et la date changent selon le groupe.',
      items: PHRASES_GROUPE.map(function (p) { return { id: 'avec-groupe-' + p[0], titre: p[1], corps: '<blockquote class="relire-citation">' + esc(p[2]) + '</blockquote>' }; }) });

    var ls = (solo && solo.listes) || {};
    var soloItems = LISTES_SOLO.filter(function (l) { return Array.isArray(ls[l[0]]) && ls[l[0]].length; }).map(function (l) { return { id: 'solo-' + l[0], titre: l[1] + ' (' + ls[l[0]].length + ')', corps: liste(ls[l[0]], l[2]) }; });
    if (soloItems.length && /valider|relire/i.test(String(solo.statut || ''))) out.push({ titre: 'Entraînement solo : listes de mots', intro: 'Brouillon que j’ai écrit. Un mot à enlever, à remplacer ou à ajouter ? Note-le.', items: soloItems });

    var enjeu = (principes && Array.isArray(principes.principes) ? principes.principes : []).filter(function (p) { return Number(p.id) === 15 && p.statut !== 'validé'; })[0];
    if (enjeu) out.push({ titre: 'Principe : la carte enjeu', intro: 'Tant qu’elle n’est pas validée, elle porte la mention « Proposé par l’assistant, à relire » et ne sort pas en principe du jour.',
      items: [{ id: 'principe-15', titre: enjeu.titre, corps: '<p>' + esc(enjeu.principe) + '</p>' + (enjeu.exemple ? '<p><b>Exemple :</b> ' + esc(enjeu.exemple) + '</p>' : '') + (enjeu.formulation_originale ? '<details class="relire-voir"><summary>Ta formulation d’origine</summary><p>' + esc(enjeu.formulation_originale) + '</p></details>' : '') }] });

    var aTester = exos.filter(function (e) { return /à tester/i.test(String(e.statut || '')); });
    if (aTester.length) out.push({ titre: 'Créations à tester en séance', intro: 'Inventées pour IMPRO LAB, jamais jouées. Dis-moi comment ça s’est passé.',
      items: aTester.map(function (e) { return { id: 'creation-' + e.id, titre: e.id + ' · ' + String(e.titre).trim(), question: 'OK = testée, elle tient la route.', corps: '<p>' + esc(e.regle_clarifiee || e.texte_original || '') + '</p>' }; }) });
    return out;
  }

  function tousLesItems() { var a = []; (groupes || []).forEach(function (g) { g.items.forEach(function (i) { a.push(i); }); }); return a; }

  function rendre() {
    var root = doc.getElementById('relireApp');
    if (!root || !groupes) return;
    var etat = lire(), items = tousLesItems();
    var relus = items.filter(function (i) { return etat[i.id] && etat[i.id].etat; }).length;
    var aCorriger = items.filter(function (i) { return etat[i.id] && etat[i.id].etat === 'corriger'; }).length;
    var html = '<p class="relire-compte" aria-live="polite"><b>' + relus + '</b> sur ' + items.length + ' relus' + (aCorriger ? ' · ' + aCorriger + ' à corriger' : '') + '</p>';
    html += '<div class="relire-filtres" role="group" aria-label="Afficher">' + [['tout', 'Tout'], ['reste', 'Reste à relire'], ['corriger', 'À corriger']].map(function (f) { return '<button type="button" data-filtre="' + f[0] + '" aria-pressed="' + (filtre === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div>';
    var vus = 0;
    groupes.forEach(function (g) {
      var visibles = g.items.filter(function (i) { var e = etat[i.id] && etat[i.id].etat; return filtre === 'tout' || (filtre === 'reste' && !e) || (filtre === 'corriger' && e === 'corriger'); });
      if (!visibles.length) return;
      vus += visibles.length;
      html += '<section class="relire-groupe"><h3>' + esc(g.titre) + '</h3><p class="muted">' + esc(g.intro) + '</p>' + visibles.map(function (i) {
        var s = etat[i.id] || {}, e = s.etat || '', note = typeof s.note === 'string' ? s.note : '';
        return '<article class="relire-item" data-id="' + esc(i.id) + '" data-etat="' + esc(e) + '"><h4>' + esc(i.titre) + '</h4>' + (i.question ? '<p class="relire-question">' + esc(i.question) + '</p>' : '') + i.corps +
          '<div class="relire-choix" role="group" aria-label="Ton avis : ' + esc(i.titre) + '"><button type="button" data-avis="ok" aria-pressed="' + (e === 'ok') + '">✓ OK</button><button type="button" data-avis="corriger" aria-pressed="' + (e === 'corriger') + '">✎ À corriger</button></div>' +
          '<label class="relire-note"' + (e === 'corriger' || note ? '' : ' hidden') + '>Ta correction<textarea rows="3" data-note>' + esc(note) + '</textarea></label></article>';
      }).join('') + '</section>';
    });
    if (!vus) html += '<p class="empty-state">' + (filtre === 'corriger' ? 'Rien marqué « À corriger ».' : 'Tout est relu. Envoie-moi tes retours.') + '</p>';
    html += '<div class="relire-envoi"><button type="button" class="btn-primary" data-envoyer>📤 Envoyer mes retours</button><p id="relireStatut" class="muted" aria-live="polite"></p><textarea id="relireTexte" class="relire-texte" rows="8" readonly hidden aria-label="Tes retours, à copier"></textarea></div>';
    root.innerHTML = html;
  }

  function avis(id, val) {
    var etat = lire(), s = etat[id] || {};
    s.etat = s.etat === val ? '' : val;
    s.date = jour();
    if (!s.etat && !s.note) delete etat[id]; else etat[id] = s;
    ecrire(etat);
    rendre();
    if (s.etat === 'corriger') { var t = doc.querySelector('#relireApp .relire-item[data-id="' + id + '"] textarea'); if (t) t.focus(); }
  }

  function texteRetours() {
    var etat = lire(), items = tousLesItems(), L = ['IMPRO LAB · À relire · ' + new Date().toLocaleDateString('fr-FR')];
    var ok = items.filter(function (i) { return etat[i.id] && etat[i.id].etat === 'ok'; });
    var corr = items.filter(function (i) { return etat[i.id] && etat[i.id].etat === 'corriger'; });
    var reste = items.filter(function (i) { return !(etat[i.id] && etat[i.id].etat); });
    if (corr.length) { L.push('', 'À corriger :'); corr.forEach(function (i) { L.push('- [' + i.id + '] ' + i.titre + ' : ' + ((etat[i.id].note || '').trim() || '(sans précision)')); }); }
    if (ok.length) { L.push('', 'OK :'); ok.forEach(function (i) { L.push('- [' + i.id + '] ' + i.titre); }); }
    if (reste.length) L.push('', 'Pas encore relu : ' + reste.length + ' point' + (reste.length > 1 ? 's' : '') + '.');
    return L.join('\n');
  }

  function envoyer() {
    var txt = texteRetours(), st = doc.getElementById('relireStatut'), zone = doc.getElementById('relireTexte');
    function montrer(msg) { if (zone) { zone.value = txt; zone.hidden = false; zone.select(); } if (st) st.textContent = msg; }
    function copier() {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { if (st) st.textContent = 'Retours copiés : colle-les dans un message pour moi.'; }, function () { montrer('Copie impossible : sélectionne le texte ci-dessous.'); });
      else montrer('Sélectionne le texte ci-dessous et copie-le.');
    }
    if (navigator.share) navigator.share({ title: 'IMPRO LAB · À relire', text: txt }).then(function () { if (st) st.textContent = 'Retours envoyés.'; }, function (e) { if (!(e && e.name === 'AbortError')) copier(); });
    else copier();
  }

  function charger() {
    var root = doc.getElementById('relireApp');
    if (!root) return;
    if (!groupes) root.innerHTML = '<p class="muted">Chargement…</p>';
    Promise.all([json('library.json'), json('principes-impro.json'), json('solo-mots.json')]).then(function (r) {
      groupes = construire(r[0], r[1], r[2]);
      rendre();
    }).catch(function () { if (!groupes) root.innerHTML = '<p class="empty-state">Impossible de lire les fichiers de l’appli. Vérifie la connexion, puis rouvre cet écran.</p>'; });
  }

  doc.addEventListener('click', function (ev) {
    var root = doc.getElementById('relireApp');
    if (!root || !root.contains(ev.target)) return;
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.filtre) { filtre = b.dataset.filtre; rendre(); return; }
    if (b.dataset.avis) { var it = b.closest('.relire-item'); if (it) avis(it.dataset.id, b.dataset.avis); return; }
    if (b.hasAttribute('data-envoyer')) envoyer();
  });
  doc.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t.matches || !t.matches('#relireApp textarea[data-note]')) return;
    var it = t.closest('.relire-item'), etat = lire(), s = etat[it.dataset.id] || {};
    s.note = t.value.slice(0, 2000); s.date = jour();
    if (!s.etat && !s.note) delete etat[it.dataset.id]; else etat[it.dataset.id] = s;
    ecrire(etat);
  });
  crochet('onglet', function (id) { if (id === 'relire') charger(); });
  window.relireTexteRetours = texteRetours;
})();
