#!/usr/bin/env node
/**
 * Treu el text d'un PDF de menú ja convertit a Document de Google, marcant el
 * text en lletra blanca (el que el PDF té amagat). És el que fa extreureText()
 * a Code.gs, però per a la via de publica.js.
 *
 *   node eines/text-del-doc.js doc.json > text.txt
 *
 * doc.json és el que torna l'API de Google Docs (documents.get): el connector
 * read_doc o l'API directa. No serveix el text pla de read_file_content: no
 * diu de quin color és cada tros, i els dies amagats es colarien a la web.
 */
var fs = require('fs');
var path = require('path');
var parser = require(path.join(__dirname, 'parser.js'));

var d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
if (d.content) d = d.content;
var trossos = [], ocults = 0;

function blanc(estil) {
  var c = estil && estil.foregroundColor && estil.foregroundColor.color && estil.foregroundColor.color.rgbColor;
  if (!c) return false;
  return (c.red || 0) > 0.97 && (c.green || 0) > 0.97 && (c.blue || 0) > 0.97;
}
function recorre(o) {
  if (Array.isArray(o)) { o.forEach(recorre); return; }
  if (!o || typeof o !== 'object') return;
  if (o.textRun) {
    var t = o.textRun.content || '';
    if (blanc(o.textRun.textStyle) && t.trim()) { trossos.push(parser.OCULT_INI + t + parser.OCULT_FI); ocults++; }
    else trossos.push(t);
    return;
  }
  if (o.tableCells) { o.tableCells.forEach(function (c) { recorre(c); trossos.push('\n'); }); return; }
  Object.keys(o).forEach(function (k) { if (k !== 'textStyle' && k !== 'paragraphStyle') recorre(o[k]); });
}
// Només el cos del document, en ordre (pestanyes noves o format antic)
var cossos = d.tabs ? d.tabs.map(function (t) { return t.documentTab && t.documentTab.body; }) : [d.body];
cossos.forEach(function (b) { if (b) recorre(b.content); });

process.stdout.write(trossos.join(''));
process.stderr.write('Trossos de text amagat (lletra blanca): ' + ocults + '\n');
