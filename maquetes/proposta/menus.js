/* Proposta · Menú del menjador · Vedruna Escorial Vic
   Llegeix menus.json. Dalt, el pròxim dinar; a sota, la setmana sencera. */
(function () {
  'use strict';
  var FITXER_DADES = '../../menus.json';

  var MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  var DIES = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres'];
  var CURT = ['dl', 'dt', 'dc', 'dj', 'dv'];
  var $ = function (id) { return document.getElementById(id); };
  var dades, dieta, dilluns, setmanes = [], interaccio = false;

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function sumaDies(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dillunsDe(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return sumaDies(x, -((x.getDay() + 6) % 7)); }
  function deMes(m) { return /^[aeiou]/.test(MESOS[m]) ? "d'" + MESOS[m] : 'de ' + MESOS[m]; }
  function del(n) { return (n === 1 || n === 11) ? "De l'" + n : 'Del ' + n; }
  function al(n) { return (n === 1 || n === 11) ? "a l'" + n : 'al ' + n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function postres(p) { return maj((p.postres || '').replace(/^Pa .+? i /, '')); }

  function titolSetmana(a) {
    var b = sumaDies(a, 4);
    if (a.getMonth() === b.getMonth()) return del(a.getDate()) + ' ' + al(b.getDate()) + ' ' + deMes(b.getMonth());
    return del(a.getDate()) + ' ' + deMes(a.getMonth()) + ' ' + al(b.getDate()) + ' ' + deMes(b.getMonth());
  }
  function esDietaDAllergia(clau) { return /^sense-/.test(clau) || /sense/i.test((dades.dietes[clau] || {}).nom || ''); }

  /** Què hi ha un dia per a la dieta triada: 'menu', 'nota', 'festiu' o 'cap'. */
  function menuDe(k) { return (dades.dies[k] || {})[dieta]; }
  function estat(p) {
    if (!p) return 'cap';
    if (p.nota && !p.primer && !p.segon) return 'nota';
    if (p.festiu) return 'festiu';
    return 'menu';
  }

  // ---------- el pròxim dinar ----------
  function pintarProper() {
    var avui = new Date(), kAvui = iso(avui), feiner = avui.getDay() >= 1 && avui.getDay() <= 5;
    var eAvui = estat(menuDe(kAvui)), trobat = null;
    for (var i = 0; i < 45 && !trobat; i++) {
      var d = sumaDies(avui, i), k = iso(d), e = estat(menuDe(k));
      if (d.getDay() >= 1 && d.getDay() <= 5 && (e === 'menu' || e === 'nota')) trobat = d;
    }
    var h = '', quan;
    if (!trobat) {
      $('properQuan').innerHTML = feiner && eAvui === 'festiu' ? '<b>Avui</b> no hi ha servei de menjador' : 'Pròxim dinar';
      $('properCos').innerHTML = '<p class="missatge">El menú següent encara no s\'ha publicat</p><p>L\'empresa del menjador el publica a final de cada mes, per al mes que ve.</p>';
      return;
    }
    var k = iso(trobat), p = menuDe(k), nom = DIES[(trobat.getDay() + 6) % 7] + ' ' + trobat.getDate() + ' ' + deMes(trobat.getMonth());
    if (k === kAvui) quan = '<b>Avui</b> · ' + nom;
    else if (k === iso(sumaDies(avui, 1))) quan = '<b>Demà</b> · ' + nom;
    else quan = '<b>Pròxim dinar</b> · ' + nom;
    $('properQuan').innerHTML = quan;
    if (feiner && eAvui === 'festiu') h += '<p class="nota-avui">Avui no hi ha servei de menjador.</p>';

    if (estat(p) === 'nota') {
      h += '<p class="missatge">' + esc(p.nota) + '</p><p>Hi ha menjador. Els plats no surten al menú del mes.</p>';
    } else {
      var llarg = function (s) { return s && s.length > 38 ? ' llarg' : ''; };
      h += '<dl class="plats">';
      if (p.nota) h += '<div class="plat"><dt>Avui</dt><dd>' + esc(p.nota) + '</dd></div>';
      if (p.primer) h += '<div class="plat' + llarg(p.primer) + '"><dt>Primer</dt><dd>' + esc(p.primer) + '</dd></div>';
      if (p.segon) h += '<div class="plat' + llarg(p.segon) + '"><dt>Segon</dt><dd>' + esc(p.segon) + '</dd></div>';
      if (p.guarnicio) h += '<div class="plat petit"><dt>Amb</dt><dd>' + esc(p.guarnicio) + '</dd></div>';
      if (p.postres) h += '<div class="plat petit"><dt>Postres</dt><dd>' + esc(postres(p)) + '</dd></div>';
      h += '</dl>';
      if (p.kcal) h += '<p class="kcal">' + p.kcal + ' kcal</p>';
    }
    $('properCos').innerHTML = h;
  }

  // ---------- la setmana ----------
  function pintarSetmana() {
    var kAvui = iso(new Date()), h = '', algun = false;
    $('titol').textContent = titolSetmana(dilluns);
    for (var i = 0; i < 5; i++) {
      var d = sumaDies(dilluns, i), k = iso(d), p = menuDe(k), e = estat(p), cos;
      var cls = 'dia' + (k === kAvui ? ' avui' : '') + (k < kAvui ? ' passat' : '') + (e === 'festiu' || e === 'cap' ? ' festa' : '');
      if (e !== 'cap') algun = true;
      if (e === 'cap') cos = '<p class="sense">Menú encara no disponible</p>';
      else if (e === 'festiu') cos = '<p class="sense">No hi ha servei de menjador</p>';
      else if (e === 'nota') cos = '<p class="es">' + esc(p.nota) + '</p>';
      else {
        var extra = [p.guarnicio, postres(p)].filter(Boolean).join(' · ');
        cos = '<p class="p1">' + esc(p.primer) + '</p><p class="p2">' + esc(p.segon) + '</p>' + (extra ? '<p class="pst">' + esc(extra) + '</p>' : '<p class="pst"></p>');
      }
      h += '<li class="' + cls + '"><p class="qui"><small>' + CURT[i] + '</small><b>' + d.getDate() + '</b>' +
           (k === kAvui ? '<i>avui</i>' : '') + '<span class="ocult"> ' + DIES[i] + '</span></p><div class="cos">' + cos + '</div></li>';
    }
    if (!algun) h = '<li class="buit"><strong>Encara no hi ha el menú d\'aquesta setmana</strong>Es publica a final de cada mes, per al mes que ve.</li>';
    $('dies').innerHTML = h;

    var i0 = setmanes.indexOf(iso(dilluns));
    $('ant').disabled = i0 <= 0 && !(setmanes.length && iso(dilluns) > setmanes[0]);
    $('seg').disabled = i0 >= setmanes.length - 1 && !(setmanes.length && iso(dilluns) < setmanes[setmanes.length - 1]);

    var url = dades.pdfs && dades.pdfs[iso(sumaDies(dilluns, 2)).slice(0, 7) + '|' + dieta];
    $('pdf').hidden = !url;
    if (url) $('pdf').href = url;
  }

  function pintarDietes() {
    var claus = Object.keys(dades.dietes).sort(function (a, b) {
      return (dades.dietes[a].ordre || 0) - (dades.dietes[b].ordre || 0) || dades.dietes[a].nom.localeCompare(dades.dietes[b].nom, 'ca');
    });
    if (!dades.dietes[dieta]) dieta = claus[0];
    $('caixaDieta').hidden = claus.length < 2;
    $('dietes').innerHTML = claus.map(function (k) {
      return '<label class="opcio"><input type="radio" name="dieta" value="' + k + '"' + (k === dieta ? ' checked' : '') + '><span>' + esc(dades.dietes[k].nom) + '</span></label>';
    }).join('');
  }

  function pintar() {
    $('dietaNom').textContent = dades.dietes[dieta].nom;
    var cal = esDietaDAllergia(dieta);
    $('avisDieta').hidden = !cal;
    if (cal) $('avisDietaNom').textContent = dades.dietes[dieta].nom.toLowerCase();
    pintarProper();
    pintarSetmana();
    if (interaccio) {
      var u = new URL(location.href);
      u.searchParams.set('menu', dieta);
      u.searchParams.set('setmana', iso(dilluns));
      history.replaceState(null, '', u);
    }
    try { localStorage.setItem('menu-dieta', dieta); } catch (e) {}
  }

  function iniciar(d) {
    dades = d;
    var vistes = {};
    Object.keys(d.dies).forEach(function (k) { var p = k.split('-'); vistes[iso(dillunsDe(new Date(+p[0], p[1] - 1, +p[2])))] = 1; });
    setmanes = Object.keys(vistes).sort();
    var par = new URLSearchParams(location.search).get('menu'), guardada = null;
    try { guardada = localStorage.getItem('menu-dieta'); } catch (e) {}
    dieta = par || guardada || 'general';

    var ara = new Date();
    dilluns = dillunsDe(ara);
    if (ara.getDay() === 6 || ara.getDay() === 0) dilluns = sumaDies(dilluns, 7);
    var ps = new URLSearchParams(location.search).get('setmana');
    if (ps && /^\d{4}-\d{2}-\d{2}$/.test(ps)) {
      var q = ps.split('-'), dp = dillunsDe(new Date(+q[0], q[1] - 1, +q[2]));
      if (dp >= dilluns) dilluns = dp;
    }
    if (d.actualitzat) $('actualitzat').textContent = 'Actualitzat el ' + new Date(d.actualitzat).toLocaleDateString('ca', { day: 'numeric', month: 'long' }) + '.';
    pintarDietes();
    pintar();
  }

  function enllacNet() { return location.origin + location.pathname; }
  function avisCopiat(t) { var b = $('copiar'); b.textContent = t; setTimeout(function () { b.textContent = "Copia l'enllaç"; }, 2600); }

  $('dietes').addEventListener('change', function (e) {
    if (!e.target.value) return;
    interaccio = true; dieta = e.target.value; pintar();
    $('caixaDieta').open = false;
  });
  $('ant').addEventListener('click', function () { interaccio = true; dilluns = sumaDies(dilluns, -7); pintar(); });
  $('seg').addEventListener('click', function () { interaccio = true; dilluns = sumaDies(dilluns, 7); pintar(); });
  $('copiar').addEventListener('click', function () {
    var enllac = enllacNet();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(enllac).then(function () { avisCopiat('Enllaç copiat'); },
        function () { $('enllacVist').textContent = enllac; $('enllacVist').hidden = false; });
    } else if (navigator.share) {
      navigator.share({ title: 'Menú del menjador', url: enllac }).catch(function () {});
    } else { $('enllacVist').textContent = enllac; $('enllacVist').hidden = false; }
  });

  fetch(FITXER_DADES + '?v=' + Date.now())
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(iniciar)
    .catch(function () {
      $('properQuan').textContent = 'Menú del menjador';
      $('properCos').innerHTML = '<p class="missatge">No s\'ha pogut carregar el menú</p><p>Comproveu la connexió i torneu a obrir la pàgina.</p>';
    });
})();
