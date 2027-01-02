# FootballVersus

En «Comparar equipos» puedes elegir el local y el visitante de la liga de
demostración 2026/27. Elige Atlético Norte como local y Deportivo Sur
como visitante y pulsa «Comparar». La ficha oficial muestra el partido
del 15 de enero y los cuatro encuentros posteriores de cada club contra
Puerto Azul y Unión Sierra. En escritorio los calendarios flanquean el
enfrentamiento. En móvil aparecen uno debajo del otro.

En ambas fichas, «Forma reciente» muestra bajo cada club hasta cinco
resultados de liga disponibles al corte, del más antiguo al más reciente.
La letra indica victoria (V), empate (E) o derrota (D) según el marcador
reglamentario y la perspectiva del club. En la demo, los tres últimos
resultados de Atlético Norte son D · E · V. La fila «En casa» muestra
los últimos cinco partidos disponibles del local en su campo y «Fuera»
los del visitante a domicilio. Cada muestra prioriza la temporada actual
y se completa con partidos de la anterior que cumplan la misma condición.

En la ficha oficial de Deportivo Sur contra Unión Sierra del 23 de enero,
«En casa» incluye cuatro resultados de Primera y una victoria de Segunda,
la división desde la que ascendió Deportivo Sur. La primera V lleva borde
violeta y el desglose indica cuántos partidos aporta cada temporada. El
quinto marcador en casa llega justo al saque inicial de ese encuentro.
Desde ese instante, el cruce hipotético de Deportivo Sur contra Atlético
Norte ya muestra cinco resultados de Primera. La ficha oficial del 23 de
enero conserva el reparto de cuatro y uno.

Atlético Norte permaneció en Primera. En su ficha oficial contra Deportivo
Sur, «En casa» reúne tres resultados de esta temporada y uno de la anterior.
El desglose identifica ambas temporadas en Primera y las cuatro casillas
mantienen el borde habitual.

La fecha y la hora se muestran en la zona de Santiago. Si el partido
seleccionado o el de un rival carece de fecha, la ficha oficial usa las
jornadas para determinar qué encuentros son posteriores. Si falta una
jornada necesaria para compararlos, la fila se identifica con
«Pendientes de programación».

«Volver» recupera la selección. Al invertir la localía y pulsar «Comparar»,
se abre «Cruce hipotético» con Deportivo Sur como local y Atlético Norte
como visitante. El cruce simulado carece de fecha. Los dos calendarios
incluyen los partidos pendientes que empiezan en el momento de la consulta
o después. Si consultas antes del inicio del encuentro del 15 de enero
de 2027, verás ese partido en la primera fila de ambos calendarios.

Desde la cabecera, [Próximos partidos](http://localhost:3000/proximos-partidos)
muestra los partidos pendientes desde el instante de la consulta, inclusive.
La demo tiene nueve encuentros con fecha y uno sin fecha, Puerto Azul
contra Unión Sierra. Los partidos sin fecha aparecen al final de cada
calendario con «Por confirmar», ordenados por jornada y luego por
identificador. Si falta el escudo, aparece un icono de club.

Pulsa un encuentro para abrir su ficha oficial. «Volver» te devuelve al
calendario. En la [ficha de Unión Sierra contra Atlético Norte](http://localhost:3000/proximos-partidos/demo-sierra-norte)
verás a Puerto Azul como próximo rival de Unión Sierra. Atlético Norte
muestra «Sin más partidos de liga programados». El mismo mensaje aparece
cuando se agotan los encuentros de la liga.

`POST /api/comparaciones` acepta, por ejemplo, este cuerpo JSON

```json
{ "liga": "demo", "temporada": "2026/27", "local": "norte", "visitante": "sur" }
```

Una selección válida devuelve los cuatro identificadores con estado 200
y los campos `tipo`, `formaReciente`, `formaPorLocalia`, `procedencia`
y `calendarios`.
En ambas formas, `local` y `visitante` son listas de letras que pueden
estar vacías. En `formaPorLocalia` solo cuentan los partidos en los que
el club jugó con la localía elegida para esta ficha. Un
resultado entra desde el instante en que se conoce. Para una ficha oficial
con fecha, también debe haberse conocido antes del saque inicial.
En `procedencia`, las mismas claves de muestra y equipo contienen, en el
orden de las letras, la `temporada`, la `division` y el indicador
`esDivisionOrigen` de cada resultado.
Las listas `local` y `visitante` de
`calendarios` contienen los partidos pendientes de la misma liga y temporada.
Cada entrada incluye `partidoId`, `fecha` (ISO 8601 o `null`) y `rival` con
su identificador, nombre y escudo si lo tiene.

- Si hay un partido pendiente con esa localía, el tipo es `oficial`. La
  respuesta incluye también `partidoId` y `fecha` (ISO 8601 o `null`).
  Los calendarios muestran los encuentros posteriores a ese partido e
  indican con `ordenPendiente: true` los que aún no pueden situarse
  respecto del encuentro elegido.
- Si falta ese cruce, el tipo es `hipotetico`. El servidor toma la hora
  de consulta una sola vez y la usa como límite inclusivo de ambas listas.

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

Para comprobar las HU 01 a 12 en escritorio y móvil, instala Chromium con
`npx.cmd playwright install chromium` y ejecuta `npm.cmd run test:e2e`.
Playwright inicia su propio servidor de desarrollo en el puerto 3100.
