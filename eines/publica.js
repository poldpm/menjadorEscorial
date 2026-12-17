#!/usr/bin/env node
/**
 * Publica un menú al menus.json, comprovant abans que la lectura sigui bona.
 *
 *   node eines/publica.js estat
 *       Diu què hi ha publicat ara mateix i si va endarrerit.
 *
 *   node eines/publica.js afegeix --clau sense-gluten --nom "Sense gluten" --ordre 1 \
 *                                 --pdf <id_del_drive> --text fitxer.txt
 *       Llegeix el text del PDF, el comprova i l'afegeix. Si alguna comprovació
 *       falla, NO toca el menus.json i surt amb error. El text ha de sortir
 *       d'eines/text-del-doc.js, que marca el que el PDF té en lletra blanca.
 *
 *   node eines/publica.js nota --dia 2026-12-19 --text "Dinar especial de Nadal"
 *       Posa una nota a un dia sense plats (dinars especials).
 *
 *   node eines/publica.js pdf --clau diabetic-5r --nom "Diabètic 5R" --ordre 60 \
 *                             --mes 2027-01 --pdf <id_del_drive>
 *       Dietes «només PDF» (els diabètics): no se'n llegeix cap plat, perquè
 *       porten les racions d'hidrats i no s'han de copiar. La web hi posa
 *       només l'enllaç al PDF oficial. Decidit per en Pol el 17/12/2026.
 */
var fs = require('fs');
var path = require('path');
var parser = require(path.join(__dirname, 'parser.js'));

var ARREL = path.join(__dirname, '..');
var FITXER = path.join(ARREL, 'menus.json');
var DIES_A_GUARDAR = 120;
var MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];

// ---------- comprovacions ----------
// Qualsevol d'aquestes que falli vol dir que el PDF s'ha llegit malament.
// Val més no publicar res que publicar un menú equivocat: ho llegeixen famílies.
function comprovar(r, text) {
  var problemes = [];
  var dies = Object.keys(r.dies).sort();

  if (dies.length < 15) problemes.push('només ' + dies.length + ' dies (n\'hi hauria d\'haver uns 25)');

  var ambPlats = dies.filter(function (k) { return r.dies[k].primer || r.dies[k].segon; });
  if (ambPlats.length < 12) problemes.push('només ' + ambPlats.length + ' dies amb plats');

  var pla = String(text).replace(/[\u27E6\u27E7]/g, ' ').replace(/\s+/g, ' ');
  var MAJ = /(?:^|\s)[A-ZÀÁÈÉÍÏÒÓÚÜÇÑ][A-ZÀÁÈÉÍÏÒÓÚÜÇÑ0-9·’-]+(?:\s+[A-ZÀÁÈÉÍÏÒÓÚÜÇÑ][A-ZÀÁÈÉÍÏÒÓÚÜÇÑ0-9·’-]+)+/;

  dies.forEach(function (k) {
    var d = r.dies[k];
    ['primer', 'segon', 'guarnicio', 'postres'].forEach(function (camp) {
      var v = d[camp];
      if (!v) return;
      if (/\bSetmana\b|\bSin\b|\bBasal\b|Llistat d|Dieta |Ordre /.test(v)) problemes.push(k + ' ' + camp + ': hi ha text del llistat → "' + v + '"');
      if (MAJ.test(v)) problemes.push(k + ' ' + camp + ': hi ha al·lèrgens enganxats → "' + v + '"');
      if (v.length > 95) problemes.push(k + ' ' + camp + ': massa llarg → "' + v.slice(0, 60) + '…"');
      if (pla.indexOf(v) < 0) problemes.push(k + ' ' + camp + ': no surt literalment al PDF → "' + v + '"');
    });
  });
  return problemes;
}

function llegir() {
  if (!fs.existsSync(FITXER)) return { dietes: {}, pdfs: {}, dies: {} };
  return JSON.parse(fs.readFileSync(FITXER, 'utf8'));
}
function desar(d) {
  var limit = new Date(Date.now() - DIES_A_GUARDAR * 86400000).toISOString().slice(0, 10);
  Object.keys(d.dies).forEach(function (k) { if (k < limit) delete d.dies[k]; });
  var vives = {};
  Object.keys(d.dies).forEach(function (k) { Object.keys(d.dies[k]).forEach(function (c) { vives[c] = 1; }); });
  // Les dietes «només PDF» (diabètics) no tenen dies: viuen mentre tinguin un PDF recent.
  Object.keys(d.pdfs).forEach(function (k) { var p = k.split('|'); if (p[0] >= limit.slice(0, 7)) vives[p[1]] = 1; });
  Object.keys(d.dietes).forEach(function (c) { if (!vives[c]) delete d.dietes[c]; });
  // Cap PDF d'una dieta que ja no hi és: el validador del web de l'escola el rebutjaria.
  Object.keys(d.pdfs).forEach(function (k) { if (!d.dietes[k.split('|')[1]]) delete d.pdfs[k]; });
  d.actualitzat = new Date().toISOString();
  fs.writeFileSync(FITXER, JSON.stringify(d));
}
function args() {
  var a = {}, v = process.argv.slice(3);
  for (var i = 0; i < v.length; i++) if (v[i].slice(0, 2) === '--') a[v[i].slice(2)] = v[i + 1];
  return a;
}

// ---------- estat ----------
function estat() {
  var d = llegir();
  var dies = Object.keys(d.dies).sort();
  var edat = d.actualitzat ? Math.floor((Date.now() - new Date(d.actualitzat)) / 86400000) : 999;
  console.log('Actualitzat fa ' + edat + ' dies (' + (d.actualitzat || '?') + ')');
  console.log('Dies publicats: ' + dies.length + (dies.length ? '  (' + dies[0] + ' → ' + dies[dies.length - 1] + ')' : ''));
  console.log('Dietes: ' + Object.keys(d.dietes).map(function (c) { return c; }).join(', '));
  var nomesPdf = Object.keys(d.pdfs).filter(function (k) {
    var c = k.split('|')[1];
    return !dies.some(function (dia) { return d.dies[dia][c]; });
  }).sort();
  if (nomesPdf.length) console.log('Només PDF (sense plats a la web): ' + nomesPdf.map(function (k) { return k.replace('|', ' '); }).join(', '));

  var permes = {};
  dies.forEach(function (k) {
    var m = k.slice(0, 7);
    permes[m] = permes[m] || {};
    Object.keys(d.dies[k]).forEach(function (c) { permes[m][c] = 1; });
  });
  console.log('\nPer mes:');
  Object.keys(permes).sort().forEach(function (m) {
    console.log('  ' + m + ': ' + Object.keys(permes[m]).sort().join(', '));
  });

  // El mes en curs ha d'estar publicat sempre. El següent, l'empresa el penja
  // els últims dies del mes (el novembre de 2026, el dia 30): fins a l'1 que no
  // hi sigui encara és normal, i només cal mirar-ho, no alarmar-se.
  var ara = new Date();
  var actual = mesClau(ara, 0), vinent = mesClau(ara, 1);
  var faltaActual = !permes[actual] || !permes[actual].general;
  var faltaVinent = !permes[vinent] || !permes[vinent].general;

  console.log('');
  if (faltaActual) console.log('FALTA EL MENÚ DEL MES EN CURS (' + actual + '). Això sí que és un problema.');
  else console.log('El mes en curs (' + actual + ') hi és.');

  if (ara.getDate() >= 27) {
    console.log(faltaVinent
      ? 'Pendent: el mes vinent (' + vinent + ') encara no hi és. Mira si ja han penjat els PDF.'
      : 'El mes vinent (' + vinent + ') ja hi és.');
  }
  // Una fila de postres mal llegida no deixa la web en blanc, i per això es pot
  // passar per alt un mes sencer (desembre de 2026: tres dietes sense postres).
  var mesAra = mesClau(ara, 0);
  var faltenPostres = {};
  dies.filter(function (k) { return k.slice(0, 7) >= mesAra; }).forEach(function (k) {
    Object.keys(d.dies[k]).forEach(function (c) {
      var p = d.dies[k][c];
      if (!p.primer && !p.segon) return;
      var id = k.slice(0, 7) + ' ' + c;
      faltenPostres[id] = faltenPostres[id] || 0;
      if (!p.postres) faltenPostres[id]++;
    });
  });
  var dolents = Object.keys(faltenPostres).filter(function (id) { return faltenPostres[id] > 0; }).sort();
  if (dolents.length) {
    console.log('\nAVÍS: hi ha dies amb plats però sense postres. Mira el PDF: si hi són,');
    console.log('el lector les ha perdudes i cal tornar a publicar aquestes dietes.');
    dolents.forEach(function (id) { console.log('  · ' + id + ': ' + faltenPostres[id] + ' dies'); });
  }
  if (edat > 40) console.log('AVÍS: fa més de 40 dies que no s\'actualitza.');
  process.exitCode = (faltaActual || edat > 40) ? 1 : 0;
}
function mesClau(d, suma) {
  var x = new Date(d.getFullYear(), d.getMonth() + suma, 1);
  return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0');
}

// ---------- afegeix ----------
function afegeix() {
  var a = args();
  ['clau', 'nom', 'text'].forEach(function (k) { if (!a[k]) { console.error('Falta --' + k); process.exit(2); } });
  var text = fs.readFileSync(a.text, 'utf8');
  // Sense les marques de text blanc no es poden veure els dies amagats del
  // PDF (vacances amb els plats de la plantilla en blanc): no es publica.
  // Cal treure el text amb eines/text-del-doc.js. Vegeu ACTUALITZAR.md.
  if (text.indexOf(parser.OCULT_INI) < 0 && !a['sense-marques']) {
    console.error('NO PUBLICO: aquest text no diu quines parts del PDF són en lletra blanca.');
    console.error('Treu-lo amb eines/text-del-doc.js (vegeu ACTUALITZAR.md). Si de debò el PDF');
    console.error('no té res amagat, torna-ho a provar amb --sense-marques si.');
    process.exit(1);
  }
  var r;
  try { r = parser.parsejarMenu(text); }
  catch (e) { console.error('NO PUBLICO: el lector ha fallat → ' + e.message); process.exit(1); }

  var problemes = comprovar(r, text);
  if (problemes.length) {
    console.error('NO PUBLICO, la lectura no quadra (' + problemes.length + ' problemes):');
    problemes.slice(0, 12).forEach(function (p) { console.error('  · ' + p); });
    process.exit(1);
  }

  var d = llegir();
  var mes = r.any + '-' + String(r.mes + 1).padStart(2, '0');
  var nous = 0;
  d.dietes[a.clau] = { nom: a.nom, ordre: a.ordre ? +a.ordre : 50 };
  if (a.pdf) {
    d.pdfs[mes + '|' + a.clau] = 'https://drive.google.com/file/d/' + a.pdf + '/view';
    // el PDF d'un mes també cobreix els primers dies del mes següent
    var seg = mesClau(new Date(r.any, r.mes, 1), 1);
    if (!d.pdfs[seg + '|' + a.clau]) d.pdfs[seg + '|' + a.clau] = d.pdfs[mes + '|' + a.clau];
  }
  // Els dies que aquest PDF cobreix i que ja no hi surten (per exemple, els
  // que abans es publicaven per error des del text amagat) es treuen. Els d'un
  // altre mes, només si aquell mes no té el seu propi PDF publicat.
  var aquest = a.pdf || '';
  var u = new Date(Date.UTC(r.any, r.mes, 1)), fiMes = new Date(Date.UTC(r.any, r.mes + 1, 0));
  var desde = new Date(u.getTime() - ((u.getUTCDay() + 6) % 7) * 86400000);
  var fins = new Date(fiMes.getTime() + (7 - ((fiMes.getUTCDay() + 6) % 7)) * 86400000);
  var trets = [];
  Object.keys(d.dies).forEach(function (dia) {
    if (dia < desde.toISOString().slice(0, 10) || dia >= fins.toISOString().slice(0, 10)) return;
    if (r.dies[dia] || !d.dies[dia][a.clau]) return;
    var altre = d.pdfs[dia.slice(0, 7) + '|' + a.clau];
    if (dia.slice(0, 7) !== mes && altre && (!aquest || altre.indexOf(aquest) < 0)) return;
    delete d.dies[dia][a.clau];
    if (!Object.keys(d.dies[dia]).length) delete d.dies[dia];
    trets.push(dia);
  });
  Object.keys(r.dies).forEach(function (dia) {
    if (!d.dies[dia]) { d.dies[dia] = {}; }
    if (!d.dies[dia][a.clau]) nous++;
    // una nota escrita a mà no es perd en tornar a llegir el PDF
    var abans = d.dies[dia][a.clau];
    d.dies[dia][a.clau] = r.dies[dia];
    if (abans && abans.nota && !r.dies[dia].nota) {
      d.dies[dia][a.clau].nota = abans.nota;
      delete d.dies[dia][a.clau].festiu;
    }
  });
  desar(d);
  if (trets.length) console.log('Trets (ja no surten al PDF): ' + trets.join(', '));
  console.log('PUBLICAT  ' + a.clau + '  ' + MESOS[r.mes] + ' ' + r.any +
              '  (' + Object.keys(r.dies).length + ' dies, ' + nous + ' de nous)');
  var sensePostres = Object.keys(r.dies).filter(function (dia) {
    var p = r.dies[dia];
    return (p.primer || p.segon) && !p.postres;
  });
  if (sensePostres.length) {
    console.log('AVÍS: ' + sensePostres.length + ' dies s\'han publicat sense postres.');
    console.log('Si al PDF hi surten, el lector les ha perdudes: mira eines/parser.js.');
  }
}

// ---------- nota ----------
function nota() {
  var a = args();
  if (!a.dia || !a.text) { console.error('Cal --dia AAAA-MM-DD i --text "..."'); process.exit(2); }
  var d = llegir();
  if (!d.dies[a.dia]) { console.error('El dia ' + a.dia + ' no hi és.'); process.exit(1); }
  Object.keys(d.dies[a.dia]).forEach(function (c) {
    d.dies[a.dia][c].nota = a.text;
    delete d.dies[a.dia][c].festiu;
  });
  desar(d);
  console.log('Nota posada al ' + a.dia + ' en ' + Object.keys(d.dies[a.dia]).length + ' dietes.');
}

// ---------- pdf (dietes només amb l'enllaç) ----------
function pdf() {
  var a = args();
  ['clau', 'nom', 'mes', 'pdf'].forEach(function (k) { if (!a[k]) { console.error('Falta --' + k); process.exit(2); } });
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.clau)) { console.error('Clau estranya: ' + a.clau); process.exit(2); }
  if (!/^20\d\d-(0[1-9]|1[0-2])$/.test(a.mes)) { console.error('--mes ha de ser AAAA-MM'); process.exit(2); }
  if (!/^[\w-]{20,}$/.test(a.pdf)) { console.error('--pdf ha de ser l\'id del fitxer al Drive'); process.exit(2); }
  var d = llegir();
  var teDies = Object.keys(d.dies).some(function (k) { return d.dies[k][a.clau]; });
  if (teDies) { console.error('NO PUBLICO: ' + a.clau + ' ja té plats publicats; no pot ser «només PDF».'); process.exit(1); }
  d.dietes[a.clau] = { nom: a.nom, ordre: a.ordre ? +a.ordre : 60 };
  d.pdfs[a.mes + '|' + a.clau] = 'https://drive.google.com/file/d/' + a.pdf + '/view';
  desar(d);
  console.log('PUBLICAT (només PDF)  ' + a.clau + '  ' + a.mes);
}

var ordre = process.argv[2];
if (ordre === 'estat') estat();
else if (ordre === 'afegeix') afegeix();
else if (ordre === 'nota') nota();
else if (ordre === 'pdf') pdf();
else { console.error('Ordres: estat | afegeix | nota | pdf'); process.exit(2); }
