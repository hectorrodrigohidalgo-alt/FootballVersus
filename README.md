# FootballVersus

En «Comparar equipos» puedes elegir el equipo local de la liga de demostración
2026/27. Los dos clubes se cargan en memoria.

Desde la raíz del proyecto, usa Node.js 24 o 26 y ejecuta en PowerShell

```powershell
npm.cmd run dev
```

Abre [localhost:3000](http://localhost:3000). En una copia nueva, instala antes las dependencias con `npm.cmd install`.

Para verificar el proyecto, ejecuta `npm.cmd run typecheck` y `npm.cmd run build`.

Para comprobar la HU 01 en escritorio y móvil, instala Chromium una vez con
`npx.cmd playwright install chromium` y ejecuta `npm.cmd run test:e2e`.
Playwright inicia su propio servidor de desarrollo en el puerto 3100.
