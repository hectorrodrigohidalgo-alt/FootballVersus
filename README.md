# FootballVersus

En «Comparar equipos» puedes elegir el local y el visitante de la liga de
demostración 2026/27. Los dos clubes se cargan en memoria. Al pulsar
«Comparar», el servidor valida la selección y el formulario muestra la
confirmación o el motivo del rechazo. Las fichas quedan para las HU 04 y 05.

`POST /api/comparaciones` acepta, por ejemplo, este cuerpo JSON

```json
{ "liga": "demo", "temporada": "2026/27", "local": "norte", "visitante": "sur" }
```

Una selección válida devuelve los cuatro identificadores con estado 200.
El servidor devuelve 400 si el JSON o los campos son inválidos y 422 si
se repite un club o la pareja no pertenece a la edición habilitada.

Desde la raíz del proyecto, usa Node.js 24 o 26 y ejecuta en PowerShell

```powershell
npm.cmd run dev
```

Abre [localhost:3000](http://localhost:3000). En una copia nueva, instala antes las dependencias con `npm.cmd install`.

Para verificar el proyecto, ejecuta `npm.cmd run typecheck` y `npm.cmd run build`.

Para probar el cambio de local, las reglas de selección y el contrato
HTTP, ejecuta `npx.cmd vitest run modulos`.

Para comprobar las HU 01 a 03 en escritorio y móvil, instala Chromium con
`npx.cmd playwright install chromium` y ejecuta `npm.cmd run test:e2e`.
Playwright inicia su propio servidor de desarrollo en el puerto 3100.
