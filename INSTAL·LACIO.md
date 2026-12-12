# Com publicar aquesta web al domini de l'escola

Pàgina del servei de menjador de Vedruna Escorial Vic. És HTML, CSS i JavaScript
normals: no necessita cap servidor d'aplicacions, ni base de dades, ni cap
servei de pagament.

---

## 1. Fitxers que s'han de pujar

Tot junt, a la mateixa carpeta:

```
index.html          la pàgina
estils.css          els estils
menus.js            el codi que pinta els menús
menus.json          les dades (es regenera sol cada mes)
icona.svg           la icona de la pestanya
portada.png         la imatge que surt en compartir l'enllaç
tipografies/        les dues tipografies i les seves llicències
```

La carpeta `servidor/` i la carpeta `eines/` **no** s'han de publicar: són per a
l'automatisme, no per a les famílies.

---

## 2. Abans de publicar: dues dades que falten

A `index.html`, al peu, hi ha dues línies comentades. Ompliu-les i traieu-ne els\n`<!-- -->`:

- `CORREU_O_TELEFON_DEL_MENJADOR` — a qui han d'escriure les famílies.
- `ENLLAC_AVIS_LEGAL_DE_LESCOLA` — l'adreça real de l'avís legal i la política de
  privacitat del web de l'escola.

Mentre estiguin comentades no es veuen. És volgut: val més no dir res que donar
un contacte o un enllaç inventats.

---

## 3. Capçaleres que ha de posar el servidor

La pàgina ja porta una política de contingut que només deixa carregar coses del
mateix domini. Hi ha tres capçaleres més que no es poden posar des del HTML i que
ha d'afegir el servidor. Amb Apache, al `.htaccess` de la carpeta:

```apache
Header always set X-Frame-Options "DENY"
Header always set X-Content-Type-Options "nosniff"
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
```

- **X-Frame-Options**: evita que algú encasti la pàgina dins d'una altra web i la
  faci passar per seva.
- **X-Content-Type-Options**: evita que el navegador s'inventi el tipus d'un fitxer.
- **Strict-Transport-Security**: obliga a fer-ho tot per HTTPS. Només s'ha de posar
  quan tot el domini ja va per HTTPS.

---

## 4. Com s'actualitzen els menús (això és el que importa)

Avui funciona així, i cada mes va sol:

```
L'empresa penja els PDF al Drive
        ↓
Un Apps Script els llegeix cada matí (eines/Code.gs)
        ↓
Escriu menus.json al repositori de GitHub
        ↓
La web el llegeix
```

Quan la pàgina passi al domini de l'escola, **el menus.json ha d'arribar fins
allà**. Si no, la web es quedarà congelada en el mes que s'hi hagi pujat. Hi ha
dues maneres:

### Opció A (recomanada): el servidor de l'escola rep el fitxer

El mateix Apps Script, després de publicar a GitHub, n'envia una còpia al
servidor de l'escola. La web no depèn de ningú de fora i cap família no carrega
res d'un servidor extern.

Cal:

1. Pujar `servidor/rebre-menus.php` al servidor i omplir-ne els dos `[PENDENT]`:
   la clau i la ruta on s'ha de desar el `menus.json`.
2. A Apps Script, posar l'adreça d'aquest fitxer a `CONFIG.SERVIDOR_ESCOLA` i
   la mateixa clau a Configuració del projecte → Propietats de l'script →
   `CLAU_SERVIDOR_ESCOLA`.
3. Executar `actualitzar()` i mirar el registre: hi ha de sortir
   «Còpia enviada al servidor de l'escola».

El fitxer PHP només accepta POST, només escriu en una ruta fixa que està escrita
dins del propi fitxer, comprova la clau i es nega a desar res que no sembli un
menus.json de debò. Si alguna cosa falla, els menús ja són publicats a GitHub
igualment i només arriba un avís per correu.

### Opció B: la web llegeix el fitxer de GitHub

Només cal canviar una línia de `menus.js` (`FITXER_DADES`) perquè apunti a
GitHub. És més fàcil, però **ho desaconsello**: cada família que obri la pàgina
estaria fent una petició a un servidor de Microsoft, que és justament el que hem
tret traient les tipografies de Google. A més, caldria obrir la política de
contingut per deixar-ho passar.

Si en compartir l'enllaç per WhatsApp no surt la imatge, poseu l'adreça sencera
a l'etiqueta `og:image` de l'`index.html` (per exemple
`https://escorialvic.org/menjador/portada.png`): alguns serveis no entenen les
adreces relatives.

---

## 5. Privadesa, en clar

- No hi ha galetes, ni analítica, ni botons de xarxes socials, ni res de tercers.
- La pàgina no carrega **cap** recurs de fora del domini.
- L'única cosa que es desa al navegador de qui la visita és la dieta triada
  (`localStorage`), perquè no l'hagi de tornar a seleccionar. Es queda al seu
  dispositiu i no s'envia enlloc.
- L'enllaç «PDF oficial amb al·lèrgens» porta al Drive de l'escola. És un enllaç
  que la persona clica, no una càrrega automàtica.
- Per tot això, **no cal cap bàner de galetes**. Convé que ho confirmi qui porti
  la protecció de dades del centre.

Això no és assessorament legal. Si en algun moment la pàgina passa a recollir
dades (un formulari, comptes, analítica), ha de tornar a passar revisió.

---

## 6. Tipografies

- **Atkinson Hyperlegible**, del Braille Institute of America. Està feta
  expressament perquè les lletres no es confonguin entre elles.
- **Bricolage Grotesque**, de Mathieu Triay, per als titulars.

Totes dues tenen llicència SIL Open Font License 1.1, que permet fer-les servir
i redistribuir-les. Les llicències van dins de `tipografies/` i hi han de
continuar.

---

## 7. Accessibilitat

- Contrast comprovat: el granat corporatiu sobre blanc dona 10,73:1, molt per
  sobre del mínim de 4,5:1 que demana el nivell AA.
- Tot es pot fer amb el teclat i el focus es veu sempre.
- Comprovat a 360, 768 i 1440 px d'amplada, sense errors de consola.
- Es respecta `prefers-reduced-motion`.
