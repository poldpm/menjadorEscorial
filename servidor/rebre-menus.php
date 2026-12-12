<?php
/**
 * rebre-menus.php · Vedruna Escorial Vic
 *
 * Rep el menus.json que envia l'Apps Script i el desa al costat de l'index.html.
 * Així la web del domini de l'escola s'actualitza sola, sense dependre de ningú
 * de fora i sense que cap família hagi de carregar res d'un servidor extern.
 *
 * INSTAL·LACIÓ
 *  1. Deixa aquest fitxer al servidor, FORA de la carpeta pública si es pot;
 *     si ha de ser dins, que sigui en una carpeta diferent de la de la web.
 *  2. Canvia DESTINACIO perquè apunti al menus.json que llegeix la pàgina.
 *  3. Posa una clau llarga i aleatòria a CLAU (40 caràcters o més). La mateixa
 *     clau va a Apps Script → Propietats de l'script → CLAU_SERVIDOR_ESCOLA.
 *  4. El servidor ha de servir això per HTTPS. Sense HTTPS, la clau viatja a la
 *     vista i no val res.
 *
 * Només accepta POST, només escriu en una ruta fixa i només si el que arriba és
 * un menus.json amb cara i ulls. No hi ha cap paràmetre que digui on escriure.
 */

const CLAU       = '[PENDENT: posa-hi una clau llarga i aleatòria]';
const DESTINACIO = __DIR__ . '/../public_html/menjador/menus.json';  // [PENDENT: ruta real]
const MIDA_MAX   = 2 * 1024 * 1024;   // 2 MB; el fitxer real en fa uns 120 KB
const DIES_MIN   = 10;                // menys dies que això vol dir lectura fallida

header('Content-Type: text/plain; charset=utf-8');

function plega($codi, $motiu) {  // sense tipus de retorn: funciona també amb PHP antic
    http_response_code($codi);
    echo $motiu, "\n";
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    plega(405, 'Només POST.');
}

// Comparació en temps constant: així no es pot endevinar la clau provant-la.
$enviada = $_SERVER['HTTP_X_CLAU'] ?? '';
if (CLAU === '' || !hash_equals(CLAU, $enviada)) {
    plega(403, 'Clau incorrecta.');
}

$cos = file_get_contents('php://input', false, null, 0, MIDA_MAX + 1);
if ($cos === false || $cos === '') {
    plega(400, 'No ha arribat res.');
}
if (strlen($cos) > MIDA_MAX) {
    plega(413, 'Massa gran.');
}

$dades = json_decode($cos, true);
if (!is_array($dades)) {
    plega(400, 'Això no és JSON.');
}

// Comprovacions mínimes: val més no actualitzar que deixar la web sense menús.
foreach (['dies', 'dietes'] as $camp) {
    if (!isset($dades[$camp]) || !is_array($dades[$camp])) {
        plega(422, "Hi falta «$camp».");
    }
}
$nDies = count($dades['dies']);
if ($nDies < DIES_MIN) {
    plega(422, "Només hi ha $nDies dies: no ho deso.");
}

// Escriptura atòmica: o hi és el fitxer sencer, o hi queda el d'abans.
$carpeta = dirname(DESTINACIO);
if (!is_dir($carpeta) || !is_writable($carpeta)) {
    plega(500, 'No puc escriure a la carpeta de destinació.');
}
$temporal = tempnam($carpeta, 'menus');
if ($temporal === false || file_put_contents($temporal, $cos) === false) {
    @unlink($temporal);
    plega(500, 'No he pogut desar el fitxer temporal.');
}
@chmod($temporal, 0644);
if (!rename($temporal, DESTINACIO)) {
    @unlink($temporal);
    plega(500, 'No he pogut posar el fitxer al seu lloc.');
}

echo "Desat: $nDies dies, ", count($dades['dietes']), " dietes.\n";
