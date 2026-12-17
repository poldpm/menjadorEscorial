# Com publicar aquesta web al domini de l'escola

> **Com s'ha fet (12/12/2026, decisions d'en Pol)**
>
> - Adreça: **`https://www.escorialvic.org/menu-menjador/`**. `/menjador` no:
>   és la pàgina del WordPress que explica el servei, i es trencaria.
> - Es publica com les altres apps de l'escola: el paquet va a l'equip d'IA
>   (`poldpm/apps-rebudes#23`), que el porta a `poldpm/web-escola`
>   (`apps/menu-menjador/`), i en Pol l'aprova a Publicacions.
> - Els menús nous hi arriben **sols, cada quart d'hora** (des del 17/12/2026,
>   web-escola#114; GitHub se'n salta moltes i abans, amb una per hora, podia
>   trigar gairebé un dia): a `web-escola`, la tasca
>   `actualitza-menus.yml` baixa el `menus.json` d'aquest repositori, el
>   comprova (`eines/valida-menus.js`) i puja només aquest fitxer. L'Apps
>   Script no canvia: continua desant aquí. Per això l'opció A d'aquí sota
>   (el PHP) ja no cal.
> - Aquest repositori es queda públic (excepció a la norma S12 acceptada per en
>   Pol): no té dades ni claus, i el seu GitHub Pages porta l'enllaç antic.
> - **Publicada el 12/12/2026** (`poldpm/web-escola#105`). Des d'aleshores:
>   - La pàgina és a **`web/`**, idèntica a `apps/menu-menjador/` de `web-escola`.
>     Per canviar-la: es toca `web/`, es prova, i es lliura a l'equip d'IA
>     (`apps-rebudes`) perquè la porti a `web-escola`. Si canvia `estils.css` o
>     `menus.js`, cal pujar el número `?v=` de `web/index.html`.
>   - L'`index.html` d'aquí només redirigeix a la nova adreça (conserva la
>     dieta i la setmana de l'enllaç, amb `redirigeix.js`). `_config.yml` fa
>     que GitHub Pages no publiqui `web/`.
>   - `menus.json` es queda aquí: és l'original que llegeix la tasca de cada quart d'hora.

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
logo-escola.png     el logo oficial de l'escola (el mateix de VedrunApp)
portada.png         la imatge que surt en compartir l'enllaç
tipografies/        la tipografia i la seva llicència (n'hi ha prou amb
                    titillium-web-*.woff2 i LLICENCIA-Titillium-Web.txt)
```

La carpeta `servidor/` i la carpeta `eines/` **no** s'han de publicar: són per a
l'automatisme, no per a les famílies.

---

## 2. Abans de publicar: dues dades que falten

A `index.html`, al peu, hi ha dues línies comentades. Ompliu-les i traieu-ne els\n`<!-- -->`:

- `CORREU_O_TELEFON_DEL_MENJADOR` — a qui han d'escriure les famílies.

L'avís legal ja hi és i apunta a
<https://escorialvic.org/Novaweb/Protocols/AvisLegal.pdf>.

Mentre estiguin comentades no es veuen. És volgut: val més no dir res que donar
un contacte o un enllaç inventats.

---

## 3. Capçaleres que ha de posar el servidor

La pàgina ja porta una política de contingut que només deixa carregar coses del
mateix domini. Hi ha tres capçaleres més que no es poden posar des del HTML i que
ha d'afegir el servidor. Teniu el fitxer sencer a punt a
`servidor/htaccess-per-a-la-carpeta.txt`; el resum és:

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

El web de l'escola és un WordPress (escorialvic.org). Les seves regles de
reescriptura deixen passar els fitxers i les carpetes que existeixen de debò,
o sigui que una carpeta amb fitxers reals, com ja passa amb `/eines`, se
serveix directament sense que WordPress la toqui. I com que hi ha WordPress,
hi ha PHP: l'opció A és possible.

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

**El funcionament no canvia gens.** L'Apps Script segueix llegint els PDF del
Drive i publicant a GitHub exactament igual que ara. L'única cosa que s'hi
afegeix és que, en acabar, n'envia una còpia al servidor de l'escola. GitHub
continua sent l'original: si el servidor de l'escola no respon, els menús ja són
publicats i no es perd res.

### L'enllaç que ja circula

En moure la pàgina, l'adreça canvia. Les històries d'Instagram i els missatges
que ja s'han enviat apunten a l'antiga. **No esborreu la pàgina de GitHub:**
deixeu-hi un `index.html` que redirigeixi a la nova adreça, i tot el que ja
circula continuarà funcionant.

```html
<!doctype html><html lang="ca"><head><meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=https://www.escorialvic.org/menu-menjador/">
<title>Menú del menjador</title></head>
<body><p>El menú del menjador s'ha mogut a
<a href="https://www.escorialvic.org/menu-menjador/">escorialvic.org/menu-menjador</a>.</p>
</body></html>
```

### Capçaleres de la carpeta

A `servidor/htaccess-per-a-la-carpeta.txt` hi ha el contingut per al `.htaccess`
de la carpeta de la web: les capçaleres de seguretat, el temps que els
navegadors poden guardar els menús i les tipografies, i que no es pugui llistar
la carpeta.

### Opció B: la web llegeix el fitxer de GitHub

Només cal canviar una línia de `menus.js` (`FITXER_DADES`) perquè apunti a
GitHub. És més fàcil, però **ho desaconsello**: cada família que obri la pàgina
estaria fent una petició a un servidor de Microsoft, que és justament el que hem
tret traient les tipografies de Google. A més, caldria obrir la política de
contingut per deixar-ho passar.

L'etiqueta `og:image` de l'`index.html` porta l'adreça sencera de `portada.png`,
perquè alguns serveis (WhatsApp, per exemple) no entenen les adreces relatives.
**Quan la pàgina passi al domini de l'escola, canvieu-la** (per exemple a
`https://www.escorialvic.org/menu-menjador/portada.png?v=2`). El `?v=` serveix perquè
WhatsApp i companyia tornin a baixar la imatge quan canvia: si refeu la
portada, pugeu-ne el número.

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

- **Titillium Web**, la que recomana el manual de marca Vedruna i la mateixa
  del logo. És l'única que fa servir la pàgina (pesos 400, 600 i 700).

Té llicència SIL Open Font License 1.1, que permet fer-la servir i
redistribuir-la. La llicència va dins de `tipografies/` i hi ha de continuar.
Atkinson Hyperlegible i Bricolage Grotesque només les fan servir les maquetes
antigues de `maquetes/`.

---

## 7. Accessibilitat

- Contrast comprovat: el granat corporatiu sobre blanc dona 10,73:1, molt per
  sobre del mínim de 4,5:1 que demana el nivell AA.
- Tot es pot fer amb el teclat i el focus es veu sempre.
- Comprovat a 360, 768 i 1440 px d'amplada, sense errors de consola.
- Es respecta `prefers-reduced-motion`.
