# Com actualitzar els menús

Aquest repositori publica la web dels menús del menjador de Vedruna Escorial Vic
(GitHub Pages). El contingut surt dels PDF mensuals que l'empresa del menjador
penja al Drive.

Hi ha **dues vies** que fan la mateixa feina, i no passa res si totes dues
funcionen alhora:

1. **Apps Script** (al compte de Google d'en Pol). S'executa cada matí sol.
2. **Aquesta via**, que fa en Claude des d'una tasca programada. És la xarxa de
   seguretat: si l'Apps Script s'atura, com va passar l'octubre de 2026, aquesta
   continua.

---

## Passos

### 1. Mirar com estem

```bash
node eines/publica.js estat
```

Diu quins mesos i dietes hi ha publicats. Si el mes en curs hi és i fa pocs dies
que s'ha actualitzat, **no cal fer res més**.

**Quan es penja cada mes:** l'empresa penja el mes següent els últims dies del
mes anterior (el novembre de 2026, el dia 30). Per això val la pena mirar-ho del
27 en endavant. Que el mes vinent encara no hi sigui el dia 28 és normal; que
falti el mes en curs a partir de l'1, no.

### 2. Buscar els PDF al Drive

Són a la carpeta arrel del menjador:

- Carpeta: `0B5AqbjrBoZq7UUtzOGNldEdWTFU` (resourcekey `0-8k0F8YGmfAhaIZ1bBk16rg`)
- Hi ha una subcarpeta `Menús` (`0B5AqbjrBoZq7LTdTenBjWVAwNVk`), que també cal mirar.

Cerca amb `parentId = '<carpeta>' and trashed = false`. Els menús es diuen
`ESCORIAL-<MES> <ANY>...pdf`. **El cercador general del Drive no els indexa:**
cal entrar per la carpeta.

Si no hi són, mira també la pàgina del Sites, que és on de vegades els pengen:
<https://sites.google.com/vedruna.cat/escorialmenjador/menús-escola>

### 3. Llegir cada PDF i publicar-lo

Per a cada PDF que encara no estigui publicat (del mes actual endavant):

⚠ **No facis servir `read_file_content`.** Treu el text però no el color, i
l'empresa amaga els dies sense menjador (vacances) posant els plats de la
plantilla en **lletra blanca**. Amb aquell text, la web va arribar a dir que hi
havia menú el dia de Nadal (desembre de 2026). Fes-ho així:

1. Baixa el PDF (`download_file_content`) i torna'l a pujar al Drive convertit
   a Document de Google (`create_file` amb `contentMimeType: application/pdf`).
2. Llegeix aquest document amb `read_doc` (connector de Google Docs) i desa
   el JSON tal qual a un fitxer.
3. Treu-ne el text amb les marques del text blanc:
   `node eines/text-del-doc.js doc.json > text.txt`
   (ha de dir quants trossos amagats ha trobat; desembre de 2026 en tenia ~100).
4. Envia el document temporal a la paperera (`trash_file`).
5. Publica'l:

```bash
node eines/publica.js afegeix \
  --clau sense-gluten --nom "Sense gluten" --ordre 1 \
  --pdf <id_del_fitxer_al_drive> --text <el_fitxer_de_text>
```

`publica.js` comprova la lectura abans de tocar res: nombre de dies, que cap
plat no porti text del llistat ni al·lèrgens enganxats, i que tots els plats
surtin literalment al PDF. **Si alguna cosa no quadra, no publica i surt amb
error.** Això és volgut: val més no publicar res que publicar un menú equivocat.

Claus i ordre de les dietes (fes-les servir sempre iguals):

| clau | nom | ordre |
|---|---|---|
| `general` | General | 0 |
| `sense-gluten` | Sense gluten | 1 |
| `sense-lactosa` | Sense lactosa | 2 |
| `sense-ou` | Sense ou | 3 |
| `sense-peix` | Sense peix ni marisc | 4 |
| `sense-plv` | Sense PLV | 5 |
| `sense-fructosa` | Sense fructosa ni sorbitol | 6 |

Si apareix una dieta nova, posa-li una clau en minúscules i amb guions, i ordre 7
o més.

**Diabètics: només l'enllaç al PDF, mai els plats.** Des de gener de 2027 hi ha
`Diabètic 5R` i `Diabètic 6,5R sense porc`. Aquests PDF només tenen la graella,
amb les racions d'hidrats al costat de cada plat («152 g arròs bullit = 4r»), i
no el llistat que fa servir el lector. En Pol va decidir (17/12/2026) que la web
no en copiï res: les famílies hi calculen la insulina i un número mal llegit
seria greu. La web hi posa una caixa amb el botó al PDF oficial.

```bash
node eines/publica.js pdf --clau diabetic-5r --nom "Diabètic 5R" --ordre 60 \
  --mes 2027-01 --pdf <id_del_fitxer_al_drive>
node eines/publica.js pdf --clau diabetic-6-5r-sense-porc --nom "Diabètic 6,5R sense porc" \
  --ordre 60 --mes 2027-01 --pdf <id_del_fitxer_al_drive>
```

Una dieta és «només PDF» perquè té PDF però cap dia a `dies`: no cal cap camp
nou (el validador del web de l'escola només accepta `nom` i `ordre`). L'Apps
Script ho fa sol amb qualsevol fitxer que porti «Diabètic» al nom.

### 4. Dinars especials

Alguns dies el PDF no diu els plats, només que hi ha un dinar especial
(castanyada, Nadal...). El lector ho detecta sol, però si no ho enganxa:

```bash
node eines/publica.js nota --dia 2026-12-19 --text "Dinar especial de Nadal"
```

Important: aquests dies **sí que hi ha menjador**. Si es queden sense nota, la
web diu "No hi ha servei de menjador", que és fals.

### 5. Comprovar i pujar

```bash
node eines/publica.js estat
```

Obre la web localment (`python3 -m http.server`) i mira la setmana actual abans
de pujar res. Després, commit en català i `git push`.

⚠️ **El push publica la web a l'instant.** Famílies i mestres la veuen al moment.
Puja només quan el canvi està fet i comprovat.

---

## Què dir-li a en Pol

- Si ha calgut publicar algun mes: digues quins mesos i dietes han entrat.
- Si `publica.js` ha rebutjat algun PDF: digues quin i per què, i que caldrà
  mirar-lo. Això vol dir que l'empresa ha canviat el format del PDF.
- Si l'Apps Script ja ho havia fet tot i no calia fer res, digues-ho en una
  línia i prou.
- Res de detalls tècnics a la web: qui la llegeix són les famílies.

## Si el format del PDF canvia

El lector és `eines/parser.js`, i és **el mateix codi** que hi ha dins del
`Code.gs` de l'Apps Script. Si l'has de tocar, toca'ls tots dos, o les dues vies
deixaran de llegir igual.

Coses que ja han passat i que el lector contempla:

- Els dies sense menjador (vacances de Nadal...) el PDF no els esborra: hi
  deixa els plats de la plantilla en lletra blanca i un dibuix a sobre. El
  lector rep aquest text marcat (`⟦…⟧`) i, si els dos plats d'un dia són en
  blanc a la seva casella, el dia queda com a «No hi ha servei de menjador».
  `publica.js` no publica cap text sense aquestes marques.
- Dues caselles de postres enganxades (`...fruita frescaPa sense gluten...`).

- Els al·lèrgens de la capçalera s'enganxen al nom del plat (`Paella marinera
  LLET OU PEIX...`). Es treuen perquè els plats mai no van en majúscules.
- El número de setmana surt partit pel títol (`Setmana (no 1 e Dilluns`).
- El nom del plat queda tallat al llistat i es completa amb la graella de dalt.
- L'etiqueta de la dieta (`Basal`, `Sin gluten`...) va enganxada a cada plat.
- Els rètols en majúscules (`BONES FESTES!!!`) cauen enmig de la fila de postres.
  Les postres s'assignen setmana a setmana: si una fila no quadra, només es perden
  les d'aquella setmana. Abans es perdien les de tot el mes sense dir-ne res, i això
  va deixar el desembre de 2026 sense postres al sense gluten, sense lactosa i sense
  PLV. Ara `estat` i `afegeix` avisen quan hi ha dies amb plats i sense postres.
