# FootballVersus explicado archivo por archivo

Imagina que eliges **Atlético Norte** como local y **Deportivo Sur** como visitante.
Al pulsar «Comparar» ves el partido oficial del 15 de enero y los próximos
rivales de cada equipo. ¿Cómo llega Puerto Azul a la primera fila del
calendario de Norte? ¿Por qué al invertir la localía ves un cruce hipotético?

Vamos a seguir esa jugada completa. Abre cada archivo desde su título y busca
el fragmento que aparece debajo. Los primeros 21 apartados cubren la aplicación.
Al final encontrarás las pruebas y la configuración.

[Inicio](#inicio) · [Selección](#selección) · [Servidor](#servidor) ·
[Resultado](#resultado) · [Pruebas](#pruebas) · [Configuración](#configuración)

## Inicio

### 1. [app/layout.tsx](../app/layout.tsx) — ¿Qué envuelve la página?

Busca la función `RootLayout`. Es un **componente**, una función de React que
devuelve lo que se debe mostrar en pantalla. En un archivo `.tsx` puedes combinar
TypeScript con etiquetas parecidas a HTML. Esa forma de escribir la interfaz se llama JSX.

```tsx
<html lang="es">
  <body>{children}</body>
</html>
```

- `lang="es"` indica que el contenido está en español.
- `children` es el contenido que Next.js coloca dentro de la página.
- Las llaves `{}` permiten usar una variable de JavaScript dentro del JSX.

Este archivo también importa `globals.css` y define en `metadata` el título
que aparece en la pestaña del navegador.

### 2. [app/page.tsx](../app/page.tsx) — ¿Dónde empieza la pantalla principal?

Al entrar en `/`, Next.js usa la función `Home`. Busca esta línea debajo de la cabecera.

```tsx
<FormularioEquipos liga={ligaDemo} />
```

Léela así. «Muestra el formulario y pásale los datos de la liga».
`liga` es el nombre que recibe el dato dentro del formulario y `ligaDemo` es
el objeto que se le entrega. En React, los datos que un componente recibe de
otro se llaman *props*.

Arriba verás dos `import`. Uno trae el componente y el otro trae los datos.
En el archivo de origen, `export` permite que otros archivos los usen.

### 3. [liga-demo.ts](../modulos/comparacion/mocks/liga-demo.ts) — ¿De dónde salen los equipos?

Este archivo hace dos trabajos. Arriba define los clubes que ves en pantalla.
Al final define los partidos que el servidor puede encontrar.

```ts
{ id: "sur", nombre: "Deportivo Sur" }
```

La pantalla muestra `nombre`. El código usa `id` para comparar clubes.
Por eso el usuario lee «Deportivo Sur» y el programa busca `"sur"`.

Busca `calendarioDemo` al final del archivo. Allí se programan nueve partidos
en memoria. Fíjate en los tres primeros.

```ts
programar("norte", "sur", "2027-01-15T21:00:00.000Z"),
programar("puerto", "norte", "2027-01-22T20:00:00.000Z"),
programar("sur", "sierra", "2027-01-23T18:00:00.000Z"),
```

`programar` recibe el local, el visitante y la fecha de inicio. Añade la liga,
la temporada, el estado `"pendiente"` y un identificador como `"demo-puerto-norte"`.
El 15 de enero Norte juega en casa. El 22 visita a Puerto Azul. Recuerda ese
cambio de localía cuando veamos cómo se identifica al rival.

### 4. [club.ts](../modulos/comparacion/tipos/club.ts) — ¿Qué datos tiene un club?

```ts
export type Club = {
  id: string;
  nombre: string;
  escudo?: string;
};
```

Un **tipo** describe la forma que debe tener un dato. `string` significa texto.
El signo `?` hace que el campo sea opcional. Por eso Deportivo Sur puede tener
solo `id` y `nombre`. Si faltara `nombre`, TypeScript avisaría al revisar el código.

### 5. [liga.ts](../modulos/comparacion/tipos/liga.ts) — ¿Qué recibe el formulario?

```ts
export type Liga = {
  id: string;
  nombre: string;
  temporada: string;
  clubes: Club[];
};
```

`Club[]` significa «una lista de clubes». En `ligaDemo` esa lista contiene a
Atlético Norte, Deportivo Sur, Puerto Azul y Unión Sierra.
El formulario usa `liga.nombre` para mostrar «Liga de demostración»
y `liga.clubes` para llenar el selector local. La función `useFormularioEquipos`
usa `liga.id` y `liga.temporada` al enviar la comparación. Ambos archivos
importan el mismo tipo `Liga` para que TypeScript compruebe esos campos.

### 6. [seleccion-equipos.ts](../modulos/comparacion/tipos/seleccion-equipos.ts) — ¿Cómo se guarda una elección incompleta?

```ts
export type SeleccionEquipos = {
  local?: Club;
  visitante?: Club;
};
```

Ambos campos son opcionales porque al abrir la página todavía no has elegido
ningún club. El formulario empieza con `{}`, un objeto vacío. Al elegir el
local guarda el objeto completo del club. Al elegir el visitante guarda ambos.

## Selección

### 7. [formulario-equipos.tsx](../modulos/comparacion/componentes/seleccion/formulario-equipos.tsx) — ¿Cómo se conecta la pantalla con las acciones?

Busca `"use client"` al comienzo. Este componente tiene código que se ejecuta
en el navegador para responder a los clics. Dentro de `FormularioEquipos`,
busca la llamada a `useFormularioEquipos(liga)`. Las llaves de `const { ... }`
recogen los datos y las funciones que devuelve esa llamada.

Fíjate en cómo se usan al mostrar el selector de visitante.

```tsx
<SelectorEquipo
  rol="visitante"
  clubes={visitantes}
  elegido={visitante}
  onSeleccionar={seleccionarVisitante}
/>
```

`visitantes` contiene las opciones disponibles y `visitante` es el club elegido.
Con `onSeleccionar={seleccionarVisitante}` el formulario entrega una función
al selector. Su hook, `useSelectorEquipo`, la ejecuta al confirmar la elección.

### 8. [use-formulario-equipos.ts](../modulos/comparacion/hooks/use-formulario-equipos.ts) — ¿Quién recuerda lo que elegiste?

`useFormularioEquipos` es un **hook personalizado**, una función que agrupa la
lógica de React que necesita el formulario. Empieza por estas dos líneas.

```ts
const [equipos, setEquipos] = useState<SeleccionEquipos>({});
const [estado, setEstado] = useState<Estado>({ tipo: "inicial" });
```

`useState` permite que React recuerde un valor entre una actualización de la
pantalla y la siguiente. En cada línea, el primer nombre sirve para leer el
valor y el segundo es la función que lo cambia.

| Acción | `equipos` guarda | `estado.tipo` vale |
|---|---|---|
| Abres la página | Ningún club | `inicial` |
| Eliges los dos clubes | Norte y Sur | `inicial` |
| Pulsas «Comparar» | Norte y Sur | `validando` |
| El servidor encuentra el partido | Norte y Sur | `oficial` |
| Pulsas «Volver» | Norte y Sur | `inicial` |
| Eliges Sur como nuevo local | Solo Sur, como local | `inicial` |
| Eliges Norte como visitante y pulsas «Comparar» | Sur y Norte | `validando` |
| El servidor devuelve la simulación | Sur y Norte | `hipotetico` |

**¿Por qué el local desaparece de la lista de visitantes?**

```ts
const visitantes = local
  ? liga.clubes.filter((club) => club.id !== local.id)
  : [];
```

Lee `condición ? A : B` como «si se cumple, usa A. En caso contrario, usa B».
Si hay local, `filter` recorre la lista y conserva los clubes cuyo identificador
es distinto (`!==`) del local. Si elegiste Norte, quedan Deportivo Sur,
Puerto Azul y Unión Sierra. Si aún falta el local, `[]` deja la lista vacía.

**¿Cuándo puedes pulsar «Comparar»?**

```ts
const puedeComparar =
  !enviando && !!local && !!visitante && local.id !== visitante.id;
```

El hook calcula `puedeComparar` con los datos que ya tiene. `!enviando` indica
que no hay una petición en curso. `!!local` y `!!visitante` comprueban que
elegiste ambos clubes. La última condición exige identificadores distintos.
El formulario usa `disabled={!puedeComparar}` para desactivar el botón cuando
falla alguna de esas condiciones.

### 9. [selector-equipo.tsx](../modulos/comparacion/componentes/seleccion/selector-equipo.tsx) — ¿Cómo se muestra cada equipo?

El formulario usa `SelectorEquipo` dos veces. El valor de `rol` distingue al
local del visitante. El primero recibe todos los clubes y el segundo recibe
los rivales disponibles. Si la lista está vacía, `disabled={clubes.length === 0}`
desactiva el botón. La lista del local se abre hacia abajo. La del visitante
usa `bottom-full mb-2` para abrirse hacia arriba y dejar espacio a las tres opciones.

Busca la llamada a `useSelectorEquipo(clubes, elegido, onSeleccionar)`.
El componente conecta las acciones que devuelve el hook con el botón.

```tsx
onClick={alternarLista}
onKeyDown={manejarTecla}
onBlur={cerrar}
```

El botón muestra el club `elegido` o el texto que invita a elegir uno.
Al abrir la lista, fíjate en dos atributos de cada opción.

- `aria-selected={club.id === elegido?.id}` indica qué club elegiste. Junto a su nombre aparece una marca ✓.
- `data-activo={clubActivo?.id === club.id}` indica qué opción está resaltada. El botón la identifica con `aria-activedescendant` para los lectores de pantalla.

Si elegiste Atlético Norte y bajas con la flecha hasta Deportivo Sur,
la marca sigue junto a Norte mientras el resaltado se mueve a Sur.

### 10. [use-selector-equipo.ts](../modulos/comparacion/hooks/use-selector-equipo.ts) — ¿Cuándo se confirma la elección?

Cada selector llama a `useSelectorEquipo` y recuerda por separado la posición
resaltada en su lista. El hook calcula los demás valores a partir de ella.

```ts
const [indiceActivo, setIndiceActivo] = useState<number | null>(null);
const abierto = indiceActivo !== null;
const clubActivo = abierto ? clubes[indiceActivo] : undefined;
```

La posición `0` corresponde al primer club. Con `null` la lista está cerrada.
Al abrirla, `abrir()` busca el club elegido por su identificador con
`findIndex`. Si todavía no hay elección, resalta el primero.

| Acción | Qué ocurre en el selector |
|---|---|
| Pulsas el botón | `alternarLista` enfoca el botón y abre o cierra la lista. |
| Mueves el ratón sobre una opción | `resaltar` actualiza la posición activa. |
| Usas las flechas arriba o abajo | `manejarTecla` abre la lista si está cerrada o mueve el resaltado sin salir de los límites. |
| Pulsas Inicio o Fin | Se resalta la primera o la última opción. |
| Pulsas Enter o espacio | Se abre la lista o se confirma la opción activa si ya estaba abierta. |
| Pulsas Escape o cambias de campo con Tab | `cerrar` descarta el resaltado y conserva la elección anterior. |

Al pulsar con el ratón sobre la lista, `mantenerFoco` evita que el botón
pierda el foco y cierre la lista antes de que llegue el clic. Tanto el clic
en una opción como la confirmación por teclado llaman a la misma función.

```ts
function seleccionar(club: Club) {
  onSeleccionar(club);
  cerrar();
}
```

`onSeleccionar` es una función que el formulario pasa al selector para que
este la ejecute al confirmar un club. A esto se le llama *callback*.
Para el local recibe `seleccionarLocal` y para el visitante,
`seleccionarVisitante`. Ambas funciones pertenecen a `useFormularioEquipos`.

Por ejemplo, si Atlético Norte ya es local y confirmas a Deportivo Sur como
visitante, `seleccionarVisitante` ejecuta `setEquipos({ local, visitante: club })`.
Así, `useFormularioEquipos` conserva a Norte, guarda a Sur y habilita
«Comparar». Mientras tanto, `useSelectorEquipo` cierra la lista de visitantes.

### 11. [identidad-club.tsx](../modulos/comparacion/componentes/compartidos/identidad-club.tsx) — ¿Qué imagen aparece junto al nombre?

```tsx
src={club.escudo ?? "/club.svg"}
```

El operador `??` usa el valor de la derecha cuando el de la izquierda es
`null` o `undefined`. Norte trae [su escudo](../public/atletico-norte.svg).
También tienen escudo [Puerto Azul](../public/puerto-azul.svg) y
[Unión Sierra](../public/union-sierra.svg). Sur omite ese campo y recibe el
[icono genérico](../public/club.svg). Los selectores y los calendarios usan
el tamaño predeterminado de 26 píxeles. La ficha pasa `72` para los dos
equipos del enfrentamiento.

### 12. [seleccion.ts](../modulos/comparacion/servicios/seleccion.ts) — ¿Cuándo se borra el visitante al cambiar de local?

En el hook, `seleccionarLocal(club)` llama a `setEquipos(cambiarLocal(equipos, club))`.
El servicio `cambiarLocal` decide qué ocurre con el visitante y el hook guarda
la selección devuelta. Busca esta línea en el servicio.

```ts
visitante: visitante?.id === local.id ? undefined : visitante,
```

Supón que Norte juega en casa y Sur es visitante. Ahora eliges Sur como local.

1. `visitante?.id` lee `"sur"`. El operador `?.` permite leer la propiedad incluso si todavía falta el visitante, en cuyo caso devuelve `undefined`.
2. `local.id` también vale `"sur"`. La comparación `===` da verdadero.
3. La función devuelve un objeto con Sur como local y `visitante: undefined`. El formulario vuelve a pedirte el visitante.

Si confirmas Norte como local, los identificadores son distintos y se conserva Sur.

### 13. [comparacion.ts](../modulos/comparacion/tipos/comparacion.ts) — ¿Qué datos viajan entre el navegador y el servidor?

Estos tipos describen la selección, los partidos y la respuesta.

| Nombre | Qué representa |
|---|---|
| `Seleccion` | Los cuatro textos que envía el navegador. Liga, temporada, local y visitante. |
| `Partido` | Un identificador y una fecha que puede ser `null`. |
| `PartidoProgramado` | Un encuentro con identificador, fecha y los dos clubes completos, `local` y `visitante`. |
| `ProximoRival` | Una fila del calendario de un equipo con `partidoId`, `fecha` y un solo club, `rival`. |
| `Comparacion` | La selección junto con el resultado oficial o hipotético. |
| `Calendario` | Una interfaz que indica qué funciones debe ofrecer cualquier calendario. |

En `Comparacion`, `&` combina los campos de la selección con los del resultado.
Ambas fichas incluyen `calendarios`, con dos listas de tipo `ProximoRival[]`
llamadas `local` y `visitante`. La barra `|` separa las dos posibilidades.
Solo la opción `"oficial"` añade `partidoId` y `fecha` al cruce.

**Vuelve a `comparar()` en [use-formulario-equipos.ts](../modulos/comparacion/hooks/use-formulario-equipos.ts).**
El botón llama a esta función mediante `onClick={comparar}`. Si `puedeComparar`
es falso, la función termina de inmediato. Si elegiste Norte y Sur en ese orden,
el hook cambia `estado.tipo` a `"validando"` y prepara este objeto.

```json
{
  "liga": "demo",
  "temporada": "2026/27",
  "local": "norte",
  "visitante": "sur"
}
```

`JSON.stringify(seleccion)` convierte el objeto en texto para enviarlo.
`fetch` hace la petición `POST` a `/api/comparaciones`. La palabra `await`
indica que la función espera la respuesta antes de pasar a la siguiente línea.
Mientras tanto, el botón dice «Validando…» y el formulario bloquea los controles de equipos.

## Servidor

### 14. [app/api/comparaciones/route.ts](../app/api/comparaciones/route.ts) — ¿Quién recibe la petición?

Next.js dirige la petición a la función `POST`. Aquí empieza el código del servidor.

1. `await request.json()` convierte el texto recibido en datos de JavaScript. Si el texto está mal escrito, el bloque `catch` devuelve un error `400`.
2. `leerSeleccion(cuerpo)` revisa los cuatro campos. Si falla, la función termina con otro `400`.
3. `resolverComparacion(seleccion, calendarioDemo)` comprueba los clubes, busca el partido y prepara ambos calendarios según el tipo de cruce.
4. `Response.json(resultado, { status })` envía la ficha completa con sus dos calendarios y un código HTTP.

```ts
const status = "error" in resultado ? 422 : 200;
```

`in` pregunta si el objeto tiene una propiedad llamada `error`. Si la tiene,
el servidor rechaza la selección con `422`. Si devuelve una ficha, responde `200`.

### 15. [leer-seleccion.ts](../modulos/comparacion/validaciones/leer-seleccion.ts) — ¿Llegaron los campos correctos?

El parámetro se declara como `unknown` porque el servidor aún desconoce qué le
enviaron. `leerSeleccion` comprueba que recibió un objeto, descarta arreglos y
revisa cada campo con `esId`.

```ts
return typeof valor === "string" && valor.trim().length > 0;
```

`&&` exige que ambas condiciones se cumplan. Primero comprueba que el valor
sea texto. Después, `trim()` quita los espacios de los extremos para comprobar
que quede algún carácter.

| Valor de `visitante` | ¿Pasa esta comprobación? | Motivo |
|---|---|---|
| `"sur"` | Sí | Contiene texto. |
| `"   "` | No | Solo contiene espacios. |
| `7` | No | Es un número. |
| `"centro"` | Sí | Tiene el formato correcto. Más adelante se revisa si pertenece a la liga. |

Si todo está bien, la función devuelve un objeto nuevo con los cuatro campos
permitidos. Así, aunque alguien envíe `tipo: "oficial"`, ese valor queda fuera.

### 16. [resolver-comparacion.ts](../modulos/comparacion/servicios/resolver-comparacion.ts) — ¿En qué orden se toman las decisiones?

```ts
const resultado = await validarComparacion(seleccion, calendario);
if ("error" in resultado) return resultado;
```

`resolverComparacion` recibe la selección y el calendario que debe consultar.
Primero llama a `validarComparacion`. Si recibe un error, `return` termina
la función en ese punto. Así se evita buscar un partido entre clubes inválidos.

### 17. [validar-comparacion.ts](../modulos/comparacion/servicios/validar-comparacion.ts) — ¿Pueden jugar esos clubes?

La primera regla rechaza al mismo equipo en ambos puestos. Después, la función
pide al calendario los clubes habilitados para la liga y la temporada enviadas.

```ts
const clubes = await calendario.clubesHabilitados(liga, temporada);
if (!clubes.includes(local) || !clubes.includes(visitante)) {
  return { error: "Selecciona clubes de la liga y temporada habilitadas." };
}
```

- `includes` busca un valor en la lista. En la demo, la lista es `["norte", "sur", "puerto", "sierra"]`.
- `!` invierte el resultado. Por eso `!clubes.includes(local)` pregunta si falta el local.
- `||` significa «o». Basta con que falte uno de los dos clubes para devolver el error.

Si todo está bien, devuelve la selección en el mismo orden. **Norte–Sur y
Sur–Norte superan esta validación.** La diferencia aparece al buscar el encuentro.

#### Regresa a [liga-demo.ts](../modulos/comparacion/mocks/liga-demo.ts) y busca `proximoPendiente`

`crearCalendarioDemo(partidos)` recibe una lista de encuentros y devuelve
un objeto que implementa `Calendario`. Los métodos `proximoPendiente`
y `partidosDeEquipos` comparten la función interna
`pendientes`, que conserva los encuentros pendientes de la liga y temporada
seleccionadas. Para buscar el cruce, `proximoPendiente` aplica otro filtro.

```ts
const [partido] = pendientes(seleccion).filter((p) =>
  p.local === local && p.visitante === visitante
).sort(ordenarPartidos);
```

1. `filter` revisa cada partido, llamado `p`, y conserva los que cumplen todas las condiciones.
2. `sort(ordenarPartidos)` ordena primero las fechas más próximas y deja al final los encuentros sin fecha. Si empatan, decide por identificador.
3. `const [partido]` toma el primer elemento. Si la lista quedó vacía, `partido` vale `undefined`.

La condición decisiva es `p.local === local && p.visitante === visitante`.
En la demo hay un partido de Norte en casa contra Sur. Sur también juega
en casa otras fechas, pero en ninguna recibe a Norte.

#### Regresa a [resolver-comparacion.ts](../modulos/comparacion/servicios/resolver-comparacion.ts)

```ts
const partido = await calendario.proximoPendiente(resultado);
if (partido) return crearFichaOficial(resultado, partido, calendario);

const partidos = await calendario.partidosDeEquipos(resultado, {
  desde: consulta,
});
return {
  ...resultado,
  tipo: "hipotetico",
  calendarios: crearCalendarios(resultado, partidos),
};
```

Al entrar en el servicio, `consulta = Date.now()` fija la hora del servidor
antes de la primera espera. Si la búsqueda devuelve un partido,
`crearFichaOficial` usa la fecha del encuentro. En una simulación el servicio
usa `consulta` para buscar los partidos de los dos equipos en una sola llamada.

| Qué devuelve la búsqueda | Qué devuelve el servicio | Qué ves |
|---|---|---|
| El partido de Norte contra Sur | `tipo: "oficial"` con fecha y ambos calendarios | 15 de enero de 2027, 18:00 y cuatro partidos posteriores por equipo |
| `undefined` al buscar Sur contra Norte | `tipo: "hipotetico"` con ambos calendarios | El cruce sin fecha y los partidos de cada equipo desde la consulta |
| Un partido con `fecha: null` | `tipo: "oficial"` con fecha nula y dos listas vacías | «Por confirmar» y los encabezados de ambos calendarios |

El tercer caso se simula en las pruebas. La condición `if (partido)`
comprueba si existe el encuentro, incluso cuando falta la fecha.

#### ¿Cómo se obtiene la primera fila de cada calendario?

En [liga-demo.ts](../modulos/comparacion/mocks/liga-demo.ts), busca
`partidosDeEquipos`. La función selecciona los partidos pendientes con fecha
en los que participa al menos uno de los dos clubes. `Date.parse` convierte
cada fecha en milisegundos para comparar instantes entre zonas horarias.

```ts
const inicio = Date.parse(p.fecha);
return "desde" in corte
  ? inicio >= corte.desde
  : inicio > corte.despuesDe;
```

En la simulación, `>=` incluye los encuentros que empiezan justo al consultar.
Si simulas Sur–Norte el 14 de enero de 2027, el partido Norte–Sur del día 15
aparece primero en las dos listas. En la ficha oficial, `>` excluye el partido
seleccionado y cualquier otro que empiece a la misma hora. En ambos casos,
`sort(ordenarPartidos)` ordena los encuentros y `conClubes` busca los datos
de los dos clubes.

En [resolver-comparacion.ts](../modulos/comparacion/servicios/resolver-comparacion.ts),
`proximosRivales` recorre esa lista una vez para Norte y otra para Sur.

```ts
if (local.id !== club && visitante.id !== club) continue;
const rival = local.id === club ? visitante : local;
rivales.push({ partidoId: id, fecha, rival });
```

`continue` salta los encuentros en los que el club no participa. Si juega
en casa, su rival es el visitante. Si juega fuera, su rival es el local.

| Partido posterior | Lista de la ficha Norte–Sur | Primer rival que aparece |
|---|---|---|
| 22 de enero, Puerto Azul recibe a Norte | `calendarios.local` | Puerto Azul |
| 23 de enero, Sur recibe a Unión Sierra | `calendarios.visitante` | Unión Sierra |

**La clave es que `calendarios.local` siempre pertenece al local del partido
que abriste.** Por eso el viaje de Norte a Puerto Azul aparece en esa lista.

## Resultado

### 18. [ficha-comparacion.tsx](../modulos/comparacion/componentes/ficha/ficha-comparacion.tsx) — ¿Cómo aparece la ficha?

De vuelta en el navegador, `comparar()` lee la respuesta con
`await respuesta.json()`. Si la petición tuvo éxito y el tipo es `"oficial"`
o `"hipotetico"`, el hook llama a `setEstado(datos)`. React vuelve a ejecutar
`FormularioEquipos`. Con ambos clubes elegidos y la respuesta guardada, el
componente muestra `FichaComparacion`. Fíjate en `comparacion={estado}` en
[formulario-equipos.tsx](../modulos/comparacion/componentes/seleccion/formulario-equipos.tsx).
La respuesta que el hook guardó como `estado` llega a la ficha con el nombre
`comparacion`.

Si el servidor rechaza la selección, el hook guarda `tipo: "error"` y el
motivo. Si falla la conexión, usa el mensaje «No se pudo validar el cruce.
Inténtalo de nuevo». El formulario muestra el mensaje en un párrafo con
`role="alert"` y permite reintentar. Al elegir otro club se limpia el mensaje.

Dentro de la ficha, busca esta línea.

```tsx
{esOficial && <FechaPartido fecha={comparacion.fecha} />}
```

Aquí `&&` permite mostrar `FechaPartido` solo si `esOficial` es verdadero.
`FechaPartido` convierte el texto de la fecha en un objeto `Date` y usa
`Intl.DateTimeFormat` para mostrar la hora de Santiago. Si recibe `null`,
muestra «Por confirmar». La función `Equipo` dibuja cada club junto a su rol.

**¿Quién entrega los partidos a cada calendario?** En ambas fichas, el
componente `FichaComparacion` usa `CalendarioEquipo` dos veces y le pasa
una lista distinta en cada caso.

```tsx
<CalendarioEquipo
  equipo={local.nombre}
  partidos={comparacion.calendarios.local}
/>
<CalendarioEquipo
  equipo={visitante.nombre}
  partidos={comparacion.calendarios.visitante}
/>
```

El nombre del encabezado viene del club elegido en el formulario.
La lista de partidos viene de la respuesta de `POST /api/comparaciones`.

**¿Por qué «Volver» conserva los clubes?** El formulario entrega a la ficha
la función del hook mediante `onVolver={volver}`. El botón de la ficha la
ejecuta con `onClick={onVolver}`. Busca su definición en el
[hook](../modulos/comparacion/hooks/use-formulario-equipos.ts).

```ts
function volver() {
  setEstado({ tipo: "inicial" });
}
```

Solo cambia `estado`. Como nadie llamó a `setEquipos`, React todavía recuerda
los dos clubes. Al recargar la página, el formulario se crea de nuevo con `{}`.

### 19. [calendario-equipo.tsx](../modulos/comparacion/componentes/calendarios/calendario-equipo.tsx) — ¿Cómo se muestra cada rival?

Busca la definición de las dos *props* y la línea donde se reciben.

```tsx
type CalendarioEquipoProps = {
  equipo: string;
  partidos: ProximoRival[];
};

export function CalendarioEquipo({ equipo, partidos }: CalendarioEquipoProps) {
```

Las llaves de `{ equipo, partidos }` extraen las dos propiedades que pasó
la ficha. En el primer calendario, `equipo` vale `"Atlético Norte"` y
`partidos` contiene cuatro encuentros. Este es el primer elemento de esa
lista, `partidos[0]`.

```json
{
  "partidoId": "demo-puerto-norte",
  "fecha": "2027-01-22T20:00:00.000Z",
  "rival": {
    "id": "puerto",
    "nombre": "Puerto Azul",
    "escudo": "/puerto-azul.svg"
  }
}
```

El componente usa `equipo` en el encabezado y en la etiqueta accesible
«Próximos rivales de Atlético Norte». Luego `partidos.map` crea una fila
`<li>` por encuentro en el orden recibido.

| Dato | Cómo lo usa la fila |
|---|---|
| `partidoId` | `key={partidoId}` permite a React distinguir dos partidos contra Puerto Azul aunque se repita el rival. El identificador queda oculto. |
| `fecha` | `<time>` conserva la fecha completa en `dateTime`. La expresión `fechaCorta.format(new Date(fecha))` muestra «22-ene» en la zona horaria de Santiago. |
| `rival` | `<IdentidadClub club={rival} />` muestra el escudo y el nombre de Puerto Azul. |

Así se completa la primera fila. `CalendarioEquipo` recibe los rivales
ya ordenados y los muestra directamente. La petición y el estado de carga
pertenecen a `useFormularioEquipos`, por lo que cada calendario puede
mostrarse sin hacer otra petición ni mantener un estado propio.

### 20. [app/globals.css](../app/globals.css) — ¿Qué cambia el aspecto de la pantalla?

Busca `.comparar:disabled`. El punto selecciona los elementos que tienen la
clase `comparar`. La parte `:disabled` aplica esos estilos cuando el botón está
deshabilitado. React decide cuándo desactivarlo y CSS le da el fondo gris.

`.portada` carga [la imagen de cabecera](../public/portada.svg) y `.campo`
carga [la flecha](../public/flecha.svg). Las reglas `@media` ajustan tamaños
y espacios según el ancho o el alto de la pantalla.

En móvil, la ficha sigue el orden del JSX. Primero aparece el enfrentamiento,
después el calendario del local y debajo el del visitante. A partir de
`64rem` de ancho, `.ficha-comparacion` crea tres columnas. La regla
`.ficha-comparacion .enfrentamiento` reserva la columna central para el cruce.
Los calendarios ocupan los espacios libres a izquierda y derecha.

### 21. [datos/esquema.ts](../datos/esquema.ts) — ¿Dónde se guardan los partidos?

Hoy los partidos viven en la lista de `liga-demo.ts`. Este archivo contiene
una definición de ejemplo para PostgreSQL escrita con Drizzle.

```ts
export const ejemplo = pgTable("ejemplo", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
});
```

`pgTable` describe una tabla llamada `ejemplo`. `integer` define una columna
de números enteros. `primaryKey` indica que ese valor identifica cada fila y
`generatedAlwaysAsIdentity` indica que la base de datos lo generará.
La ruta de comparación todavía no consulta esta tabla.

## Pruebas

Una prueba prepara datos, ejecuta una acción y comprueba el resultado.
Por ejemplo, `expect(respuesta.status).toBe(422)` significa «espero que el
código de la respuesta sea 422». Si se recibe otro valor, la prueba falla.

### Pruebas de funciones con Vitest

| Archivo | Qué buscar en el código |
|---|---|
| [seleccion.test.ts](../modulos/comparacion/tests/seleccion.test.ts) | `{ ...visitante }` crea una copia del club. La prueba comprueba que `cambiarLocal` reconoce al mismo club por su `id`. |
| [validar-comparacion.test.ts](../modulos/comparacion/tests/validar-comparacion.test.ts) | La función de prueba `clubesHabilitados` cambia la lista según la liga o la temporada para comprobar los rechazos. |
| [resolver-comparacion.test.ts](../modulos/comparacion/tests/resolver-comparacion.test.ts) | Prueba con partidos desordenados, simultáneos y de otras ediciones. Comprueba qué rivales quedan, en qué orden y cómo cambia el rival según la localía. |
| [comparaciones-http.test.ts](../modulos/comparacion/tests/comparaciones-http.test.ts) | Llama a `POST` directamente. Verifica la ficha oficial y simula Sur–Norte justo al inicio de la última jornada y un milisegundo después. También prueba los rechazos `400` y `422`. |

### Pruebas de la pantalla con Playwright

| Archivo | Qué hace el código |
|---|---|
| [helpers/clubes.ts](../e2e/comparacion/helpers/clubes.ts) | Define funciones compartidas para elegir clubes, verificar imágenes y comprobar que cada club aparezca en su puesto. |
| [equipo-local.spec.ts](../e2e/comparacion/equipo-local.spec.ts) | Elige un club con `tap()` en móvil y `click()` en escritorio. Prueba las flechas, Inicio, Fin, Enter y espacio. Comprueba que Escape y Tab cierren la lista sin cambiar la elección. |
| [equipo-visitante.spec.ts](../e2e/comparacion/equipo-visitante.spec.ts) | Comprueba que se vean los tres clubes distintos del local, que elegir uno active «Comparar» y que se pueda invertir la localía. |
| [validar-comparacion.spec.ts](../e2e/comparacion/validar-comparacion.spec.ts) | Modifica el primer envío para repetir un club. Comprueba la alerta y vuelve a intentarlo con los valores correctos. |
| [partido-oficial.spec.ts](../e2e/comparacion/partido-oficial.spec.ts) | Revisa la respuesta y la hora visible. En otra prueba, `route.fulfill` simula una respuesta con fecha nula. |
| [cruce-hipotetico.spec.ts](../e2e/comparacion/cruce-hipotetico.spec.ts) | Abre Sur–Norte, comprueba que aparezcan los calendarios y se omita la fecha del cruce, vuelve e invierte los equipos sin recargar la página. |
| [proximos-rivales.spec.ts](../e2e/comparacion/proximos-rivales.spec.ts) | Verifica las filas y la posición de ambos calendarios en escritorio y móvil. Para reproducir la simulación del 14 de enero, intercepta la petición y llama al servicio con esa fecha fija. |

## Configuración

Estos archivos indican a las herramientas cómo ejecutar o revisar el proyecto.

| Archivo | Para qué sirve |
|---|---|
| [package.json](../package.json) | `dependencies` enumera las bibliotecas de la aplicación. `scripts` asocia nombres con comandos. Por ejemplo, `dev` ejecuta `next dev`. |
| [package-lock.json](../package-lock.json) | npm registra aquí las versiones exactas de las bibliotecas y sus dependencias. |
| [next.config.ts](../next.config.ts) | `devIndicators: false` oculta los indicadores de desarrollo. `process.cwd()` indica a Turbopack la carpeta desde la que se ejecutó el proyecto. |
| [tsconfig.json](../tsconfig.json) | `strict: true` activa comprobaciones estrictas de TypeScript. Por ejemplo, obliga a considerar que `visitante` puede faltar. |
| [postcss.config.mjs](../postcss.config.mjs) | Activa el complemento que procesa Tailwind CSS para que puedas usar clases como `flex` en los componentes. |
| [eslint.config.mjs](../eslint.config.mjs) | Define la regla `max-len` para avisar si una línea de código o comentario supera 80 caracteres. |
| [playwright.config.ts](../playwright.config.ts) | `webServer` inicia la aplicación en el puerto 3100. `projects` ejecuta las pruebas con dos perfiles, escritorio y móvil emulado. |

## Ejercicio para comprobar que lo entendiste

Elige **Puerto Azul** como local y **Atlético Norte** como visitante.
Antes de pulsar «Comparar», intenta predecir qué rival verás primero en cada
calendario. ¿Aparecerá el partido de Norte contra Sur del 15 de enero?

<details>
<summary>Ver la respuesta paso a paso</summary>

1. `proximoPendiente` encuentra el partido del 22 de enero entre Puerto Azul y Norte.
2. `partidosDeEquipos` excluye el encuentro del 15 y el del propio 22. También descarta Sur–Unión Sierra del 23 porque ninguno de los dos clubes seleccionados participa.
3. En `calendarios.local`, el primer rival de Puerto Azul es Deportivo Sur, el 31 de enero.
4. En `calendarios.visitante`, el primer rival de Norte es Unión Sierra, el 30 de enero. Norte juega ese partido en casa y sigue siendo el visitante de la ficha que abriste.

</details>
