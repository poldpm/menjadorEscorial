/* Menú del menjador · Vedruna Escorial Vic
   Llegeix menus.json i pinta una setmana: la que toca ara o, des del
   divendres a la tarda, la que ve (la que s'anuncia a Instagram). */
(function () {
  'use strict';
  var FITXER_DADES = 'menus.json';
  var HORA_CANVI_DIVENDRES = 15; // a partir d'aquesta hora, divendres ja ensenya la setmana que ve

  var MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  var DIES = ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres'];
  var $ = function (id) { return document.getElementById(id); };
  var dades, dieta, dilluns, dillunsPerDefecte, setmanes = [], interaccio = false, ambPlats = {};

  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function sumaDies(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function dillunsDe(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return sumaDies(x, -((x.getDay() + 6) % 7)); }
  function deMes(m) { return /^[aeiou]/.test(MESOS[m]) ? "d'" + MESOS[m] : 'de ' + MESOS[m]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function postres(p) { return maj((p.postres || '').replace(/^Pa .+? i /, '')); }

  function titolSetmana(a) {
    var b = sumaDies(a, 4);
    if (a.getMonth() === b.getMonth()) return a.getDate() + '–' + b.getDate() + ' ' + deMes(b.getMonth());
    return a.getDate() + ' ' + deMes(a.getMonth()) + ' – ' + b.getDate() + ' ' + deMes(b.getMonth());
  }
  function quinaSetmana() {
    var ara = dillunsDe(new Date()), dif = Math.round((dilluns - ara) / 864e5 / 7);
    if (dif === 0) return 'Aquesta setmana';
    if (dif === 1) return 'La setmana que ve';
    if (dif === -1) return 'La setmana passada';
    return 'Setmana del';
  }
  function esDietaDAllergia(clau) { return /^sense-/.test(clau); }
  // Dietes «només PDF» (els diabètics): no en publiquem cap plat, perquè porten
  // les racions d'hidrats i s'han de llegir al PDF oficial, sense copiar res.
  function nomesPdf(clau) { return !ambPlats[clau]; }

  function menuDe(k) { return (dades.dies[k] || {})[dieta]; }
  function estat(p) {
    if (!p) return 'cap';
    if (p.nota && !p.primer && !p.segon) return 'nota';
    if (p.festiu) return 'festiu';
    return 'menu';
  }

  // ---------- la setmana ----------
  function pintarSetmana() {
    var kAvui = iso(new Date()), h = '', algun = false;
    $('quina').textContent = quinaSetmana();
    $('titol').textContent = titolSetmana(dilluns);
    var mesDimecres = iso(sumaDies(dilluns, 2)).slice(0, 7);
    var url = dades.pdfs && dades.pdfs[mesDimecres + '|' + dieta];

    for (var i = 0; i < 5; i++) {
      var d = sumaDies(dilluns, i), k = iso(d), p = menuDe(k), e = estat(p);
      var cls = 'dia' + (k === kAvui ? ' avui' : '') + (k < kAvui ? ' passat' : '') + (e === 'festiu' || e === 'cap' ? ' tancat' : '');
      if (e !== 'cap') algun = true;
      var cap = '<h2 class="dia-cap"><span class="dia-nom">' + DIES[i] + '</span> <span class="dia-num">' + d.getDate() + '</span>' +
        (k === kAvui ? '<span class="marca-avui">Avui</span>' : '') + '</h2>';
      var cos;
      if (e === 'cap') cos = '<p class="sense">Menú encara no publicat</p>';
      else if (e === 'festiu') cos = '<p class="sense">No hi ha menjador</p>';
      else if (e === 'nota') cos = '<p class="nota">' + esc(p.nota) + '</p>';
      else {
        cos = '<dl class="plats">';
        if (p.nota) cos += '<div class="nota-dia"><dt class="ocult">Avís</dt><dd>' + esc(p.nota) + '</dd></div>';
        if (p.primer) cos += '<div><dt>1r</dt><dd>' + esc(p.primer) + '</dd></div>';
        if (p.segon) cos += '<div><dt>2n</dt><dd>' + esc(p.segon) + '</dd></div>';
        var extra = [p.guarnicio, postres(p)].filter(Boolean);
        if (extra.length) cos += '<div class="petit"><dt><span class="ocult">Acompanyament i postres</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></dt><dd>' + esc(extra.join(' · ')) + '</dd></div>';
        cos += '</dl>';
        if (p.kcal) cos += '<p class="kcal">' + p.kcal + ' kcal</p>';
      }
      h += '<li class="' + cls + '"' + (k === kAvui ? ' aria-current="date"' : '') + '>' + cap + cos + '</li>';
    }
    if (!algun) h = '<li class="buit"><strong>El menú d\'aquesta setmana encara no s\'ha publicat</strong>L\'empresa del menjador el publica a final de cada mes, per al mes que ve.</li>';
    if (nomesPdf(dieta)) h = caixaNomesPdf(url, +mesDimecres.slice(5) - 1);
    $('dies').innerHTML = h;

    var i0 = setmanes.indexOf(iso(dilluns));
    $('ant').disabled = i0 <= 0 && !(setmanes.length && iso(dilluns) > setmanes[0]);
    $('seg').disabled = i0 >= setmanes.length - 1 && !(setmanes.length && iso(dilluns) < setmanes[setmanes.length - 1]);

    $('pdf').hidden = !url || nomesPdf(dieta);
    if (url) $('pdf').href = url;
  }

  function caixaNomesPdf(url, mes) {
    var diab = /^(llar-)?diabetic/.test(dieta);
    var per = diab ? 'El menú diabètic porta les racions d\'hidrats de carboni de cada plat. ' : '';
    if (!url) return '<li class="buit"><strong>Aquest menú es consulta en PDF</strong>' + per +
      'El ' + deMes(mes) + ' encara no s\'ha publicat.</li>';
    return '<li class="buit nomes-pdf"><strong>Aquest menú es consulta en PDF</strong><p>' +
      (diab ? per + 'Les trobareu exactes al PDF oficial del mes.' : 'Aquesta dieta només es publica en PDF.') + '</p>' +
      '<a class="boto ple" href="' + esc(url) + '" target="_blank" rel="noopener">Obre el menú en PDF</a></li>';
  }

  // ---------- les dietes ----------
  function pintarDietes() {
    var claus = Object.keys(dades.dietes).sort(function (a, b) {
      return (dades.dietes[a].ordre || 0) - (dades.dietes[b].ordre || 0) || dades.dietes[a].nom.localeCompare(dades.dietes[b].nom, 'ca');
    });
    if (!dades.dietes[dieta]) dieta = claus[0];
    $('dietes').hidden = claus.length < 2;
    var opc = function (k) { return '<option value="' + k + '"' + (k === dieta ? ' selected' : '') + '>' + esc(dades.dietes[k].nom) + '</option>'; };
    var menu = claus.filter(function (k) { return !esDietaDAllergia(k); }).map(opc).join('');
    var sense = claus.filter(esDietaDAllergia).map(opc).join('');
    $('dieta').innerHTML = sense ? '<optgroup label="Menú">' + menu + '</optgroup><optgroup label="Al·lèrgies i intoleràncies">' + sense + '</optgroup>' : menu;
  }

  function pintar() {
    var cal = esDietaDAllergia(dieta);
    $('avisDieta').hidden = !cal;
    if (cal) $('avisDietaNom').textContent = dades.dietes[dieta].nom.toLowerCase();
    pintarSetmana();
    if (interaccio) {
      var u = new URL(location.href);
      u.searchParams.set('menu', dieta);
      if (iso(dilluns) !== iso(dillunsPerDefecte)) u.searchParams.set('setmana', iso(dilluns));
      else u.searchParams.delete('setmana');
      history.replaceState(null, '', u);
    }
    try { localStorage.setItem('menu-dieta', dieta); } catch (e) {}
  }

  function setmanaPerDefecte() {
    var ara = new Date(), dl = dillunsDe(ara), dia = ara.getDay();
    // Divendres a la tarda i el cap de setmana: la setmana que ve, la que es penja a Instagram.
    if (dia === 6 || dia === 0 || (dia === 5 && ara.getHours() >= HORA_CANVI_DIVENDRES)) dl = sumaDies(dl, 7);
    return dl;
  }

  function iniciar(d) {
    dades = d;
    var vistes = {};
    Object.keys(d.dies).forEach(function (k) { var p = k.split('-'); vistes[iso(dillunsDe(new Date(+p[0], p[1] - 1, +p[2])))] = 1; });
    setmanes = Object.keys(vistes).sort();
    ambPlats = {};
    Object.keys(d.dies).forEach(function (k) { Object.keys(d.dies[k]).forEach(function (c) { ambPlats[c] = 1; }); });
    var par = new URLSearchParams(location.search).get('menu'), guardada = null;
    try { guardada = localStorage.getItem('menu-dieta'); } catch (e) {}
    dieta = par || guardada || 'general';

    dilluns = dillunsPerDefecte = setmanaPerDefecte();
    var ps = new URLSearchParams(location.search).get('setmana');
    if (ps && /^\d{4}-\d{2}-\d{2}$/.test(ps)) {
      var q = ps.split('-'), dp = dillunsDe(new Date(+q[0], q[1] - 1, +q[2]));
      if (dp >= dillunsDe(new Date())) dilluns = dp; // un enllaç antic no porta a una setmana passada
    }
    if (d.actualitzat) $('actualitzat').textContent = 'Actualitzat el ' + new Date(d.actualitzat).toLocaleDateString('ca', { day: 'numeric', month: 'long' }) + '.';
    pintarDietes();
    pintar();
  }

  function enllacNet() { return location.origin + location.pathname; }
  function avisCopiat(t) { var b = $('copiar'); b.textContent = t; setTimeout(function () { b.textContent = "Copia l'enllaç"; }, 2600); }

  $('dieta').addEventListener('change', function (e) {
    interaccio = true; dieta = e.target.value; pintar();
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
    .then(function (d) {
      try { iniciar(d); } catch (e) { error('Torneu a carregar la pàgina.'); }
    }, function () { error('Comproveu la connexió i torneu a obrir la pàgina.'); });

  function error(que) {
    $('titol').textContent = 'Menú no disponible';
    $('dies').innerHTML = '<li class="buit"><strong>No s\'ha pogut mostrar el menú</strong>' + que + '</li>';
  }
})();
