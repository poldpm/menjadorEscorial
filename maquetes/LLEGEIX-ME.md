# Tres direccions de disseny (12 de desembre de 2026)

Maquetes per decidir cap on va l'estètica de la web. **Encara no s'ha triat cap.**

Obriu-les amb un servidor local (`python3 -m http.server` des de l'arrel del
repositori) i mireu-les a 390 px d'amplada. Els PNG són el que es veu.

| | Direcció | Idea |
|---|---|---|
| `A.html` | **Carta del dia** | Cada dia tractat com la carta d'un restaurant: paper crema, el nom del plat gran en Bricolage, l'etiqueta petita en granat, i el número del dia reduït a una pestanya. Creix el menjar, no la data. |
| `B.html` | **Avui, gran** | Canvia la jerarquia. Una tira de dies a dalt i el dia sencer ocupant la pantalla; la resta de la setmana, a sota en tres línies. |
| `C.html` | **Sistema de signes** | Un joc de traços propi (verdura, llegum, pasta, peix, carn, ou) que diu de què va el dia abans de llegir-lo. |

## Què s'hi va recomanar, i per què

**La B.** És l'única que ataca un problema real en comptes de millorar
l'acabat: la pregunta d'una família al matí és «què mengen avui», i a la web
actual això vol dir buscar-ho enmig de cinc targetes iguals. També funciona
millor amb l'enllaç que es publica a Instagram, perquè qui hi arriba veu de cop
el primer dia de la setmana. La idea era agafar-li a la A el tractament de les
targetes per a la llista de sota i per a l'escriptori.

**La C és la més fluixa**, encara que sigui la més vistosa. Els signes
repeteixen el que el nom del plat ja diu: si hi posa «Salmó al forn», el peixet
no aporta res. A la mida que han de tenir són ambigus i no queden alineats amb
el plat a què es refereixen. Només valdria la pena si els signes substituïssin
text, no si l'acompanyen.

## Què NO tenen les maquetes

Són maquetes, no la web. Hi falta tot això, que sí que hi ha a l'`index.html`
de debò i que s'ha de conservar:

- Llegir el `menus.json` (tenen el menú del 14 al 18 clavat a dins).
- El canvi de dieta i les vuit dietes.
- L'avís que surt en triar una dieta d'al·lèrgia.
- El botó de copiar l'enllaç net i l'enllaç al PDF oficial.
- El peu legal i la política de contingut.
- Els festius, els dinars especials i l'estat de «menú encara no disponible».

## Normes que s'han de respectar

- Pes tipogràfic màxim **Bold 700**. Mai 800 ni 900.
- Colors corporatius: granat `#810023`, granat fosc `#6B1728`. El vermell
  `#E0003F` només com a accent, mai de fons gran.
- Mòbil primer. Zones tàctils de 44 px.
- Contrast AA com a mínim; l'actual va a 10,73:1.
- Res que carregui de fora del domini: ni tipografies, ni scripts, ni res.
- Sense mode fosc automàtic.
