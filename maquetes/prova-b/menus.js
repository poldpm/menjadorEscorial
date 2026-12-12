/* Prova B · llegeix menus.json i pinta la setmana amb el dia triat en gran. */
(function () {
  'use strict';
  var FITXER_DADES = '../../menus.json';

  var MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  var DIES = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres'];
  var CURT = ['dl', 'dt', 'dc', 'dj', 'dv'];
  var $ = function (id) { return document.getElementById(id); };
  var dades, dieta, dilluns, triat = 0, setmanes = [], interaccio = false;

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function sumaDies(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dillunsDe(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var w = (x.getDay() + 6) % 7; return sumaDies(x, -w); }
  function deMes(m) { return /^[aeiou]/.test(MESOS[m]) ? "d'" + MESOS[m] : 'de ' + MESOS[m]; }
  function del(n) { return (n === 1 || n === 11) ? "De l'" + n : 'Del ' + n; }
  function al(n) { return (n === 1 || n === 11) ? "a l'" + n : 'al ' + n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function majuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function titolSetmana(a) {
    var b = sumaDies(a, 4);
    if (a.getMonth() === b.getMonth()) return del(a.getDate()) + ' ' + al(b.getDate()) + ' ' + deMes(b.getMonth());
    return del(a.getDate()) + ' ' + deMes(a.getMonth()) + ' ' + al(b.getDate()) + ' ' + deMes(b.getMonth());
  }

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
    return [a, b].filter(Boolean).join(' i ');
  }
  function postres(p) { return (p.postres || '').replace(/^Pa .+? i /, ''); }

  function esDietaDAllergia(clau) {
    return /^sense-/.test(clau) || /sense/i.test((dades.dietes[clau] || {}).nom || '');
  }

  /** Què hi ha un dia: 'menu', 'nota', 'festiu' o 'cap'. */
  function estat(p) {
    if (!p) return 'cap';
    if (p.nota && !p.primer && !p.segon) return 'nota';
    if (p.festiu) return 'festiu';
    return 'menu';
  }
  function menuDe(i) { return (dades.dies[iso(sumaDies(dilluns, i))] || {})[dieta]; }

  function pintarDietes() {
    var claus = Object.keys(dades.dietes).sort(function (a, b) {
      return (dades.dietes[a].ordre || 0) - (dades.dietes[b].ordre || 0) ||
             dades.dietes[a].nom.localeCompare(dades.dietes[b].nom, 'ca');
    });
    if (!dades.dietes[dieta]) dieta = claus[0];
    $('caixaDieta').hidden = claus.length < 2;
    $('dieta').innerHTML = claus.map(function (k) {
      return '<option value="' + k + '"' + (k === dieta ? ' selected' : '') + '>' + esc(dades.dietes[k].nom) + '</option>';
    }).join('');
  }

  function quanEs(i) {
    var d = sumaDies(dilluns, i), k = iso(d), avui = new Date();
    var nom = DIES[i] + ' ' + d.getDate() + ' ' + deMes(d.getMonth());
    if (k === iso(avui)) return 'Avui <span>· ' + nom + '</span>';
    if (k === iso(sumaDies(avui, 1))) return 'Demà <span>· ' + nom + '</span>';
    return majuscula(nom);
  }

  function pintarHeroi(anima) {
    var p = menuDe(triat), e = estat(p), h = '<p class="quan">' + quanEs(triat) + '</p>';
    if (e === 'cap') h += '<p class="res">Menú encara no disponible</p><p class="res-sub">Es publica a final de cada mes per al mes següent.</p>';
    else if (e === 'festiu') h += '<p class="res">No hi ha servei de menjador</p>';
    else if (e === 'nota') h += '<p class="res nota">' + esc(p.nota) + '</p><p class="res-sub">Hi ha menjador. Els plats no surten al menú del mes.</p>';
    else {
      if (p.nota) h += '<p class="et">Avui</p><p class="plat">' + esc(p.nota) + '</p>';
      if (p.primer) h += '<p class="et">Primer</p><h2 class="plat' + (p.primer.length > 42 ? ' llarg' : '') + '">' + esc(p.primer) + '</h2>';
      if (p.segon) h += '<p class="et">Segon</p><p class="plat' + (p.segon.length > 42 ? ' llarg' : '') + '">' + esc(p.segon) + '</p>';
      var ex = '';
      if (p.guarnicio) ex += '<div><span>Acompanyament</span><p>' + esc(p.guarnicio) + '</p></div>';
      if (postres(p)) ex += '<div><span>Postres</span><p>' + esc(majuscula(postres(p))) + '</p></div>';
      if (ex) h += '<div class="extra">' + ex + '</div>';
      var s = sopar(p);
      if (s) h += '<p class="sopar"><b>Per sopar:</b> ' + esc(s) + '</p>';
      if (p.kcal) h += '<p class="kcal">' + p.kcal + ' kcal</p>';
    }
    var m = $('heroi');
    m.innerHTML = h;
    if (anima) { m.classList.remove('entra'); void m.offsetWidth; m.classList.add('entra'); }
  }

  function pintarTira() {
    var avui = iso(new Date()), h = '';
    for (var i = 0; i < 5; i++) {
      var d = sumaDies(dilluns, i), e = estat(menuDe(i)), esAvui = iso(d) === avui;
      var cls = (e === 'festiu' ? 'sense' : '') + (e === 'nota' ? ' especial' : '');
      var nom = DIES[i] + ' ' + d.getDate() + (esAvui ? ', avui' : '') + (e === 'festiu' ? ', sense menjador' : '') + (e === 'nota' ? ', dinar especial' : '');
      h += '<button type="button" data-i="' + i + '" class="' + cls + '" aria-pressed="' + (i === triat) + '" aria-label="' + nom + '">' +
           '<b>' + d.getDate() + '</b><small>' + (esAvui ? 'avui' : e === 'festiu' ? 'festa' : CURT[i]) + '</small></button>';
    }
    $('tira').innerHTML = h;
  }

  function pintarResta() {
    var avui = iso(new Date()), h = '', algun = false;
    for (var i = 0; i < 5; i++) {
      var d = sumaDies(dilluns, i), p = menuDe(i), e = estat(p), t;
      if (e !== 'cap') algun = true;
      if (e === 'cap') t = '<em>Menú encara no disponible</em>';
      else if (e === 'festiu') t = '<em>No hi ha servei de menjador</em>';
      else if (e === 'nota') t = '<span class="es">' + esc(p.nota) + '</span>';
      else t = esc(p.primer) + ' <em>·</em> ' + esc(p.segon);
      h += '<button type="button" class="fila' + (iso(d) < avui ? ' passat' : '') + (i === triat ? ' on' : '') + '" data-i="' + i + '"' + (i === triat ? ' aria-current="true"' : '') + '>' +
           '<i>' + majuscula(CURT[i]) + ' ' + d.getDate() + '</i><span class="txt">' + t + '</span></button>';
    }
    $('files').innerHTML = h;
    return algun || estat(menuDe(triat)) !== 'cap';
  }

  function triaInicial() {
    var avui = iso(new Date());
    for (var i = 0; i < 5; i++) if (iso(sumaDies(dilluns, i)) === avui) return i;
    for (i = 0; i < 5; i++) if (estat(menuDe(i)) === 'menu' || estat(menuDe(i)) === 'nota') return i;
    return 0;
  }

  function pintar(anima) {
    $('titol').textContent = titolSetmana(dilluns);
    pintarTira();
    var hiHa = pintarResta();
    $('resta').hidden = !hiHa;
    if (!hiHa) {
      $('heroi').innerHTML = '<div class="buit"><strong>Encara no hi ha el menú d\'aquesta setmana</strong>Es publica a final de cada mes per al mes següent. Torneu-hi d\'aquí a uns dies.</div>';
    } else pintarHeroi(anima);

    var cal = esDietaDAllergia(dieta);
    $('franjaAvis').hidden = !cal;
    if (cal) $('avisDietaNom').textContent = dades.dietes[dieta].nom.toLowerCase();

    var i0 = setmanes.indexOf(iso(dilluns));
    $('ant').disabled = i0 <= 0 && !(setmanes.length && iso(dilluns) > setmanes[0]);
    $('seg').disabled = i0 >= setmanes.length - 1 && !(setmanes.length && iso(dilluns) < setmanes[setmanes.length - 1]);

    var url = dades.pdfs && dades.pdfs[iso(sumaDies(dilluns, 2)).slice(0, 7) + '|' + dieta];
    $('pdf').hidden = !url;
    if (url) $('pdf').href = url;

    if (interaccio) {
      var u = new URL(location.href);
      u.searchParams.set('menu', dieta);
      u.searchParams.set('setmana', iso(dilluns));
      history.replaceState(null, '', u);
    }
    try { localStorage.setItem('menu-dieta', dieta); } catch (e) {}
  }

  function canviSetmana(n) { interaccio = true; dilluns = sumaDies(dilluns, n); triat = triaInicial(); pintar(true); }
  function triaDia(i) { triat = i; pintar(true); }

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
    triat = triaInicial();
    if (d.actualitzat) $('actualitzat').textContent = 'Actualitzat el ' + new Date(d.actualitzat).toLocaleDateString('ca', { day: 'numeric', month: 'long' }) + '.';
    pintarDietes();
    pintar(false);
  }

  function enllacNet() { return location.origin + location.pathname; }
  function avisCopiat(text) { var b = $('copiar'); b.textContent = text; setTimeout(function () { b.textContent = "Copia l'enllaç"; }, 2600); }

  $('dieta').addEventListener('change', function () { interaccio = true; dieta = this.value; pintar(true); });
  $('tira').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) triaDia(+b.dataset.i); });
  $('files').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    triaDia(+b.dataset.i);
    if (window.innerWidth < 960) $('tira').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  $('ant').addEventListener('click', function () { canviSetmana(-7); });
  $('seg').addEventListener('click', function () { canviSetmana(7); });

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
      $('titol').textContent = 'Menú del menjador';
      $('heroi').innerHTML = '<div class="buit"><strong>No s\'ha pogut carregar el menú</strong>Comproveu la connexió i torneu a obrir la pàgina.</div>';
      $('resta').hidden = true;
    });
})();
