# FootballVersus

En «Comparar equipos» puedes elegir el local y el visitante de la liga de
demostración 2026/27. Los dos clubes se cargan en memoria. «Comparar» se
habilita al elegir dos clubes distintos. La apertura de fichas queda para
las HU 04 y 05.

Desde la raíz del proyecto, usa Node.js 24 o 26 y ejecuta en PowerShell

```powershell
npm.cmd run dev
```

Abre [localhost:3000](http://localhost:3000). En una copia nueva, instala antes las dependencias con `npm.cmd install`.

Para verificar el proyecto, ejecuta `npm.cmd run typecheck` y `npm.cmd run build`.

Para probar el cambio de local con un tercer club, ejecuta
`npx.cmd vitest run modulos`.

Para comprobar las HU 01 y 02 en escritorio y móvil, instala Chromium con
`npx.cmd playwright install chromium` y ejecuta `npm.cmd run test:e2e`.
Playwright inicia su propio servidor de desarrollo en el puerto 3100.
