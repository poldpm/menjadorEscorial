/* Menú del menjador · Vedruna Escorial Vic
   Llegeix menus.json i pinta la setmana. Sense llibreries ni res de fora. */
(function () {
  'use strict';

  // D'on es llegeixen les dades. Si algun dia el fitxer va a una altra banda
  // del servidor de l'escola, només cal canviar aquesta línia.
  var FITXER_DADES = 'menus.json';

  var MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  var DIES = ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres'];
  var $ = function (id) { return document.getElementById(id); };
  var dades, dieta, dilluns, setmanes = [], interaccio = false;

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function sumaDies(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dillunsDe(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var w = (x.getDay() + 6) % 7; return sumaDies(x, -w); }
  function deMes(m) { return /^[aeiou]/.test(MESOS[m]) ? "d'" + MESOS[m] : 'de ' + MESOS[m]; }
  function del(n) { return (n === 1 || n === 11) ? "De l'" + n : 'Del ' + n; }
  function al(n) { return (n === 1 || n === 11) ? "a l'" + n : 'al ' + n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function titolSetmana(a) {
    var b = sumaDies(a, 4);
    if (a.getMonth() === b.getMonth()) return del(a.getDate()) + ' ' + al(b.getDate()) + ' ' + deMes(b.getMonth());
    return del(a.getDate()) + ' ' + deMes(a.getMonth()) + ' ' + al(b.getDate()) + ' ' + deMes(b.getMonth());
  }

  // Idea per sopar, seguint el recomanador del mateix menú
  function tipusPrimer(s) {
    s = s.toLowerCase();
    if (/llenti|cigron|mongetes seques|fesol|faves/.test(s)) return 'llegum';
    if (/arròs|macarron|espagueti|espiral|fideu|pasta|cuscús|canelon|lasany|quinoa/.test(s)) return 'pasta';
    if (/verdur|bròquil|coliflor|mongetes tendres|crema|carbass|sopa|amanida|espinac|pèsol|patata/.test(s)) return 'verdura';
    return null;
  }
  function tipusSegon(s) {
    s = s.toLowerCase();
    if (/llenti|cigron|mongetes|soja|fesol|tofu|hummus/.test(s)) return 'llegum';
    if (/truita|\bous?\b/.test(s)) return 'ou';
    if (/abadejo|lluç|salmó|bacallà|peix|tonyina|llenguado|\brap\b|sardin|seitó|calamar|marisc|palaia|gall de sant pere/.test(s)) return 'peix';
    if (/pollastre|porc|llom|vedella|hamburguesa|carn|pernilet|magre|gall dindi|conill|xai|mandonguill|salsitx|botifarr|pit de/.test(s)) return 'carn';
    return null;
  }
  function sopar(p) {
    var a = { verdura: 'pasta, arròs o patata', pasta: 'verdura', llegum: 'verdura' }[tipusPrimer(p.primer || '')];
    var b = { ou: 'peix o carn', carn: 'peix o ou', peix: 'ou o carn', llegum: 'ou o peix' }[tipusSegon(p.segon || '')];
    if (!a && !b) return '';
    return 'Per sopar: ' + [a, b].filter(Boolean).join(' i ');
  }

  /** Una dieta d'al·lèrgia o intolerància, que demana l'avís. */
  function esDietaDAllergia(clau) {
    return /^sense-/.test(clau) || /sense/i.test((dades.dietes[clau] || {}).nom || '');
  }

  function pintarDietes() {
    var claus = Object.keys(dades.dietes).sort(function (a, b) {
      return (dades.dietes[a].ordre || 0) - (dades.dietes[b].ordre || 0) ||
             dades.dietes[a].nom.localeCompare(dades.dietes[b].nom, 'ca');
    });
    if (!dades.dietes[dieta]) dieta = claus[0];
    $('dietes').hidden = claus.length < 2;
    $('dietes').innerHTML = claus.map(function (k) {
      return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === dieta) + '">' + esc(dades.dietes[k].nom) + '</button>';
    }).join('');
  }

  function pintarAvisDieta() {
    var cal = esDietaDAllergia(dieta);
    $('franjaAvis').hidden = !cal;
    if (cal) $('avisDietaNom').textContent = dades.dietes[dieta].nom.toLowerCase();
  }

  function pintar() {
    var avui = iso(new Date());
    $('titol').textContent = titolSetmana(dilluns);
    var html = '', algun = false;

    for (var i = 0; i < 5; i++) {
      var d = sumaDies(dilluns, i), k = iso(d), p = (dades.dies[k] || {})[dieta];
      var esAvui = (k === avui);
      var cap = '<div class="num">' + d.getDate() + '<span class="nomdia">' + DIES[i] + '</span>' +
                (esAvui ? '<span class="xip">Avui</span>' : '') + '</div>';

      if (!p) { html += '<article class="dia' + (esAvui ? ' avui' : '') + '">' + cap + '<p class="festiu">Menú encara no disponible</p></article>'; continue; }
      algun = true;
      if (p.nota && !p.primer && !p.segon) {
        html += '<article class="dia' + (esAvui ? ' avui' : '') + '" id="d-' + k + '">' + cap +
                '<p class="nota">' + esc(p.nota) + '</p></article>'; continue;
      }
      if (p.festiu) { html += '<article class="dia' + (esAvui ? ' avui' : '') + '">' + cap + '<p class="festiu">No hi ha servei de menjador</p></article>'; continue; }

      var plats = '';
      if (p.nota) plats += '<div class="plat"><dt>Avui</dt><dd>' + esc(p.nota) + '</dd></div>';
      if (p.primer) plats += '<div class="plat"><dt>Primer</dt><dd>' + esc(p.primer) + '</dd></div>';
      if (p.segon) plats += '<div class="plat"><dt>Segon</dt><dd>' + esc(p.segon) + '</dd></div>';
      if (p.guarnicio) plats += '<div class="plat petit"><dt>Acompanyament</dt><dd>' + esc(p.guarnicio) + '</dd></div>';
      if (p.postres) plats += '<div class="plat petit"><dt>Postres</dt><dd>' + esc(p.postres.replace(/^Pa .+? i /, '')) + '</dd></div>';
      var s = sopar(p);
      html += '<article class="dia' + (esAvui ? ' avui' : '') + '" id="d-' + k + '">' + cap + '<dl class="plats">' + plats + '</dl>' +
              '<div class="peu">' + (s ? '<span class="sopar">' + esc(s) + '</span>' : '') + (p.kcal ? '<span>' + p.kcal + ' kcal</span>' : '') + '</div></article>';
    }
    if (!algun) html = '<div class="buit"><strong>Encara no hi ha el menú d\'aquesta setmana</strong>Es publica a principis de cada mes. Torna-hi d\'aquí a uns dies.</div>';
    $('dies').innerHTML = html;
    pintarAvisDieta();

    var i0 = setmanes.indexOf(iso(dilluns));
    $('ant').disabled = i0 <= 0 && !(setmanes.length && iso(dilluns) > setmanes[0]);
    $('seg').disabled = i0 >= setmanes.length - 1 && !(setmanes.length && iso(dilluns) < setmanes[setmanes.length - 1]);

    var url = dades.pdfs && dades.pdfs[iso(sumaDies(dilluns, 2)).slice(0, 7) + '|' + dieta];
    $('pdf').hidden = !url;
    if (url) $('pdf').href = url;

    // L'adreça només porta paràmetres si l'usuari ha canviat de setmana o de
    // dieta. Així, qui arriba de nou i copia l'adreça copia l'enllaç net.
    if (interaccio) {
      var u = new URL(location.href);
      u.searchParams.set('menu', dieta);
      u.searchParams.set('setmana', iso(dilluns));
      history.replaceState(null, '', u);
    }
    try { localStorage.setItem('menu-dieta', dieta); } catch (e) {}

    if (window.innerWidth < 880) {
      var a = document.querySelector('.dia.avui');
      if (a && !pintar.fet) { pintar.fet = true; a.scrollIntoView({ block: 'center' }); }
    }
  }

  function iniciar(d) {
    dades = d;
    var cl = Object.keys(d.dies).sort(), vistes = {};
    cl.forEach(function (k) { var p = k.split('-'); vistes[iso(dillunsDe(new Date(+p[0], p[1] - 1, +p[2])))] = 1; });
    setmanes = Object.keys(vistes).sort();

    var par = new URLSearchParams(location.search).get('menu'), guardada = null;
    try { guardada = localStorage.getItem('menu-dieta'); } catch (e) {}
    dieta = par || guardada || 'general';

    var ara = new Date();
    dilluns = dillunsDe(ara);
    if (ara.getDay() === 6 || ara.getDay() === 0) dilluns = sumaDies(dilluns, 7); // cap de setmana: la setmana que ve
    // Enllaç d'una setmana concreta (?setmana=AAAA-MM-DD). Si ja ha passat, s'obre la setmana actual.
    var ps = new URLSearchParams(location.search).get('setmana');
    if (ps && /^\d{4}-\d{2}-\d{2}$/.test(ps)) {
      var q = ps.split('-');
      var dp = dillunsDe(new Date(+q[0], q[1] - 1, +q[2]));
      if (dp >= dilluns) dilluns = dp;
    }
    if (d.actualitzat) {
      $('actualitzat').textContent = 'Actualitzat el ' + new Date(d.actualitzat).toLocaleDateString('ca', { day: 'numeric', month: 'long' }) + '.';
    }
    pintarDietes();
    pintar();
  }

  /** L'enllaç net, sense paràmetres: sempre obre la setmana que toca. */
  function enllacNet() { return location.origin + location.pathname; }

  function avisCopiat(text) {
    var b = $('copiar');
    b.textContent = text;
    setTimeout(function () { b.textContent = "Copia l'enllaç"; }, 2600);
  }

  $('dietes').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    interaccio = true;
    dieta = b.dataset.k;
    pintarDietes();
    pintar();
  });
  $('ant').addEventListener('click', function () { interaccio = true; dilluns = sumaDies(dilluns, -7); pintar(); });
  $('seg').addEventListener('click', function () { interaccio = true; dilluns = sumaDies(dilluns, 7); pintar(); });

  $('copiar').addEventListener('click', function () {
    var enllac = enllacNet();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(enllac).then(
        function () { avisCopiat('Enllaç copiat'); },
        function () { $('enllacVist').textContent = enllac; $('enllacVist').hidden = false; }
      );
    } else if (navigator.share) {
      navigator.share({ title: 'Menú del menjador', url: enllac }).catch(function () {});
    } else {
      $('enllacVist').textContent = enllac;
      $('enllacVist').hidden = false;
    }
  });

  fetch(FITXER_DADES + '?v=' + Date.now())
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(iniciar)
    .catch(function () {
      $('titol').textContent = 'Menú del menjador';
      $('dies').innerHTML = '<div class="buit"><strong>No s\'ha pogut carregar el menú</strong>Comprova la connexió i torna a obrir la pàgina.</div>';
    });
})();
