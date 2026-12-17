# Instruccions per a Claude Code

## Sincronització amb GitHub: automàtica, sempre

En Pol treballa des de diversos ordinadors (la torre, portàtils, el mòbil).
GitHub és l'única còpia que veuen tots. Per tant, **sense que ho demani**:

- **En començar** qualsevol conversa: `git pull` abans de tocar res. Si hi ha
  canvis locals sense desar o un conflicte, atura't i explica-li-ho.
- **En acabar cada canvi** (fet i comprovat): commit amb un missatge clar en
  català i `git push`. No cal preguntar-ho.
- ⚠ Si el repositori publica una web (GitHub Pages), **el push la publica**:
  famílies i mestres la veuen al moment. Push només quan el canvi està acabat
  i verificat, mai a mig fer.
- Si el pull o el push fallen, digues-ho clarament: si no, el canvi es queda
  en un sol ordinador i en Pol no ho sabrà.

## Menús: com s'actualitzen

Abans de tocar res relacionat amb els menús, llegeix `ACTUALITZAR.md`.
Mai editis `menus.json` a mà: fes-ho amb `eines/publica.js`, que comprova la
lectura abans de publicar. Si rebutja un PDF, no el forcis: vol dir que s'ha
llegit malament i ho llegeixen famílies amb al·lèrgies.

## On és la pàgina (des del 12/12/2026)

- La web de les famílies és a **https://www.escorialvic.org/menu-menjador/**.
  El codi és a `web/`, idèntic a `apps/menu-menjador/` de `poldpm/web-escola`.
- Aquí no es publica res de la pàgina: un canvi a `web/` es prova i es lliura a
  l'equip d'IA (`poldpm/apps-rebudes`, «Lliurament directe» del seu CLAUDE.md).
  En Pol l'aprova a Publicacions.
- L'`index.html` de l'arrel només redirigeix a la nova adreça.
- `menus.json` es continua actualitzant aquí (Apps Script i `eines/publica.js`).
  Una tasca de `web-escola` el porta sola al web de l'escola cada quart d'hora
  (GitHub se'n salta moltes: si ha d'arribar al moment, es pot llançar a mà amb
  `gh api -X POST repos/poldpm/web-escola/actions/workflows/actualitza-menus.yml/dispatches -f ref=main`).
  Més detalls a `INSTAL·LACIO.md`.
