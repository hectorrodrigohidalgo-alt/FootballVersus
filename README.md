# FootballVersus

En «Comparar equipos» puedes elegir el local y el visitante de la liga de
demostración 2026/27. Elige Atlético Norte como local y Deportivo Sur
como visitante y pulsa «Comparar». La ficha oficial muestra el partido
del 15 de enero y los cuatro encuentros posteriores de cada club contra
Puerto Azul y Unión Sierra. En escritorio los calendarios flanquean el
enfrentamiento. En móvil aparecen uno debajo del otro.

La fecha y la hora del partido se muestran en la zona de Santiago. Si la
fecha está por confirmar, la ficha sigue siendo oficial y los calendarios
quedan vacíos hasta conocer el inicio del encuentro.

«Volver» recupera la selección. Al invertir la localía y pulsar «Comparar»,
se abre «Cruce hipotético» con Deportivo Sur como local y Atlético Norte
como visitante, sin bloque de fecha ni calendarios.

Desde la cabecera, [Próximos partidos](http://localhost:3000/proximos-partidos)
muestra los nueve encuentros pendientes con fecha confirmada de la liga
de demostración, en orden cronológico y con la hora de Santiago. Pulsa
un encuentro para abrir su ficha oficial y consultar los próximos rivales
de ambos clubes. «Volver» te devuelve al calendario.

`POST /api/comparaciones` acepta, por ejemplo, este cuerpo JSON

```json
{ "liga": "demo", "temporada": "2026/27", "local": "norte", "visitante": "sur" }
```

Una selección válida devuelve los cuatro identificadores con estado 200
y el campo `tipo`. Si hay un partido pendiente con esa localía, el tipo
es `oficial` y la respuesta incluye `partidoId`, `fecha` (ISO 8601 o
`null`) y `calendarios`. Las listas `local` y `visitante` de ese objeto
contienen los partidos posteriores con fecha de la misma liga y temporada,
ordenados cronológicamente. Cada entrada incluye `partidoId`, `fecha` y
`rival` con su identificador, nombre y escudo si lo tiene.
Si no hay partido pendiente con esa localía, el tipo es `hipotetico`.
El servidor devuelve 400 si el JSON o los campos son inválidos y 422 si
se repite un club o la pareja no pertenece a la edición habilitada.

Desde la raíz del proyecto, usa Node.js 24 o 26 y ejecuta en PowerShell

```powershell
npm.cmd run dev
```

Abre [localhost:3000](http://localhost:3000). En una copia nueva, instala
antes las dependencias con `npm.cmd install`.

`npm.cmd run lint` comprueba que ninguna línea de JavaScript o TypeScript
supere los 80 caracteres, incluidos JSX, TSX y comentarios.

Para verificar los tipos y compilar, ejecuta `npm.cmd run typecheck` y
`npm.cmd run build`.

Para probar el cambio de local, las reglas de selección y el contrato
HTTP, ejecuta `npx.cmd vitest run modulos`.

Para comprobar las HU 01 a 07 en escritorio y móvil, instala Chromium con
`npx.cmd playwright install chromium` y ejecuta `npm.cmd run test:e2e`.
Playwright inicia su propio servidor de desarrollo en el puerto 3100.
