/* IMPRO LAB : « Entraînement solo » (D57, 7 décembre 2026).
   Deux roulettes (plus une roulette « Enjeu » facultative, D57-c) tirent au hasard un verbe d'action et un nom commun (« Cacher + une baguette »),
   pour improviser seul une courte scène. Écran à part (#solo), ouvert depuis le menu « Plus ».
   Les mots viennent de solo-mots.json (brouillon à valider par Alexis), jamais de library.json.
   Le moteur ne connaît que la liste SOLO_ROULETTES : pour ajouter une roulette, on ajoute une entrée
   ici et la liste de mots correspondante dans solo-mots.json, sans toucher au reste.
   Rien n'est enregistré sur l'appareil : les réglages reviennent par défaut au prochain lancement de l'appli. */
(function () {
  'use strict';
  var doc = document;
  var FICHIER = 'solo-mots.json?v=20261207c';

  /* ---------- Configuration des roulettes ---------- */
  // Une roulette = une ou plusieurs lignes. Une ligne tire dans une ou plusieurs listes de solo-mots.json.
  // option : la ligne n'est tirée que si sa case est cochée.  choix : cases pour choisir les listes utilisées.
  // Exemple pour plus tard : { id: 'adjectif', titre: 'Adjectif', lignes: [{ id: 'adjectif', listes: ['adjectifs'] }] }
  var SOLO_ROULETTES = [
    { id: 'verbe', titre: 'Verbe', lignes: [
      { id: 'action', listes: ['verbes_action'] },
      { id: 'emotion', listes: ['verbes_emotion'], prefixe: 'Émotion : ', option: { libelle: 'Ajouter un verbe d’émotion', defaut: false } }
    ] },
    { id: 'nom', titre: 'Nom commun', lignes: [
      { id: 'nom', listes: ['aliments', 'lieux', 'animaux', 'objets'],
        choix: { legende: 'Catégories de noms', libelles: { aliments: 'Aliments', lieux: 'Lieux', animaux: 'Animaux', objets: 'Objets' } } }
    ] },
    // D57-c : l'enjeu (principe « L’enjeu interne et l’enjeu externe »). Facultatif, une phrase entière, préfixée selon sa liste.
    { id: 'enjeu', titre: 'Enjeu', lignes: [
      { id: 'enjeu', listes: ['enjeux_internes', 'enjeux_externes'], phrase: true,
        prefixes: { enjeux_internes: 'Enjeu interne : ', enjeux_externes: 'Enjeu externe : ' },
        option: { libelle: 'Ajouter un enjeu (interne ou externe)', defaut: false },
        choix: { legende: 'Types d’enjeu', libelles: { enjeux_internes: 'Interne', enjeux_externes: 'Externe' }, vide: 'Coche au moins un type d’enjeu.' } }
    ] }
  ];
  window.SOLO_ROULETTES = SOLO_ROULETTES;

  /* ---------- État ---------- */
  var mots = null;          // listes chargées (objet nom → tableau de mots)
  var chargement = null;    // promesse en cours
  var erreur = '';
  var etat = { options: {}, choix: {}, valeurs: {} };
  SOLO_ROULETTES.forEach(function (r) {
    r.lignes.forEach(function (l) {
      if (l.option) etat.options[l.id] = !!l.option.defaut;
      if (l.choix) { etat.choix[l.id] = {}; l.listes.forEach(function (n) { etat.choix[l.id][n] = true; }); }
    });
  });

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return doc.getElementById(id); }

  /* ---------- Moteur ---------- */
  function ligneActive(l) { return !l.option || !!etat.options[l.id]; }
  function rouletteVisible(r) { return r.lignes.some(ligneActive); }
  // Préfixe affiché devant un mot : celui de sa liste (prefixes), sinon celui de la ligne (prefixe).
  function prefixeDe(l, m) {
    if (l.prefixes && mots) for (var i = 0; i < l.listes.length; i++) {
      var n = l.listes[i], liste = mots[n];
      if (l.prefixes[n] && Array.isArray(liste) && liste.some(function (x) { return typeof x === 'string' && x.trim() === m; })) return l.prefixes[n];
    }
    return l.prefixe || '';
  }
  function avecPrefixe(l, m) { return m ? prefixeDe(l, m) + m : ''; }
  function listesUtilisees(l) { return l.choix ? l.listes.filter(function (n) { return etat.choix[l.id][n]; }) : l.listes.slice(); }
  function reserve(l) {
    var vus = {}, out = [];
    listesUtilisees(l).forEach(function (n) {
      var liste = mots && Array.isArray(mots[n]) ? mots[n] : [];
      liste.forEach(function (m) { if (typeof m !== 'string') return; m = m.trim(); if (m && !vus[m]) { vus[m] = 1; out.push(m); } });
    });
    return out;
  }
  // Ce qui empêche une ligne active de tirer : '' si elle peut tirer.
  function probleme(l) {
    if (l.choix && !listesUtilisees(l).length) return l.choix.vide || 'Coche au moins une catégorie pour tirer un nom.';
    if (!reserve(l).length) return 'Aucun mot à tirer : ' + (l.choix ? 'les catégories cochées sont vides' : 'la liste est vide') + ' dans solo-mots.json.';
    return '';
  }
  function problemeRoulette(r) {
    for (var i = 0; i < r.lignes.length; i++) { var l = r.lignes[i]; if (ligneActive(l)) { var p = probleme(l); if (p) return p; } }
    return '';
  }
  // Tire un mot différent du mot affiché (pas de répétition immédiate), sauf s'il n'y a qu'un seul mot.
  function tirerLigne(l) {
    var res = reserve(l), avant = etat.valeurs[l.id];
    if (!res.length) { delete etat.valeurs[l.id]; return; }
    var possibles = res.length > 1 ? res.filter(function (m) { return m !== avant; }) : res;
    etat.valeurs[l.id] = possibles[Math.floor(Math.random() * possibles.length)];
  }
  function tirerRoulette(r) {
    if (problemeRoulette(r)) return false;
    r.lignes.forEach(function (l) { if (ligneActive(l)) tirerLigne(l); });
    return true;
  }

  /* ---------- Affichage ---------- */
  function htmlTirage() {
    return SOLO_ROULETTES.filter(rouletteVisible).map(function (r, i) {
      var p = problemeRoulette(r);
      var lignes = r.lignes.filter(ligneActive).map(function (l, k) {
        var v = p ? '' : etat.valeurs[l.id];
        return '<p class="' + (k || l.phrase ? 'solo-mot-sec' : 'solo-mot') + (l.phrase ? ' solo-phrase' : '') + '" data-ligne="' + esc(l.id) + '">' + esc(v ? avecPrefixe(l, v) : (l.prefixe || '') + '—') + '</p>';
      }).join('');
      return (i ? '<p class="solo-plus" aria-hidden="true">+</p>' : '') +
        // Le bouton de relance sert aussi de titre à la roulette (une ligne de moins : « Tirer » reste visible sur iPhone SE).
        '<div class="solo-roulette" data-roulette="' + esc(r.id) + '">' +
        '<button type="button" class="solo-relance" data-relance="' + esc(r.id) + '"' + (p ? ' disabled' : '') + ' aria-label="Relancer seulement : ' + esc(r.titre) + '">↻ ' + esc(r.titre) + '</button>' + lignes + '</div>';
    }).join('');
  }
  function texteTirage() {
    // Les mots principaux (première ligne non facultative) sont reliés par « + », le reste suit en phrases.
    var morceaux = [], sec = [];
    SOLO_ROULETTES.forEach(function (r) {
      if (problemeRoulette(r)) return;
      r.lignes.forEach(function (l, k) {
        if (!ligneActive(l) || !etat.valeurs[l.id]) return;
        if (!k && !l.option) morceaux.push(etat.valeurs[l.id]); else sec.push(avecPrefixe(l, etat.valeurs[l.id]));
      });
    });
    return morceaux.join(' + ') + (sec.length ? '. ' + sec.join('. ') : '');
  }
  function htmlReglages() {
    var out = [];
    SOLO_ROULETTES.forEach(function (r) {
      r.lignes.forEach(function (l) {
        if (l.option) out.push('<label class="solo-case"><input type="checkbox" data-option="' + esc(l.id) + '"' + (etat.options[l.id] ? ' checked' : '') + '> ' + esc(l.option.libelle) + '</label>');
        if (l.choix) out.push('<fieldset class="solo-choix"><legend>' + esc(l.choix.legende) + '</legend>' + l.listes.map(function (n) {
          return '<label class="solo-case"><input type="checkbox" data-choix="' + esc(l.id) + '" value="' + esc(n) + '"' + (etat.choix[l.id][n] ? ' checked' : '') + '> ' + esc(l.choix.libelles[n] || n) + '</label>';
        }).join('') + '</fieldset>');
      });
    });
    return out.join('');
  }
  var jeton = 0; // change à chaque affichage : une roulette en cours sur l'ancien affichage s'arrête d'elle-même
  function rendre(anime) {
    jeton++;
    var box = $('soloApp'); if (!box) return;
    if (erreur) {
      box.innerHTML = '<div class="card solo-erreur" role="alert"><p>' + esc(erreur) + '</p><button type="button" data-solo="recharger">↻ Réessayer</button></div>';
      return;
    }
    if (!mots) { box.innerHTML = '<p class="muted" role="status">Chargement des mots…</p>'; return; }
    var problemes = SOLO_ROULETTES.map(problemeRoulette).filter(Boolean);
    var avant = box.querySelector('details.solo-reglages');
    var reglagesOuverts = !!(avant && avant.open);
    box.innerHTML =
      '<div class="card solo-tirage">' + htmlTirage() + '<p class="solo-annonce" aria-live="polite">' + esc(texteTirage()) + '</p></div>' +
      '<p id="soloMessage" class="solo-message" role="alert"' + (problemes.length ? '' : ' hidden') + '>' + esc(problemes[0] || '') + '</p>' +
      '<button type="button" class="btn-primary solo-tirer" data-solo="tirer"' + (problemes.length ? ' disabled' : '') + '>🎲 Tirer</button>' +
      '<details class="card solo-reglages"' + (reglagesOuverts ? ' open' : '') + '><summary>Réglages des roulettes</summary>' + htmlReglages() + '</details>';
    if (anime && anime.length) tourner(box, anime);
  }

  /* ---------- Roulette ---------- */
  // Chaque mot tiré défile comme une roulette, ralentit puis s'arrête sur le mot déjà choisi :
  // l'animation ne change pas le tirage. Les roulettes s'arrêtent l'une après l'autre (verbe, émotion, nom).
  // Pendant ce temps (1,5 s au plus), les boutons attendent et le lecteur d'écran n'annonce que le résultat.
  // Rien ne tourne si l'iPhone demande moins de mouvements.
  var DUREE_PREMIERE = 900, DECALAGE = 300;
  function moinsDeMouvement() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function tourner(box, ids) {
    if (moinsDeMouvement()) return;
    var bobines = [];
    SOLO_ROULETTES.forEach(function (r) {
      if (ids.indexOf(r.id) < 0) return;
      r.lignes.filter(ligneActive).forEach(function (l) {
        var el = box.querySelector('[data-ligne="' + l.id + '"]');
        var res = reserve(l);
        if (el && etat.valeurs[l.id] && res.length > 1) bobines.push({ el: el, l: l, res: res, fin: avecPrefixe(l, etat.valeurs[l.id]) });
      });
    });
    if (!bobines.length) return;
    var monJeton = jeton, restantes = bobines.length;
    var tirage = box.querySelector('.solo-tirage'), annonce = box.querySelector('.solo-annonce');
    var texteFinal = annonce ? annonce.textContent : '';
    var boutons = [].slice.call(box.querySelectorAll('button')).filter(function (b) { return !b.disabled; });
    if (tirage) tirage.setAttribute('aria-busy', 'true');
    if (annonce) annonce.textContent = '';
    boutons.forEach(function (b) { b.disabled = true; });
    bobines.forEach(function (b, k) {
      var duree = DUREE_PREMIERE + k * DECALAGE, debut = Date.now(), dernier = b.el.textContent;
      b.el.classList.add('solo-tourne');
      (function pas() {
        if (monJeton !== jeton) return;
        var ecoule = Date.now() - debut;
        if (ecoule >= duree) {
          b.el.textContent = b.fin;
          b.el.classList.remove('solo-tourne', 'solo-defile');
          b.el.classList.add('solo-arret');
          if (--restantes === 0) {
            if (tirage) tirage.removeAttribute('aria-busy');
            if (annonce) annonce.textContent = texteFinal;
            boutons.forEach(function (x) { x.disabled = false; });
          }
          return;
        }
        var m;
        do { m = b.res[Math.floor(Math.random() * b.res.length)]; } while (avecPrefixe(b.l, m) === dernier && b.res.length > 1);
        dernier = avecPrefixe(b.l, m);
        b.el.textContent = dernier;
        b.el.classList.remove('solo-defile'); void b.el.offsetWidth; b.el.classList.add('solo-defile');
        var t = ecoule / duree; // de 45 ms à 245 ms entre deux mots : la roulette ralentit
        setTimeout(pas, 45 + 200 * t * t);
      })();
    });
  }

  /* ---------- Actions ---------- */
  function toutTirer() {
    var faites = SOLO_ROULETTES.filter(tirerRoulette).map(function (r) { return r.id; });
    rendre(faites);
  }
  function relancer(id) {
    var r = SOLO_ROULETTES.filter(function (x) { return x.id === id; })[0];
    if (r && tirerRoulette(r)) rendre([id]); else rendre();
  }
  function charger() {
    if (chargement) return chargement;
    erreur = ''; rendre();
    chargement = fetch(FICHIER, { cache: 'no-store' }).then(function (rep) {
      if (!rep.ok) throw new Error('HTTP ' + rep.status);
      return rep.json();
    }).then(function (json) {
      if (!json || typeof json.listes !== 'object' || Array.isArray(json.listes)) throw new Error('format inattendu');
      mots = json.listes;
      toutTirer();
    }).catch(function (e) {
      erreur = 'Les mots de l’entraînement n’ont pas pu être chargés (' + (e && e.message || 'erreur') + '). Vérifie ta connexion, puis réessaie.';
      rendre();
    }).finally(function () { chargement = null; });
    return chargement;
  }
  window.soloCharger = charger;
  window.soloEtat = function () { return { valeurs: Object.assign({}, etat.valeurs), options: Object.assign({}, etat.options), choix: JSON.parse(JSON.stringify(etat.choix)), charge: !!mots, erreur: erreur }; };

  doc.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('#solo button');
    if (!t || t.disabled) return;
    if (t.dataset.solo === 'tirer') toutTirer();
    else if (t.dataset.solo === 'recharger') charger();
    else if (t.dataset.relance) relancer(t.dataset.relance);
  });
  doc.addEventListener('change', function (e) {
    var c = e.target;
    if (!c.closest || !c.closest('#solo') || c.type !== 'checkbox') return;
    if (c.dataset.option) {
      etat.options[c.dataset.option] = c.checked;
      // La ligne qu'on vient d'ajouter reçoit tout de suite un mot.
      SOLO_ROULETTES.forEach(function (r) { r.lignes.forEach(function (l) { if (l.id === c.dataset.option && c.checked && !problemeRoulette(r)) tirerLigne(l); }); });
    } else if (c.dataset.choix) {
      etat.choix[c.dataset.choix][c.value] = c.checked;
      // Si le mot affiché vient d'une catégorie décochée, on en tire un autre.
      SOLO_ROULETTES.forEach(function (r) { r.lignes.forEach(function (l) {
        if (l.id === c.dataset.choix && !problemeRoulette(r) && reserve(l).indexOf(etat.valeurs[l.id]) < 0) tirerLigne(l);
      }); });
    } else return;
    rendre();
    var meme = doc.querySelector('#solo input[' + (c.dataset.option ? 'data-option="' + c.dataset.option + '"' : 'data-choix="' + c.dataset.choix + '"][value="' + c.value + '"') + ']');
    if (meme) meme.focus();
  });
  crochet('onglet', function (id) { if (id === 'solo' && !mots) charger(); });
})();
