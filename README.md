# baseball-prices

Precios diarios de cartas de béisbol para la app de escáner de cartas de baseball, a partir de las ventas de
[TheCardAPI](https://www.thecardapi.com) (eBay, Fanatics Collect, Goldin...). Es el mismo sistema que
`basketball-prices`.

Una tarea de GitHub Actions (`.github/workflows/update-prices.yml`) ejecuta cada día `node build.mjs public` y
publica el resultado en la rama `gh-pages` (GitHub Pages). El formato de los archivos está al principio de
`build.mjs`. Solo se publica el resumen diario de cada carta, no las ventas sueltas.

## Archivos

- `build.mjs`: descarga las ventas, las agrupa por carta y genera el feed.
- `cardParser.js`: lee jugador, año, set, número, parallel, tirada y grado de un texto. **Es el mismo archivo que
  usa la app** (`baseball/Components/Prices/cardParser.js`): si se cambia aquí, hay que copiarlo allí.
- `data/players.json`: jugadores de la MLB (todos, desde el siglo XIX), de ligas menores de las dos últimas
  temporadas y de los dos últimos drafts (registro de [Chadwick Bureau](https://github.com/chadwickbureau/register)
  y `statsapi.mlb.com`). Se regenera con `node players.mjs` al empezar cada temporada y después del draft.
- `data/rules.json`: sets, parallels, equipos, alias de jugadores y palabras que descartan una venta. La app
  lo descarga del feed, así que los cambios llegan sin publicar una versión nueva.

## Configuración en GitHub

1. Secreto del repositorio `THECARDAPI_KEY` (Settings > Secrets and variables > Actions).
2. Variable del repositorio `LOOKBACK_DAYS`: días hacia atrás del plan de TheCardAPI (30: se usan 29 para no tocar el límite).
3. No hace falta precio mínimo: cada día se cuentan sus ventas y se elige el precio mínimo más bajo con el que caben
   en las filas que quedan del plan (todas; si no, desde 1 USD, 2 USD... hasta 150). Se empieza a contar por el último que sirvió (`startFloor`). El que se usó en cada día queda en
   `index.json` (`minPrice`). La variable `MIN_PRICE` (opcional) solo sube el mínimo desde el que se prueba.
4. Settings > Pages: rama `gh-pages`, carpeta `/` (después de la primera ejecución).

Si la clave es la misma que la de `basketball-prices`, las filas diarias del plan se reparten entre los dos.

A diferencia de `basketball-prices`, cada día se procesa una sola vez y cuando ya está cerrado (de anteayer
hacia atrás): un día de béisbol gasta casi todas las filas diarias del plan. Los precios llegan con dos días de
retraso.

La API sigue añadiendo ventas de un día durante semanas. Cada ejecución vuelve a pedir los últimos `LOOKBACK_DAYS` días,
pero solo lo nuevo (`indexed_after`), y lo junta con lo guardado en `raw/`. Los días sin ventas se piden primero y gastan
como mucho `NEW_DAY_SHARE` de las filas del plan: en béisbol no caben todas las ventas del día y se piden desde el precio
mínimo más bajo con el que caben. No se cuentan las subastas de eBay con el precio sin confirmar (0 o 1 pujas: puede ser
el de salida). Los días atrasados sin ninguna venta
gastan lo que deja libre el día nuevo (uno por día, más o menos), antes que lo que llega tarde. Si no hay ventas de los últimos 4 días, la ejecución termina en error para que GitHub avise por correo.

Las ventas en bruto de los últimos 60 días se guardan en la caché de Actions (`raw/`, privada, no se publica).
Cuando cambian `cardParser.js` o las listas de `data/`, la siguiente ejecución vuelve a leer esos días sin gastar
filas del plan. En cada ejecución, las anotaciones del log dicen por qué se han descartado las ventas no
reconocidas (otro deporte, palabra excluida, sin jugador, sin set ni número), con ejemplos de títulos.

## Probar en local

```
# Cuántas ventas tiene un día con varios precios mínimos (cada recuento gasta una fila por búsqueda)
THECARDAPI_KEY=... node build.mjs --estimate

THECARDAPI_KEY=... LOOKBACK_DAYS=1 node build.mjs public
```

## Solo béisbol

La API se busca por nombre de jugador y la mayoría de las ventas llegan sin deporte. `sportCheck.js` solo acepta una
venta si algo dice que es de béisbol (la API, el título, el equipo, el set) o si las demás ventas de ese nombre lo son
claramente. Con los nombres que tiene también un jugador de la NFL, NBA o NHL (`data/shared-names.json`, se genera con
`node shared-names.mjs`) se exige más. Las palabras y los sets están en `sportRules.js`. Al cambiar cualquiera de esos
archivos, la siguiente ejecución vuelve a leer los días guardados. `node build.mjs --check` enseña qué descarta, sin
publicar nada.
