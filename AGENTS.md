# FootballVersus · Guía para implementar rutas

Organiza FootballVersus por funcionalidad y, dentro de cada módulo, por responsabilidad. La arquitectura propuesta es **modular por capas**. Next.js atiende las peticiones del navegador, los servicios TypeScript aplican las reglas de la aplicación y los repositorios consultan PostgreSQL mediante Drizzle. El servicio Python calcula estadísticas y pronósticos. Usa las historias como criterio de aceptación y el stack como referencia para las tecnologías. [Historias de usuario](docs/stories.md) · [Especificación funcional](docs/spec.md) · [Stack](docs/STACKS.md)

## Organización de módulos y archivos

Antes de planificar o implementar una historia, revisa sus criterios en
[Historias de usuario](docs/stories.md) y el código de la funcionalidad.
Reutiliza los componentes y las funciones existentes que resuelvan el caso.
Para archivos nuevos, elige la carpeta según su responsabilidad y créala
solo cuando haga falta. Evita carpetas vacías y abstracciones para historias futuras.

### Estructura de cada funcionalidad

Dentro de `modulos/<funcionalidad>/`, por ejemplo `modulos/comparacion/`,
organiza el código TypeScript de la siguiente manera.

| Carpeta | Responsabilidad |
|---|---|
| `componentes/` | JSX, estructura HTML, estilos, accesibilidad, renderizado condicional, conexión de eventos y estado visual sencillo. |
| `hooks/` | Lógica de interacción en React, incluidos estados relacionados, valores derivados, manejadores de eventos, peticiones HTTP, carga, errores y transiciones entre vistas. |
| `servicios/` | Operaciones y reglas de negocio independientes de la interfaz. |
| `repositorios/` | Consultas y transacciones de persistencia. |
| `validaciones/` | Lectura y validación de la estructura de datos externos. |
| `tipos/` | Tipos e interfaces compartidos por el módulo, independientes de los datos de ejemplo. |
| `mocks/` | Datos de demostración e implementaciones en memoria que usan los tipos del módulo. |
| `tests/` | Pruebas unitarias y de contrato HTTP con Vitest. |

Mantén los endpoints de Next.js en `app/api/`. Agrupa las pruebas de
Playwright en `e2e/<funcionalidad>/` y sus utilidades compartidas en
`e2e/<funcionalidad>/helpers/`.

### Organización de componentes

Guarda los elementos de la estructura general de la aplicación, como la
navegación de la cabecera, en `app/componentes/`. Dentro de cada módulo,
agrupa los componentes por la sección de la interfaz a la que pertenecen.
En `modulos/comparacion/componentes/` usa estas carpetas.

| Carpeta | Contenido |
|---|---|
| `seleccion/` | Formulario y selector de equipos. |
| `ficha/` | Presentación del partido oficial y del cruce hipotético. |
| `calendarios/` | Calendarios de liga y de equipo, incluido el aviso de fin de temporada. |
| `compartidos/` | Componentes y formatos de presentación utilizados por varias secciones del módulo, como la identidad del club y los formatos de fecha. |

Mantén los auxiliares pequeños de uso privado junto al componente que los
utiliza. Crea una nueva carpeta solo cuando haya una sección que la necesite.

### Separación de presentación y lógica en React

Al planificar e implementar una historia, revisa las responsabilidades de
los componentes que vas a crear o modificar. Decide si conviene extraer
un hook personalizado según la complejidad del comportamiento, sin fijar
un límite de líneas.

**Cuándo extraer un hook**

- El componente coordina varios estados relacionados o gestiona una petición HTTP con estados de carga y error.
- Los manejadores de eventos dificultan la lectura del JSX.
- Varios componentes comparten el comportamiento o la presentación y la lógica pueden evolucionar de forma independiente.

Un hook puede servir a un único componente si facilita su mantenimiento.
Conserva el estado visual sencillo y los manejadores breves en el componente
cuando extraerlos añada complejidad.

**Cómo organizar la separación**

- Guarda el hook en `modulos/<funcionalidad>/hooks/`, en un archivo `.ts` con nombre en kebab-case. Usa el prefijo `use` para la función.
- Devuelve los datos y las acciones que necesita la interfaz. Mantén el JSX y los estilos en el componente.
- Reutiliza los servicios del módulo para aplicar las reglas de negocio independientes de React.

Por ejemplo, el formulario de comparación podría distribuirse así.

```text
modulos/comparacion/
├── componentes/
│   └── seleccion/
│       └── formulario-equipos.tsx
├── hooks/
│   └── use-formulario-equipos.ts
└── servicios/
    └── seleccion.ts
```

`FormularioEquipos` mostraría los selectores y la ficha. El hook
`useFormularioEquipos` gestionaría la selección, el envío y la vuelta al
formulario. Para cambiar el local, reutilizaría `cambiarLocal` de
`servicios/seleccion.ts`.

### Nombres en TypeScript y React

Usa el español para los conceptos del dominio.

| Elemento | Convención | Ejemplo |
|---|---|---|
| Archivos | kebab-case | `selector-equipo.tsx` |
| Componentes | PascalCase | `SelectorEquipo` |
| Tipos e interfaces | PascalCase | `SeleccionEquipos` |
| Funciones | camelCase | `cambiarLocal` |
| Actualizadores de estado | Prefijo `set` | `setEquipos` |
| Propiedades que reciben callbacks | Prefijo `on` | `onSeleccionar` |
| Hooks | Prefijo `use` | `useSelectorEquipo` |
| Pruebas de Vitest | Sufijo `.test.ts` | `tests/seleccion.test.ts` |
| Pruebas de Playwright | Sufijo `.spec.ts` | `e2e/comparacion/equipo-local.spec.ts` |

Antes de marcar un criterio como completado, verifica el comportamiento
observable que describe y ejecuta las pruebas correspondientes.

## Cómo distribuir una ruta

| Pieza | Responsabilidad |
|---|---|
| Presentación en React | Recoger la selección, llamar a Next.js y mostrar la ficha o el error devuelto. |
| Endpoint y validador | Leer la petición como datos externos, validar su estructura y traducir el resultado del servicio a HTTP. |
| Servicio de negocio (*Service Layer*) | Decidir qué operación corresponde y aplicar las reglas incluso cuando el cliente llama directamente al endpoint. Un servicio también puede ser invocado por una tarea programada. |
| Repositorio (*Repository*) | Ofrecer consultas con sentido para la aplicación y encapsular el esquema, los filtros y las transacciones de Drizzle. Mantener la conexión y las credenciales en el servidor. |
| Clientes de integración (*Adapter*) | Traducir los datos del proveedor al calendario interno y las peticiones de pronóstico al contrato de FastAPI. En Python, el endpoint delega el cálculo en funciones de negocio. |

## Ruta de referencia · `POST /api/comparaciones`

Esta ruta resuelve qué ficha abrir. Representa el primer hito con dos clubes y un único encuentro pendiente A–B. Los nombres de archivos de los fragmentos ilustran la organización propuesta.

### Presentación

El formulario conserva el orden elegido. Al recibir la respuesta, usa `tipo` para abrir la ficha y `error` para mostrar un rechazo de la selección.

```typescript
// modulos/comparacion/componentes/seleccion/formulario-equipos.tsx
const respuesta = await fetch("/api/comparaciones", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ liga: "demo", temporada: "2026/27", local: "A", visitante: "B" }),
});
```

### Servicio de negocio

Define la operación y los datos que necesita. La pertenencia de ambos clubes se evalúa para la liga **y la temporada habilitadas**. Al invertir la localía se hace una búsqueda distinta.

```typescript
// modulos/comparacion/tipos/comparacion.ts
export type Seleccion = { liga: string; temporada: string; local: string; visitante: string };
type Partido = { id: string; fecha: string | null };

export interface Calendario {
  clubesHabilitados(liga: string, temporada: string): Promise<string[]>;
  proximoPendiente(seleccion: Seleccion): Promise<Partido | undefined>;
}

```

```typescript
// modulos/comparacion/servicios/resolver-comparacion.ts
import type { Calendario, Seleccion } from "../tipos/comparacion";

export async function resolverComparacion(s: Seleccion, calendario: Calendario) {
  if (s.local === s.visitante) {
    return { error: "El local y el visitante deben ser distintos." };
  }
  const clubes = await calendario.clubesHabilitados(s.liga, s.temporada);
  if (!clubes.includes(s.local) || !clubes.includes(s.visitante)) {
    return { error: "Selecciona clubes de la liga y temporada habilitadas." };
  }
  const partido = await calendario.proximoPendiente(s);
  if (partido) {
    return { tipo: "oficial", partidoId: partido.id, fecha: partido.fecha, ...s };
  }
  return { tipo: "hipotetico", ...s };
}
```

### Validador de entrada

Acepta el cuerpo HTTP como `unknown`. Devuelve solo los campos del contrato para que los datos adicionales del cliente queden fuera de la decisión de negocio y de la respuesta.

```typescript
// modulos/comparacion/validaciones/leer-seleccion.ts
import type { Seleccion } from "../tipos/comparacion";

function esId(valor: unknown): valor is string {
  return typeof valor === "string" && valor.trim().length > 0;
}

export function leerSeleccion(valor: unknown): Seleccion | undefined {
  if (valor === null || typeof valor !== "object" || Array.isArray(valor)) return;
  const { liga, temporada, local, visitante } = valor as Record<string, unknown>;
  if (esId(liga) && esId(temporada) && esId(local) && esId(visitante)) {
    return { liga, temporada, local, visitante };
  }
}
```

### Endpoint público en Next.js

Trata un JSON inválido o incompleto como `400` y una selección que infringe una regla como `422`. Ambas fichas válidas devuelven `200`. Un fallo de base de datos debe seguir la vía de errores del servidor. Devolver una simulación en ese caso ocultaría el fallo como una búsqueda válida sin coincidencias.

```typescript
// app/api/comparaciones/route.ts
import {
  resolverComparacion,
} from "../../../modulos/comparacion/servicios/resolver-comparacion";
import {
  leerSeleccion,
} from "../../../modulos/comparacion/validaciones/leer-seleccion";
import { calendario } from "../../../modulos/comparacion/repositorios/calendario";

export async function POST(request: Request) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON válido." }, { status: 400 });
  }
  const seleccion = leerSeleccion(cuerpo);
  if (!seleccion) {
    return Response.json({ error: "Se requieren liga, temporada, local y visitante." }, { status: 400 });
  }
  const resultado = await resolverComparacion(seleccion, calendario);
  return Response.json(resultado, { status: "error" in resultado ? 422 : 200 });
}
```

### Repositorio y ORM

El siguiente repositorio presupone una conexión Drizzle de servidor (`db`) y tres tablas del esquema. `temporadas` identifica una edición por liga y temporada, `inscripciones` vincula cada club con esa edición y `partidos` conserva los dos roles y una fecha opcional. Usa la misma interfaz con un calendario en memoria para probar la primera demo.

```typescript
// modulos/comparacion/repositorios/calendario.ts
import { and, asc, eq } from "drizzle-orm";
import { db } from "../../../datos/db";
import { inscripciones, partidos, temporadas } from "../../../datos/esquema";
import type { Calendario } from "../tipos/comparacion";

export const calendario: Calendario = {
  async clubesHabilitados(liga, temporada) {
    const filas = await db.select({ club: inscripciones.club })
      .from(inscripciones)
      .innerJoin(temporadas, and(
        eq(inscripciones.liga, temporadas.liga),
        eq(inscripciones.temporada, temporadas.temporada),
      ))
      .where(and(
        eq(temporadas.liga, liga),
        eq(temporadas.temporada, temporada),
        eq(temporadas.habilitada, true),
      ));
    return filas.map((fila) => fila.club);
  },

  async proximoPendiente(s) {
    const [partido] = await db.select({ id: partidos.id, fecha: partidos.fecha })
      .from(partidos)
      .where(and(
        eq(partidos.liga, s.liga), eq(partidos.temporada, s.temporada),
        eq(partidos.local, s.local), eq(partidos.visitante, s.visitante),
        eq(partidos.estado, "pendiente"),
      ))
      .orderBy(asc(partidos.fecha), asc(partidos.id))
      .limit(1);
    if (partido) return { id: partido.id, fecha: partido.fecha?.toISOString() ?? null };
  },
};
```

En este ejemplo, la columna `fecha` se lee como `Date | null`. Una fila con fecha pendiente sigue siendo un partido oficial y la interfaz muestra «Por confirmar». La ausencia de fila da lugar a un cruce hipotético.

## Rutas de fichas, pronósticos y sincronización

- **Ficha oficial.** Next.js recupera el partido y el pronóstico publicado. Una tarea previa al inicio pide el cálculo a Python y guarda en una transacción las probabilidades, la fecha de cálculo, la versión del modelo y los partidos de cada muestra. Conserva esa publicación en los reintentos. La consulta posterior combina la publicación con el resultado final. Ampliar los gráficos a diez partidos solo afecta a la vista.
- **Ficha hipotética.** Next.js fija el corte en el momento de la consulta y envía a Python los clubes, la localía y el historial. FastAPI valida el contrato y delega en el servicio de pronóstico. Devuelve probabilidades y muestras, o la muestra incompleta con su conteo y marcadores. La ficha conserva ambos calendarios. Las métricas del modelo incluyen únicamente pronósticos oficiales.
- **Calendarios.** En la ficha oficial, lista los rivales posteriores al encuentro seleccionado hasta el fin de temporada. En la hipotética, cuenta desde la consulta. Ordena los partidos con fecha y coloca al final los rivales conocidos con fecha por confirmar.
- **Sincronización.** La tarea de Node.js llama al servicio de sincronización. Su adaptador normaliza los datos del proveedor y el repositorio actualiza por proveedor e identificador externo. Una reprogramación modifica el mismo encuentro. Registra cuándo se conoció el marcador para reconstruir los antecedentes al corte. Las rutas de lectura sirven los datos guardados y la hora de actualización.
- **Cálculo en Python.** Comparte la selección de muestras y el cálculo de variables entre entrenamiento e inferencia. Aplica *Strategy* al comparar modelos con las mismas entradas y el mismo corte temporal. El endpoint conserva el mismo contrato al cambiar el modelo.

## Comprobaciones de aceptación

| Caso con un solo partido pendiente A–B | Resultado observable |
|---|---|
| Elegir A local y B visitante | `200`, ficha oficial con el identificador del partido, incluso si su fecha es nula. |
| Elegir B local y A visitante | `200`, ficha hipotética con B como local. |
| Repetir un club, elegir una liga deshabilitada o un club ajeno a esa temporada | `422`, también al llamar directamente al endpoint. |
| Enviar JSON inválido u omitir el visitante | `400`. |

Usa Vitest para estas reglas y el contrato HTTP, Playwright para recorrer A–B y B–A desde el selector, y pytest para verificar la selección de resultados conocidos al corte. [Criterios funcionales](docs/stories.md)
