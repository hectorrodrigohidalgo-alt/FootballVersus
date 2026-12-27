# FootballVersus — Especificación funcional

**Versión 0.3 · Borrador**  
**Decisiones pendientes:** liga principal y proveedor de datos.

## 1. Objetivo

FootballVersus permitirá elegir dos clubes de una liga, asignar la localía y consultar las probabilidades de **victoria local, empate y victoria visitante** en tiempo reglamentario. El usuario podrá analizar un partido programado o simular un cruce hipotético. En ambos casos verá los antecedentes y los próximos rivales de cada club. Tras un partido oficial podrá contrastar el pronóstico publicado con el resultado real.

## 2. Pantallas

| Pantalla | Contenido |
|---|---|
| Comparar equipos (inicio) | Selección de liga, equipo local y equipo visitante mediante listas cerradas. |
| Próximos partidos | Calendario de la liga ordenado por fecha y hora, con el local, el visitante y el acceso a la ficha. |
| Ficha de comparación | Partido oficial o cruce hipotético, con probabilidades, estadísticas, procedencia de los datos, hora de la última actualización y calendarios de ambos equipos. |
| Historial del modelo | Pronósticos publicados para partidos oficiales, resultados reales y métricas del período evaluado. |

### Selección de liga y equipos

El flujo será **Liga → Equipo local → Equipo visitante → Comparar**. En móvil y escritorio se utilizarán listas cerradas sin campos de escritura ni buscadores.

1. **Liga.** La única liga habilitada en la primera versión aparecerá preseleccionada.
2. **Equipo local.** La lista mostrará los clubes de la temporada actual de esa liga. Cada opción llevará **el escudo a la izquierda y el nombre del club a la derecha**. Ambos seguirán visibles en el selector cerrado después de elegir.
3. **Equipo visitante.** La lista tendrá la misma presentación y ofrecerá los demás clubes de la liga. Si se cambia el local por el club que estaba seleccionado como visitante, se limpiará la selección del visitante. Si falta un escudo en cualquiera de las listas, aparecerá un icono de club junto al nombre.
4. **Comparar.** El botón se habilitará al elegir dos clubes distintos. El servidor validará la liga habilitada y comprobará que los identificadores correspondan a dos clubes diferentes de esa liga y temporada.

### Apertura de la ficha

Si existe un partido pendiente de esa liga y temporada con los equipos en la localía elegida, se abrirá la ficha del próximo cruce oficial con su fecha o con «Por confirmar» si aún no está fijada. Un encuentro con la localía invertida se considera un cruce distinto.

Cuando no haya un encuentro pendiente con esa localía, la ficha llevará la etiqueta **«Cruce hipotético»**. Las probabilidades se calcularán con los datos disponibles al consultar, aplicando al local su rendimiento en casa y al visitante su rendimiento fuera. Estas simulaciones quedarán fuera del historial y de las métricas del modelo.

La ficha mostrará primero el pronóstico. Debajo aparecerán la secuencia de victorias, empates y derrotas, los puntos por partido y los promedios de goles a favor y en contra. Las frecuencias de **más de 2,5 goles** y **ambos equipos marcan** incluirán el tamaño de la muestra, por ejemplo, «3 de 5 partidos».

### Próximos partidos de liga

«Próximos partidos» y los calendarios de una simulación incluirán los encuentros pendientes de la liga y temporada habilitadas desde el instante de la consulta, inclusive, y todos los pendientes sin fecha. El servidor tomará una única hora por consulta. El listado mostrará las fechas y horas en la zona de Santiago y permitirá abrir cada encuentro por su identificador, incluso sin fecha.

Cada equipo tendrá su propio calendario hasta el final de la temporada. En escritorio ambos calendarios aparecerán lado a lado. En móvil se mostrarán uno debajo del otro.

En una ficha oficial se excluirá el propio partido. Si ambos encuentros tienen fecha, solo se incluirá el que comience después del seleccionado. Si falta alguna de las dos fechas, se incluirán los encuentros de jornadas posteriores. Cuando falte una jornada necesaria para determinar el orden, las filas afectadas se identificarán con «Pendientes de programación».

El nombre del equipo encabezará su calendario. **Cada fila mostrará únicamente la fecha, el escudo del rival y el nombre del rival**, tanto para los partidos en casa como para las salidas. Los encuentros se ordenarán por fecha. Una reprogramación actualizará la fila y su posición.

En todos los calendarios, los encuentros sin fecha aparecerán al final con «Por confirmar», ordenados por jornada y luego por identificador. Si falta el escudo, se utilizará un icono de club. Cada calendario vacío, sea de la liga o de un equipo, mostrará «Sin más partidos de liga programados». Los calendarios seguirán disponibles cuando el pronóstico esté pendiente.

## 3. Partidos utilizados para el pronóstico

En ambas fichas solo se utilizarán encuentros oficiales de liga ya finalizados. Para un pronóstico oficial, los antecedentes deberán estar disponibles al calcularlo, antes del inicio del partido. Para un cruce hipotético, la fecha de corte será el momento de la consulta. Se tomará el marcador al término del tiempo reglamentario. Un partido aplazado contará cuando se dispute y termine.

| Muestra | Encuentros utilizados |
|---|---|
| Forma reciente de cada equipo | Sus últimos cinco partidos de liga, en casa o fuera. |
| Rendimiento del local | Los últimos cinco partidos de liga que el equipo local jugó en casa. |
| Rendimiento del visitante | Los últimos cinco partidos de liga que el equipo visitante jugó fuera. |

Con **«Ver partidos utilizados»**, el usuario podrá revisar la fecha, la temporada, la división, el rival, la localía y el marcador de cada encuentro. Podrá ampliar la vista de cinco a diez partidos para explorar los gráficos. El listado y la indicación de procedencia se ajustarán a la vista seleccionada. El pronóstico publicado conservará su muestra original de cinco.

### Transición entre temporadas y equipos recién ascendidos

Cada muestra se completará por separado. Se tomarán primero los encuentros de la temporada actual que cumplan la condición de la muestra. Si faltan partidos para llegar a cinco, se incorporarán los más recientes de la temporada pasada que cumplan esa misma condición. En el caso de un recién ascendido, procederán de su división de origen.

Mientras se utilice la temporada anterior, la ficha indicará cuántos encuentros aporta cada temporada y de qué división proceden. Por ejemplo:

> **Rendimiento en casa.** Se utilizaron 3 partidos de esta temporada en Primera División y los 2 últimos partidos en casa de la temporada pasada en Segunda División.

| Partidos en casa finalizados esta temporada | Muestra para el siguiente pronóstico como local |
|---|---|
| 3 | Los 3 actuales y los 2 últimos en casa de la temporada pasada. |
| 4 | Los 4 actuales y el último en casa de la temporada pasada. |
| 5 o más | Los 5 más recientes en casa de la temporada actual. Se retira el aviso de esta muestra. |

**Para pronosticar el quinto partido en casa se usan cuatro actuales y uno anterior. Para pronosticar el sexto ya se usan los cinco actuales.** Un partido fuera puede completar la muestra de forma general sin alterar el conteo de localía. La misma regla se aplicará al visitante con sus salidas.

Si entre ambas temporadas faltan encuentros para una muestra requerida, la ficha identificará la muestra incompleta, mostrará los marcadores disponibles e indicará **«Pronóstico pendiente por historial insuficiente»**.

## 4. Modelo y evaluación

Una regresión logística de tres resultados utilizará la puntuación Elo previa de cada equipo, los puntos y goles por partido de las muestras históricas y el número de encuentros procedentes de la división anterior en cada muestra. Elo se actualizará después de cada resultado conocido de la liga principal. Un recién ascendido partirá del Elo promedio de esa liga. El calendario de próximos rivales servirá como información de consulta.

Se utilizarán cinco temporadas completas de la liga principal, en orden cronológico:

| Temporadas | Uso |
|---|---|
| Primera a tercera | Entrenar el modelo con los antecedentes disponibles antes de cada partido. |
| Cuarta | Ajustar el modelo y fijar su configuración. |
| Quinta | Evaluar la configuración elegida simulando los pronósticos en orden cronológico. |

Se publicará el modelo si su pérdida logarítmica en la quinta temporada es menor que la obtenida al asignar a cada resultado su frecuencia histórica en la liga. La referencia utilizará únicamente los resultados conocidos en la fecha de cada pronóstico.

El historial mostrará el período, la cantidad de partidos evaluados, el porcentaje de aciertos y la calibración de las probabilidades. Para los primeros cinco partidos de liga de los recién ascendidos, se informará por separado el rendimiento y cuántos pronósticos quedaron pendientes por falta de datos.

## 5. Datos y publicación

El proveedor deberá cubrir identificadores de clubes y encuentros, nombres, escudos, competición, temporada, local y visitante, fechas, estados y marcadores. Se verificará la cobertura de la liga principal y de la división de origen de los ascendidos, incluido el historial previo necesario para completar las primeras muestras de entrenamiento.

El servidor protegerá la clave de la API y almacenará los datos en una base de datos. Actualizará el calendario diariamente y consultará los resultados después de la finalización prevista de cada encuentro. El calendario de liga y los de cada equipo utilizarán el mismo registro de partidos. Si la API falla, la ficha mostrará los últimos datos guardados y la fecha de actualización.

Antes de cada encuentro oficial se guardarán las probabilidades publicadas, la fecha de cálculo, la versión del modelo y los partidos que componían cada muestra. Después del partido se añadirá el resultado real. Las futuras actualizaciones de estadísticas y del modelo preservarán el pronóstico original.

## 6. Criterios de aceptación

- En móvil y escritorio se puede completar la selección sin escribir. Al abrir y cerrar cada selector de equipo se ven el escudo o su icono de sustitución y el nombre del club.
- El botón requiere dos clubes distintos. El servidor rechaza una selección con el mismo club en ambos roles o con un identificador ajeno a la liga o temporada habilitada.
- Si solo está programado A local contra B visitante, seleccionar A–B abre la ficha oficial. Seleccionar B–A abre un «Cruce hipotético» que queda fuera del historial y de las métricas.
- Las tres probabilidades mostradas suman el 100 %. Todos los antecedentes habían finalizado y estaban disponibles al calcular el pronóstico oficial o al consultar la simulación.
- Con cuatro partidos en casa y uno tomado de la temporada pasada, una salida o un aplazamiento mantiene esa composición. Al terminar el quinto en casa, la siguiente ficha como local muestra cinco actuales y retira el aviso correspondiente.
- Cuando se utilizan encuentros de otra división, es posible identificar cuántos son y consultar sus marcadores. Una muestra incompleta muestra su conteo y deja el pronóstico pendiente.
- Cada calendario muestra solo fecha, escudo y nombre del rival en cada fila. En la ficha oficial empieza después del partido seleccionado y en la simulación empieza con los próximos encuentros desde la consulta. Una reprogramación actualiza el encuentro sin duplicarlo.
- Los gráficos se pueden reproducir a partir de los marcadores visibles. Un 2–0 cuenta como menos de 2,5 goles. Un 2–1 cuenta como más de 2,5 goles y como partido en que ambos equipos marcaron.
- Cambiar la vista a diez partidos, incorporar resultados posteriores o actualizar el modelo conserva el pronóstico oficial publicado, que podrá consultarse junto al resultado real.
