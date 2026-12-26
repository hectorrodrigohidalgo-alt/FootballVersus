# FootballVersus

En «Comparar equipos» puedes elegir el local y el visitante de la liga de
demostración 2026/27. El calendario en memoria tiene un solo partido
pendiente, Atlético Norte como local y Deportivo Sur como visitante.
Al pulsar «Comparar» se abre la ficha oficial con la fecha y hora de
Santiago o «Por confirmar» si aún no hay fecha. Al invertir la localía
y pulsar «Comparar», se abre «Cruce hipotético» con Deportivo Sur como
local y Atlético Norte como visitante, sin bloque de fecha. En ambas
fichas, «Volver» recupera los dos clubes en el orden elegido.

`POST /api/comparaciones` acepta, por ejemplo, este cuerpo JSON

```json
{ "liga": "demo", "temporada": "2026/27", "local": "norte", "visitante": "sur" }
```

Una selección válida devuelve los cuatro identificadores con estado 200
y el campo `tipo`. Si hay un partido pendiente con esa localía, el tipo
es `oficial` y la respuesta incluye `partidoId` y `fecha` (ISO 8601 o
`null`). Si no lo hay, el tipo es `hipotetico`.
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

Para comprobar las HU 01 a 05 en escritorio y móvil, instala Chromium con
`npx.cmd playwright install chromium` y ejecuta `npm.cmd run test:e2e`.
Playwright inicia su propio servidor de desarrollo en el puerto 3100.
