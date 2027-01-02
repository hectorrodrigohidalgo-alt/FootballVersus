# FootballVersus — Historias de usuario

El primer hito es elegir dos clubes y abrir la ficha correcta según la localía. Se puede probar con dos clubes de ejemplo y un solo partido programado. El orden de las historias es una propuesta de implementación. La elección de liga y proveedor sigue pendiente. [Especificación funcional](spec.md)

## Convenciones para todas las historias

Antes de preparar o implementar cada historia, consulta la guía de
[organización de módulos y archivos](../AGENTS.md#organización-de-módulos-y-archivos)
y revisa el código existente de la funcionalidad.

Al detallar una historia, sigue el formato de las HU 01 y 02.

1. **Historia de usuario.** Indica en la tabla quién necesita qué y para qué.
2. **Criterios de aceptación.** Describe cada resultado observable con «Dado», «Cuando» y «Entonces». Marca la casilla solo después de verificarlo.
3. **Plan de implementación.** Resume en un máximo de cinco puntos los cambios y las pruebas, sin incluir código ni nombres de archivo.
4. **Fuera de alcance.** Indica qué queda pendiente para otras historias.

## 1. Elegir dos clubes y abrir su ficha

| ID | Historia de usuario | Cómo comprobar que está lista |
|---|---|---|
| 01 | Como aficionado, quiero elegir el equipo local entre los clubes de la liga seleccionada para indicar quién juega en casa. | La liga aparece preseleccionada. En móvil y escritorio puedo elegir sin escribir y reconocer al club al cerrar la lista. [Ver criterios](#hu-01-elegir-el-equipo-local) |
| 02 | Como aficionado, quiero elegir un equipo visitante distinto del local para completar el cruce que deseo comparar. | El visitante usa el mismo selector y excluye al local. Si elijo como nuevo local al visitante actual, se limpia el visitante y se deshabilita «Comparar» hasta elegir otro. [Ver criterios](#hu-02-elegir-el-equipo-visitante) |
| 03 | Como aficionado, quiero que la comparación acepte solo clubes de la liga y temporada habilitadas para evitar cruces inválidos. | El servidor acepta una pareja válida y rechaza dos veces el mismo club, una liga deshabilitada o un club ajeno a esa liga o temporada, incluso si la solicitud llega directamente. [Ver criterios](#hu-03-validar-los-clubes-de-la-comparación) |
| 04 | Como aficionado, quiero abrir el próximo partido oficial entre los clubes cuando coincida la localía para consultar cuándo se enfrentarán. | Con A–B pendiente, elegir A local y B visitante abre su ficha con la fecha o «Por confirmar». «Volver» recupera la selección. [Ver criterios](#hu-04-abrir-el-próximo-partido-oficial) |
| 05 | Como aficionado, quiero abrir una simulación cuando no haya un partido pendiente con la localía elegida para comparar a ambos clubes en ese escenario. | Si el único encuentro programado es A–B, elegir B local y A visitante abre una ficha «Cruce hipotético» con B como local. [Ver criterios](#hu-05-abrir-un-cruce-hipotético) |

**Primera demo.** Programa únicamente A–B. Compara A–B, invierte la localía y compara B–A. Con esas dos acciones puedes demostrar el comportamiento central de FootballVersus antes de implementar estadísticas.

### HU 01. Elegir el equipo local

**Criterios de aceptación**

- [x] **CA-01 · Estado inicial.** **Dado** que abro la pantalla «Comparar equipos», **cuando** termina de cargar, **entonces** veo la única liga habilitada preseleccionada y el texto «Elige el equipo local» en el selector, sin ningún club elegido.
- [x] **CA-02 · Clubes disponibles.** **Dado** que hay una liga seleccionada, **cuando** abro la lista de equipos locales, **entonces** veo únicamente los clubes de la temporada actual de esa liga. Cada opción muestra el escudo a la izquierda y el nombre a la derecha. Si falta el escudo, aparece un icono de club en su lugar.
- [x] **CA-03 · Selección del local.** **Dado** que tengo la lista abierta en móvil o escritorio, **cuando** elijo un club sin escribir, **entonces** la lista se cierra y el selector conserva a la vista el nombre y el escudo o icono del club elegido.

**Plan de implementación**

- Preparar la aplicación con Next.js, React, TypeScript y Tailwind CSS.
- Usar una liga de demostración con dos clubes en memoria, uno con escudo y otro sin él.
- Mostrar la liga preseleccionada y el selector de equipo local en la pantalla inicial.
- Permitir elegir el local mediante una lista cerrada, sin buscador ni campo de escritura.
- Verificar los tres criterios con Playwright en móvil y escritorio, seleccionando ambos clubes por separado.

**Fuera de alcance.** El visitante y el botón «Comparar» corresponden a la HU 02, la validación del servidor a la HU 03, la apertura de fichas a las HU 04 y 05, y la carga de datos reales desde el proveedor y su almacenamiento en base de datos a la HU 18.

### HU 02. Elegir el equipo visitante

**Criterios de aceptación**

- [x] **CA-01 · Estado inicial.** **Dado** que abro la pantalla «Comparar equipos», **cuando** todavía no he elegido el equipo local, **entonces** veo el selector de visitante deshabilitado con el texto «Elige el equipo visitante» y el botón «Comparar» deshabilitado.
- [x] **CA-02 · Selección del visitante.** **Dado** que he elegido el equipo local, **cuando** abro el selector de visitante, **entonces** veo únicamente los demás clubes de la liga y temporada seleccionadas, con el escudo o icono a la izquierda y el nombre a la derecha. «Comparar» sigue deshabilitado hasta que elijo un visitante sin escribir. Al elegirlo, la lista se cierra, el selector conserva el nombre y el escudo o icono del club y se habilita «Comparar».
- [x] **CA-03 · Cambio de local.** **Dado** que tengo ambos equipos seleccionados, **cuando** elijo como nuevo local al visitante actual, **entonces** se limpia la selección del visitante y se deshabilita «Comparar» hasta que elija otro visitante. Si el nuevo local es distinto del visitante, se conserva la selección y «Comparar» sigue habilitado.

**Plan de implementación**

- Reutilizar el selector de la HU 01 para ambos equipos.
- Centralizar las selecciones de local y visitante en el formulario.
- Excluir al equipo local de las opciones del visitante.
- Habilitar «Comparar» únicamente cuando haya dos clubes distintos seleccionados.
- Verificar los tres criterios con Playwright en móvil y escritorio, conservando las pruebas de la HU 01.

**Fuera de alcance.** La acción al pulsar «Comparar», la validación del servidor (HU 03), la apertura de fichas oficiales e hipotéticas (HU 04 y HU 05) y la integración con proveedores y base de datos (HU 18).

### HU 03. Validar los clubes de la comparación

**Criterios de aceptación**

- [x] **CA-01 · Pareja válida.** **Dado** que ambos clubes son distintos y están inscritos en la liga y temporada habilitadas, **cuando** pulso «Comparar» o envío la selección directamente, **entonces** el servidor la acepta (200) y conserva el orden de local y visitante. El formulario confirma la selección.
- [x] **CA-02 · Cruce inválido.** **Dado** que se repite un club, la liga o temporada está deshabilitada o alguno de los clubes no pertenece a esa edición, **cuando** envío la selección incluso directamente al servidor, **entonces** recibo un rechazo (422) con el motivo. El formulario muestra el error y permite volver a intentarlo.
- [x] **CA-03 · Petición incorrecta.** **Dado** un cuerpo con JSON inválido o con alguno de los cuatro identificadores ausente, vacío o de tipo incorrecto, **cuando** envío la petición, **entonces** el servidor devuelve un error de formato (400).

**Plan de implementación**

- Usar la misma liga de demostración y sus inscripciones en el selector y en el servidor.
- Comprobar el formato de la solicitud y aceptar solo los identificadores de liga, temporada, local y visitante.
- Validar que los clubes sean distintos y pertenezcan a la edición habilitada.
- Enviar la selección al pulsar «Comparar» y mostrar la confirmación o el error.
- Probar las reglas y las respuestas HTTP con Vitest y el formulario en móvil y escritorio con Playwright.

**Fuera de alcance.** Buscar partidos y abrir fichas oficiales o hipotéticas (HU 04 y 05), así como integrar el proveedor y la base de datos (HU 18).

### HU 04. Abrir el próximo partido oficial

**Criterios de aceptación**

- [x] **CA-01 · Partido con fecha.** **Dado** que Atlético Norte tiene un partido pendiente en casa contra Deportivo Sur, **cuando** selecciono ambos equipos en ese orden y pulso «Comparar», **entonces** la ficha «Partido oficial» reemplaza al formulario en la misma pantalla. Veo la liga, la temporada, los clubes con sus escudos o iconos, su localía y la fecha y hora del encuentro.
- [x] **CA-02 · Fecha por confirmar.** **Dado** que el encuentro pendiente todavía no tiene fecha asignada, **cuando** abro su ficha, **entonces** veo «Partido oficial» y «Por confirmar».
- [x] **CA-03 · Volver al selector.** **Dado** que estoy consultando la ficha oficial, **cuando** pulso «Volver», **entonces** reaparece el formulario con ambos clubes seleccionados y puedo modificar la comparación sin recargar la página ni cambiar de dirección.

**Plan de implementación**

- Programar en memoria un único partido pendiente con Atlético Norte como local y Deportivo Sur como visitante.
- Reutilizar la validación de la HU 03 y buscar el próximo partido pendiente de la liga y temporada con esa localía. Priorizar la fecha confirmada más próxima.
- Devolver el tipo de cruce y, para un partido oficial, su identificador y su fecha junto con la selección.
- Alternar entre el formulario y la ficha oficial en la misma pantalla y conservar la selección al pulsar «Volver».
- Verificar las reglas y el contrato HTTP con Vitest y recorrer la ficha en móvil y escritorio con Playwright, incluida la comprobación de que invertir la localía nunca abre el mismo partido.

**Fuera de alcance.** La ficha hipotética (HU 05), los calendarios de próximos rivales, las estadísticas, los pronósticos y la integración con PostgreSQL y proveedores reales (HU 18).

### HU 05. Abrir un cruce hipotético

**Criterios de aceptación**

- [x] **CA-01 · Cruce hipotético.** **Dado** que el único partido pendiente es Atlético Norte contra Deportivo Sur, **cuando** elijo Deportivo Sur como local y Atlético Norte como visitante y pulso «Comparar», **entonces** se abre la ficha «Cruce hipotético» en la misma pantalla.
- [x] **CA-02 · Información de la ficha.** **Dado** que estoy consultando un cruce hipotético, **cuando** veo la ficha, **entonces** veo el título «Cruce hipotético», la liga, la temporada y ambos clubes con sus escudos o iconos y su localía. Se omite completamente el bloque de fecha.
- [x] **CA-03 · Volver al selector.** **Dado** que estoy consultando la ficha hipotética, **cuando** pulso «Volver», **entonces** recupero ambos clubes seleccionados y puedo invertir la localía y abrir la ficha oficial sin recargar la página ni cambiar de dirección.

**Plan de implementación**

- Reutilizar la resolución de cruces y el contrato HTTP existentes.
- Compartir la presentación de ambas fichas mediante un único componente.
- Mostrar el título correspondiente al tipo de cruce y reservar el bloque de fecha para la ficha oficial.
- Conservar la selección al volver y actualizar la documentación de la primera demo.
- Verificar las reglas con Vitest y recorrer ambas fichas con Playwright en móvil y escritorio.

**Fuera de alcance.** Los calendarios de próximos rivales, los antecedentes, las estadísticas, los pronósticos y la integración con datos reales.

## 2. Consultar partidos y próximos rivales

| ID | Historia de usuario | Cómo comprobar que está lista |
|---|---|---|
| 06 | Como aficionado, quiero consultar los próximos partidos de liga de ambos equipos desde la ficha oficial para saber a qué rivales se enfrentarán después del encuentro que estoy analizando. | Cada equipo tiene su propio calendario hasta el final de la temporada. En escritorio aparece junto al equipo correspondiente y en móvil los calendarios se muestran uno debajo del otro. [Ver criterios](#hu-06-consultar-los-próximos-rivales-en-la-ficha-oficial) |
| 07 | Como aficionado, quiero ver los próximos partidos de liga para abrir uno sin elegir ambos clubes. | El calendario está ordenado por fecha y hora. Cada encuentro muestra local y visitante y permite abrir su ficha oficial. [Ver criterios](#hu-07-consultar-los-próximos-partidos-de-liga) |
| 08 | Como aficionado, quiero consultar los próximos rivales de ambos equipos al simular un cruce para conocer sus compromisos durante el resto de la temporada. | Ambos calendarios incluyen los partidos pendientes que empiezan en el momento de la consulta o después. En escritorio aparecen a ambos lados del cruce y en móvil uno debajo del otro. [Ver criterios](#hu-08-consultar-los-próximos-rivales-en-un-cruce-hipotético) |
| 09 | Como aficionado, quiero consultar el calendario aunque falten fechas o escudos para conocer los próximos compromisos de cada equipo y saber cuándo termina su temporada. | «Próximos partidos» incluye los encuentros desde la consulta y deja al final los que están «Por confirmar». Un icono sustituye los escudos ausentes. Si el calendario queda vacío, veo «Sin más partidos de liga programados». [Ver criterios](#hu-09-entender-el-calendario-cuando-faltan-datos) |

### HU 06. Consultar los próximos rivales en la ficha oficial

**Criterios de aceptación**

- [x] **CA-01 · Calendarios de ambos equipos.** **Dado** que he elegido dos equipos con un partido oficial pendiente, **cuando** abro la ficha oficial, **entonces** veo dos calendarios, cada uno encabezado por el nombre del equipo correspondiente.
- [x] **CA-02 · Distribución en escritorio.** **Dado** que consulto la ficha oficial en escritorio, **cuando** se muestran los calendarios, **entonces** veo el enfrentamiento en el centro, el calendario del local a la izquierda del equipo local y el del visitante a la derecha del equipo visitante.
- [x] **CA-03 · Partidos posteriores.** **Dado** que estoy analizando un partido oficial, **cuando** consulto el calendario de cada equipo, **entonces** veo únicamente sus partidos de la misma liga y temporada posteriores al encuentro seleccionado, en orden cronológico hasta el final de la temporada.
- [x] **CA-04 · Información del rival.** **Dado** que un equipo tiene próximos partidos en casa y fuera, **cuando** consulto su calendario, **entonces** cada fila muestra únicamente la fecha del encuentro, el escudo y el nombre del rival.
- [x] **CA-05 · Distribución en móvil.** **Dado** que consulto la ficha oficial en un dispositivo móvil, **cuando** se muestran los calendarios, **entonces** veo uno debajo del otro y puedo identificar a qué equipo pertenece cada uno por su encabezado.

**Plan de implementación**

- Ampliar la liga de demostración con nuevos clubes y encuentros programados, conservando el cruce hipotético de la HU 05.
- Consultar para cada equipo los partidos de la misma liga y temporada posteriores al encuentro seleccionado.
- Ordenar los encuentros cronológicamente e identificar al rival tanto en casa como fuera.
- Incorporar ambos calendarios a la ficha oficial mediante un componente reutilizable y adaptable a móvil y escritorio.
- Verificar el filtrado, el orden y la identificación del rival con Vitest y la distribución de ambos calendarios en móvil y escritorio con Playwright.

**Fuera de alcance.** El calendario general de la liga (HU 07), los calendarios de cruces hipotéticos (HU 08), el tratamiento de fechas sin confirmar, escudos ausentes y fin de temporada (HU 09), las estadísticas, los pronósticos y la integración con datos reales (HU 18).

### HU 07. Consultar los próximos partidos de liga

**Criterios de aceptación**

- [x] **CA-01 · Acceso al calendario.** **Dado** que estoy en «Comparar equipos», **cuando** pulso «Próximos partidos» en la cabecera, **entonces** accedo a una pantalla propia con el calendario de la liga y temporada habilitadas, sin necesidad de seleccionar equipos.
- [x] **CA-02 · Listado de partidos.** **Dado** que existen partidos pendientes con fecha confirmada, **cuando** consulto el calendario en móvil o escritorio, **entonces** veo todos los encuentros pendientes de la temporada con fecha asignada, ordenados cronológicamente. Cada fila muestra la fecha, la hora de Santiago, el escudo y el nombre de ambos equipos, distinguiendo al local del visitante.
- [x] **CA-03 · Apertura de la ficha.** **Dado** que estoy consultando el calendario, **cuando** pulso un encuentro, **entonces** se abre la ficha oficial del partido elegido con los próximos rivales de ambos equipos. Al pulsar «Volver», regreso al calendario.

**Plan de implementación**

- Incorporar una navegación en la cabecera entre «Comparar equipos» y «Próximos partidos», con una pantalla independiente para cada opción.
- Consultar los partidos pendientes con fecha confirmada de la liga y temporada habilitadas, reutilizando los datos y la ordenación existentes.
- Presentar los encuentros mediante una lista adaptable a móvil y escritorio, reutilizando los escudos, nombres y formatos de fecha existentes.
- Abrir cada encuentro mediante su identificador, reutilizar la ficha oficial de la HU 06 y permitir regresar al calendario.
- Verificar el filtrado, el orden y la apertura del encuentro exacto con Vitest y comprobar la navegación en móvil y escritorio con Playwright.

**Fuera de alcance.** Los calendarios de cruces hipotéticos (HU 08), los encuentros sin fecha confirmada y el tratamiento del fin de temporada (HU 09), los filtros por jornada, las estadísticas, los pronósticos y la integración con datos reales (HU 18).

### HU 08. Consultar los próximos rivales en un cruce hipotético

**Criterios de aceptación**

- [x] **CA-01 · Calendarios de ambos equipos.** **Dado** que he elegido dos clubes sin un partido pendiente con la localía seleccionada, **cuando** abro la ficha «Cruce hipotético», **entonces** veo dos calendarios, cada uno encabezado por el nombre del equipo correspondiente. El cruce simulado sigue sin mostrar un bloque de fecha.
- [x] **CA-02 · Momento de la consulta.** **Dado** que estoy simulando un cruce, **cuando** consulto el calendario de cada equipo, **entonces** veo únicamente sus partidos pendientes de la misma liga y temporada que empiezan en el instante de la consulta o después, en orden cronológico hasta el final de la temporada.
- [x] **CA-03 · Información del rival.** **Dado** que un equipo tiene próximos partidos en casa y fuera, **cuando** consulto su calendario, **entonces** cada fila muestra únicamente la fecha del encuentro, el escudo y el nombre del rival.
- [x] **CA-04 · Distribución en escritorio.** **Dado** que consulto la simulación en escritorio, **cuando** se muestran los calendarios, **entonces** veo el cruce en el centro, el calendario del local a la izquierda y el del visitante a la derecha, igual que en la ficha oficial.
- [x] **CA-05 · Distribución en móvil.** **Dado** que consulto la simulación en móvil, **cuando** se muestran los calendarios, **entonces** veo primero el cruce, debajo el calendario del local y a continuación el del visitante.

**Ejemplo de aceptación.** Si simulo Deportivo Sur como local y Atlético Norte como visitante antes del 15 de enero de 2027, el partido oficial de ese día aparece en ambos calendarios. Sigue pendiente y tiene la localía invertida respecto de la simulación.

| Deportivo Sur | Atlético Norte |
|---|---|
| 15-ene · Atlético Norte | 15-ene · Deportivo Sur |
| 23-ene · Unión Sierra | 22-ene · Puerto Azul |
| 31-ene · Puerto Azul | 30-ene · Unión Sierra |
| 06-feb · Unión Sierra | 06-feb · Puerto Azul |
| 13-feb · Puerto Azul | 13-feb · Unión Sierra |

**Plan de implementación**

- Incluir los calendarios del local y del visitante en la respuesta de la comparación hipotética, con la misma estructura que en la ficha oficial.
- Registrar una sola vez en el servidor el instante de la consulta e incluir en ambos calendarios los encuentros que empiecen en ese instante o después. En la ficha oficial, conservar solo los posteriores al partido seleccionado.
- Reutilizar la lógica de la HU 06 para ordenar los partidos e identificar al rival tanto en casa como fuera.
- Compartir los componentes y la distribución de la ficha oficial, conservando el título «Cruce hipotético», la ausencia de fecha del cruce y la navegación de la HU 05.
- Actualizar la documentación, fijar el reloj en las pruebas de Vitest para verificar el corte, el orden, los rivales y el contrato HTTP, y comprobar ambas fichas y la navegación con Playwright en móvil y escritorio.

**Fuera de alcance.** El tratamiento de fechas sin confirmar, escudos ausentes y fin de temporada (HU 09), los antecedentes, las estadísticas, los pronósticos y la integración con datos reales (HU 18).

### HU 09. Entender el calendario cuando faltan datos

**Criterios de aceptación**

- [x] **CA-01 · Corte por fecha.** **Dado** que hay partidos pendientes con fecha confirmada, **cuando** abro «Próximos partidos», **entonces** veo los que empiezan en el instante de la consulta o después, en orden cronológico hasta el final de la temporada. Los que ya empezaron quedan fuera aunque sigan figurando como pendientes.
- [x] **CA-02 · Fecha por confirmar.** **Dado** que un próximo encuentro tiene rival conocido y fecha pendiente, **cuando** consulto «Próximos partidos» o los próximos rivales en una ficha oficial o hipotética, **entonces** veo ese encuentro después de los partidos con fecha, con el texto «Por confirmar». Al abrirlo desde «Próximos partidos», veo su ficha oficial con «Por confirmar».
- [x] **CA-03 · Escudo ausente.** **Dado** que un club carece de escudo, **cuando** lo veo en un calendario o en una ficha, **entonces** aparece un icono de club junto a su nombre.
- [x] **CA-04 · Fin de temporada.** **Dado** que la liga o un equipo ya no tiene partidos pendientes que mostrar, **cuando** consulto su calendario, **entonces** veo «Sin más partidos de liga programados». En una ficha, cada equipo conserva su propio calendario mientras tenga partidos pendientes, incluso sin fecha.

**Reglas del calendario**

Solo se incluyen partidos pendientes de la liga y temporada habilitadas. Los tres calendarios llegan hasta el final de esa temporada.

| Calendario | Encuentros con fecha confirmada | Encuentros sin fecha confirmada |
|---|---|---|
| Próximos partidos | Desde el instante de la consulta, inclusive. | Todos los pendientes. |
| Ficha oficial | Los que empiezan después del partido seleccionado. | Los de jornadas posteriores a la del partido seleccionado. |
| Cruce hipotético | Desde el instante de la consulta, inclusive, para ambos equipos. | Todos los pendientes de cada equipo. |

Si el partido oficial seleccionado carece de fecha, se compara su jornada con la de los demás encuentros de cada equipo, tengan fecha o no. Se excluye el propio partido. Si faltan datos para determinar el orden, los encuentros afectados se identifican como «Pendientes de programación». Los partidos sin fecha se ordenan al final por jornada y, en caso de empate, por identificador.

**Ejemplo de aceptación.** Al abrir «Próximos partidos» el 15 de enero de 2027 a las 18:00:00, hora de Santiago, se aplica el siguiente corte.

| Encuentro | Resultado esperado |
|---|---|
| 14 de enero, 18:00 | Excluido |
| 15 de enero, 17:59:59 | Excluido |
| 15 de enero, 18:00:00 | Incluido |
| 15 de enero, 18:00:01 | Incluido |
| 22 de enero, 17:00 | Incluido |
| Pendiente sin fecha | Incluido al final con «Por confirmar» |
| Partido finalizado | Excluido |
| Partido de la temporada siguiente | Excluido |

En la ficha de Unión Sierra contra Atlético Norte del 13 de febrero de 2027, si el único encuentro posterior es Puerto Azul contra Unión Sierra y aún no tiene fecha, los calendarios se muestran así.

| Unión Sierra | Atlético Norte |
|---|---|
| Por confirmar · Puerto Azul | Sin más partidos de liga programados |

**Plan de implementación**

- Asignar jornadas a los nueve partidos de demostración y añadir Puerto Azul contra Unión Sierra en una jornada posterior, sin fecha confirmada.
- Calcular el calendario general en cada petición. Tomar una sola vez la hora del servidor, comparar instantes absolutos y mostrar las fechas y horas en la zona de Santiago.
- Admitir fechas nulas en los partidos y próximos rivales, aplicar las reglas de corte y orden de cada calendario y conservar el acceso directo por identificador a los partidos pendientes.
- Adaptar los calendarios en móvil y escritorio para mostrar las fechas pendientes y el fin de temporada, reutilizar el icono de club existente y actualizar la especificación y la documentación de la aplicación.
- Fijar el reloj en Vitest para comprobar los cortes, el orden y el contrato HTTP. Verificar con Playwright los cuatro criterios y la navegación en móvil y escritorio. Ejecutar las pruebas de regresión, la comprobación de tipos, el análisis estático y la compilación.

**Fuera de alcance.** La integración con proveedores reales y PostgreSQL, la sincronización automática (HU 18), los filtros manuales por fecha o jornada, las estadísticas y los pronósticos.

## 3. Entender los antecedentes

| ID | Historia de usuario | Cómo comprobar que está lista |
|---|---|---|
| 10 | Como aficionado, quiero ver la forma reciente de cada club para saber cómo llega. | Veo la secuencia de victorias, empates y derrotas de sus últimos cinco partidos oficiales de liga finalizados y disponibles al corte, usando el marcador en tiempo reglamentario. [Ver criterios](#hu-10-ver-la-forma-reciente-de-cada-club) |
| 11 | Como aficionado, quiero distinguir el rendimiento en casa y fuera para valorar la localía. | La ficha toma los últimos cinco en casa del local y los últimos cinco fuera del visitante. Una salida reciente del local puede cambiar su forma general sin cambiar su muestra en casa. [Ver criterios](#hu-11-distinguir-el-rendimiento-en-casa-y-fuera) |
| 12 | Como aficionado, quiero saber cuándo se usan partidos de la temporada anterior. | Cada muestra se completa por separado y muestra el aporte de cada temporada y división. Un borde violeta identifica cada partido jugado en la división de origen de un ascendido. Con cuatro partidos en casa se usa uno anterior. Cuando se conoce el quinto resultado en casa, la siguiente ficha retira ese aviso. [Ver criterios](#hu-12-saber-cuándo-se-usan-partidos-de-la-temporada-anterior) |
| 13 | Como aficionado, quiero saber por qué falta un pronóstico cuando hay poco historial. | La ficha identifica la muestra incompleta, muestra su conteo y los marcadores disponibles e indica «Pronóstico pendiente por historial insuficiente». Ambos calendarios siguen visibles. |
| 14 | Como aficionado, quiero revisar los partidos utilizados para comprobar los antecedentes. | «Ver partidos utilizados» muestra fecha, temporada, división, rival, localía y marcador de cada encuentro de la muestra elegida. |
| 15 | Como aficionado, quiero comparar los puntos y goles por partido de ambos clubes. | Puedo reproducir los puntos por partido y los promedios de goles a favor y en contra a partir de los marcadores visibles. |
| 16 | Como aficionado, quiero ver con qué frecuencia hubo más de 2,5 goles y marcaron ambos equipos. | Cada indicador muestra el conteo y el total. Un 2–0 no suma en ninguno y un 2–1 suma en ambos. |
| 17 | Como aficionado, quiero ampliar los gráficos de cinco a diez partidos para explorar una muestra mayor. | Al cambiar la vista se actualizan gráficos, listado y procedencia. El pronóstico oficial conserva su muestra original de cinco. |

### HU 10. Ver la forma reciente de cada club

**Criterios de aceptación**

- [x] **CA-01 · Últimos cinco por club.** **Dado** que cada club tiene más de cinco partidos oficiales de liga finalizados esta temporada y con marcador conocido al corte, **cuando** abro la ficha oficial o hipotética, **entonces** veo bajo el nombre de cada club sus cinco resultados más recientes, contando tanto los partidos en casa como las salidas. La secuencia va del más antiguo al más nuevo y el último se identifica como «Más reciente».
- [x] **CA-02 · Resultado desde la perspectiva del club.** **Dado** que Atlético Norte perdió 2–0 fuera, empató 1–1 en casa y ganó 0–1 fuera, en ese orden y en tiempo reglamentario, **cuando** consulto su forma, **entonces** leo **D · E · V** para esos tres partidos. La leyenda identifica victoria (V), empate (E) y derrota (D) sin depender del color.
- [x] **CA-03 · Corte de la ficha oficial.** **Dado** un partido con inicio confirmado, **cuando** abro su ficha desde el selector o desde «Próximos partidos», **entonces** solo entran resultados conocidos al abrirla, incluidos los recibidos en ese instante, siempre que se hayan conocido estrictamente antes del saque inicial. Si la fecha figura «Por confirmar», se usa el instante de apertura como corte.
- [x] **CA-04 · Corte del cruce hipotético.** **Dado** que un encuentro de liga terminó ayer y su marcador se conoció hoy, **cuando** abro un cruce hipotético, **entonces** ese resultado puede entrar entre los cinco desde el instante en que se conoció. Su posición en la secuencia corresponde a la fecha en que se jugó. Un aplazado cuenta una vez disputado, finalizado y con marcador conocido.
- [x] **CA-05 · Historial breve.** **Dado** que un club tiene entre uno y cuatro resultados disponibles, **cuando** abro la ficha, **entonces** veo esa cantidad de resultados. Si tiene cero, leo «Sin resultados de liga disponibles» bajo su nombre. En ambos casos siguen visibles la forma del otro club y los dos calendarios.

**Plan de implementación**

- Añadir a la liga de demostración encuentros finalizados con localía, fecha real de juego, marcador reglamentario e instante en que se conoció el resultado.
- Aplicar el corte de la ficha, seleccionar los cinco partidos de liga más recientes disponibles por club y obtener la victoria, el empate o la derrota desde su perspectiva.
- Incluir ambas secuencias en la respuesta de comparación y reutilizar el cálculo al abrir la ficha oficial desde «Próximos partidos».
- Mostrar «Forma reciente» junto al nombre de cada equipo, con la leyenda y el sentido de lectura visibles en móvil y escritorio.
- Fijar el reloj en Vitest para verificar los límites del corte, la recepción tardía, las muestras breves y la exclusión del sexto partido, las copas y los amistosos. Comprobar el contrato HTTP y recorrer con Playwright ambas fichas y el acceso desde el calendario.

**Fuera de alcance.** Las muestras separadas por localía (HU 11), la incorporación de partidos de la temporada anterior (HU 12), el aviso de pronóstico pendiente (HU 13), el detalle de partidos utilizados (HU 14), las estadísticas agregadas, los pronósticos y la integración con datos reales.

### HU 11. Distinguir el rendimiento en casa y fuera

**Criterios de aceptación**

- [x] **CA-01 · Muestra por localía.** **Dado** que ambos clubes tienen partidos oficiales de liga finalizados esta temporada con marcador conocido al corte, **cuando** abro una ficha oficial o hipotética, **entonces** veo bajo «En casa» hasta los cinco resultados más recientes del local jugando en casa y bajo «Fuera» hasta los cinco más recientes del visitante jugando fuera. Cada secuencia muestra V, E o D desde la perspectiva del club, del partido más antiguo al más reciente.
- [x] **CA-02 · Independencia de las muestras.** **Dado** que Atlético Norte acaba de perder fuera y se conoce su marcador, **cuando** vuelvo a consultar un cruce hipotético con Atlético Norte como local, **entonces** su forma general termina en D y su secuencia «En casa» conserva los mismos resultados que antes de la derrota.

**Plan de implementación**

- Reutilizar los resultados disponibles al corte de la ficha. Filtrar los encuentros de cada club por la localía elegida antes de tomar los últimos cinco.
- Incorporar las dos secuencias a la respuesta de comparación y mostrarlas junto a la forma general de cada club con las etiquetas «En casa» y «Fuera», reutilizando la presentación V/E/D.
- Verificar con Vitest la selección de las muestras con partidos en casa y fuera intercalados, incluida una salida reciente del local. Comprobar con Playwright que la ficha oficial y la hipotética muestran la secuencia correspondiente a cada club.

**Fuera de alcance.** Completar las muestras con partidos de la temporada anterior corresponde a la HU 12. El aviso de historial insuficiente y el detalle de los partidos utilizados corresponden a las HU 13 y 14.

### HU 12. Saber cuándo se usan partidos de la temporada anterior

**Criterios de aceptación**

- [x] **CA-01 · Cuatro en Primera y uno en Segunda.** **Dado** un recién ascendido con cuatro resultados en casa en Primera disponibles al corte, **cuando** abro una ficha oficial o hipotética con ese club como local, **entonces** «En casa» empieza con su último partido en casa de la temporada pasada en Segunda y continúa con los cuatro actuales. Solo la primera casilla lleva borde violeta. Bajo la secuencia leo «4 de 2026/27 en Primera División y 1 de 2025/26 en Segunda División».
- [x] **CA-02 · Quinto resultado en casa.** **Cuando** el corte de la siguiente ficha incluye el quinto marcador en casa en Primera, **entonces** «En casa» muestra los cinco actuales y desaparece el aviso de esa muestra. Una ficha con corte anterior a ese resultado conserva el reparto de cuatro y uno.
- [x] **CA-03 · Muestras independientes.** **Dado** que el ascendido solo ha debutado fuera y tiene historial suficiente en Segunda, **cuando** lo elijo como local, **entonces** su forma general incluye el debut y cuatro partidos anteriores, mientras que «En casa» muestra cinco casillas con borde violeta y el texto «5 de 2025/26 en Segunda División». Si lo elijo como visitante, «Fuera» incluye el debut y sus cuatro últimas salidas en Segunda.
- [x] **CA-04 · Club que permaneció en Primera.** **Cuando** una muestra usa partidos de dos temporadas en Primera, **entonces** veo cuánto aporta cada temporada, ambas identificadas como Primera División. Todas las casillas conservan el borde habitual.
- [x] **CA-05 · Lectura de la marca.** **Cuando** una o más casillas llevan borde violeta, **entonces** veo una sola leyenda en la ficha («Borde violeta · Partido en la división de origen»). Cada casilla conserva la letra y el fondo de su resultado. Con un lector de pantalla puedo identificar resultado, división y temporada, por ejemplo «Victoria, Segunda División, temporada 2025/26».
- [x] **CA-06 · Historial breve.** **Dado** que las dos temporadas juntas aportan menos de cinco encuentros elegibles, **cuando** consulto esa muestra, **entonces** veo los resultados disponibles. Si entra un partido anterior, el desglose cuenta exactamente los encuentros visibles.

**Plan de implementación**

- Añadir temporada y división a `ResultadoLiga`. En la demo, registrar la edición actual y la inmediatamente anterior de un ascendido y de un club que permaneció en Primera, con un identificador estable por club. Ampliar `resultadosDeEquipos` para consultar los encuentros oficiales de liga finalizados en las ediciones correspondientes a cada equipo.
- En `calcularFormaReciente`, aplicar el corte de la ficha y seleccionar por separado la forma general de ambos clubes, «En casa» del local y «Fuera» del visitante. Priorizar los resultados actuales y completar hasta cinco con los más recientes de la edición anterior que cumplan la misma condición.
- Conservar las secuencias V/E/D del contrato de comparación y añadir `procedencia`, organizada por muestra y equipo. Obtener cada resultado y sus datos de temporada, división y pertenencia a la división de origen de la misma lista ordenada del partido más antiguo al más reciente.
- En `FormaReciente`, usar esa procedencia para marcar cada casilla y calcular el desglose cuando haya encuentros de la temporada pasada. Mostrar la leyenda compartida si alguna de las cuatro muestras contiene una marca.
- Fijar el reloj en Vitest y comprobar el corte y la correspondencia entre casilla y procedencia en el servicio y en `POST /api/comparaciones`, incluso con resultados V/E/D consecutivos iguales. Con Playwright, verificar en ambas fichas la posición de las marcas, sus nombres accesibles, la leyenda y la retirada del aviso al pasar de cuatro a cinco. Ejecutar la regresión, la comprobación de tipos, el análisis estático y la compilación.

**Fuera de alcance.** El aviso de pronóstico pendiente (HU 13), el detalle de los partidos utilizados (HU 14) y la integración con datos reales.

## 4. Conectar datos reales y mantenerlos al día

La elección de liga y proveedor es necesaria para este bloque. Conviene verificar que haya cinco temporadas completas de la liga principal y suficiente historial anterior, incluida la división de origen de los ascendidos, para formar las primeras muestras.

| ID | Historia de usuario | Cómo comprobar que está lista |
|---|---|---|
| 18 | Como responsable de datos, quiero cargar clubes y encuentros reales para alimentar las pantallas. | Los selectores y calendarios leen los datos guardados. Cada partido conserva su identificador, competición, temporada, clubes, fecha, estado y marcador disponible. La clave del proveedor queda en el servidor. |
| 19 | Como aficionado, quiero que una reprogramación se refleje en todos los calendarios. | Tras la actualización diaria, cambiar la fecha de un encuentro mueve la misma fila tanto en el calendario de liga como en el del club, sin duplicados. |
| 20 | Como aficionado, quiero que un resultado se incorpore cuando el partido haya terminado. | Se consulta el resultado después del final previsto. Un aplazado entra en los antecedentes cuando se disputa, finaliza y se conoce su marcador. |
| 21 | Como aficionado, quiero seguir consultando la ficha si falla el proveedor. | Al simular una caída de la API, la ficha muestra los últimos datos guardados y la fecha y hora de su actualización. |

## 5. Publicar y evaluar el pronóstico

| ID | Historia de usuario | Cómo comprobar que está lista |
|---|---|---|
| 22 | Como responsable del modelo, quiero reconstruir el Elo previo de cada club. | Al recorrer los resultados en orden, cada partido usa el Elo disponible antes de empezar. El resultado actualiza el Elo después de conocerse y un recién ascendido parte del promedio de la liga. |
| 23 | Como responsable del modelo, quiero entrenar y ajustar la regresión logística sin usar resultados futuros. | Las temporadas 1–3 sirven para entrenar y la cuarta para ajustar y fijar la configuración. Cada ejemplo usa Elo previo, puntos y goles por partido y conteos de encuentros de la división anterior. |
| 24 | Como responsable del modelo, quiero comprobar si el pronóstico mejora la referencia histórica antes de publicarlo. | Se recorre la quinta temporada en orden. El modelo solo se publica si su pérdida logarítmica es menor que la de usar las frecuencias de resultados conocidas en la fecha de cada pronóstico. |
| 25 | Como aficionado, quiero ver las probabilidades de victoria local, empate y victoria visitante. | Las tres aparecen al principio de la ficha y suman el 100 %. En un cruce hipotético se calculan al consultar, con la localía elegida, y la simulación queda fuera del historial y las métricas. |
| 26 | Como aficionado, quiero poder recuperar el pronóstico que se publicó antes de un partido oficial. | Antes del inicio quedan guardados las probabilidades, la fecha de cálculo, la versión del modelo y los partidos de cada muestra. Una actualización posterior conserva esa publicación. |
| 27 | Como aficionado, quiero contrastar el pronóstico oficial con lo que ocurrió. | Una vez finalizado el encuentro, el historial muestra juntos el pronóstico original y el resultado real en tiempo reglamentario. |
| 28 | Como aficionado, quiero consultar el rendimiento del modelo durante el período evaluado. | Veo el período, la cantidad de partidos evaluados, el porcentaje de aciertos y la calibración de las probabilidades. |
| 29 | Como aficionado, quiero saber cómo rinde el modelo con clubes recién ascendidos. | Para sus primeros cinco partidos de liga veo el rendimiento por separado y cuántos pronósticos quedaron pendientes por falta de datos. |
