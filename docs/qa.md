# FootballVersus — Preguntas abiertas y respuestas propuestas

Estas preguntas complementan la [especificación funcional](spec.md). Las respuestas quedan abiertas a discusión.

## Pronóstico oficial

### 1. ¿Qué verá el usuario si consulta un partido una semana antes y cuándo quedará fijado el pronóstico?

**Respuesta propuesta.** Publicar el pronóstico oficial 24 horas antes del inicio, aunque nadie abra la ficha. Hasta entonces, mostrar los antecedentes, los calendarios y la hora prevista de publicación. Si todavía falta una muestra al llegar al corte, registrar el pronóstico como pendiente. Aplicar el mismo corte en la evaluación histórica.

### 2. ¿Qué pasa si el partido se aplaza después de publicar el pronóstico y los clubes juegan otros encuentros antes de la nueva fecha?

**Respuesta propuesta.** Conservar la primera publicación con su fecha y marcarla como sustituida. Generar otra al llegar al corte de la nueva fecha, con los antecedentes disponibles entonces. Mostrar ambas en el historial y contar el partido una sola vez en las métricas, con el último pronóstico publicado antes del inicio real.

### 3. ¿Qué significa «próximo cruce» si hay dos partidos con la misma localía o si el encuentro seleccionado todavía no tiene fecha?

**Respuesta propuesta.** Elegir el primero con fecha confirmada. Si ninguno tiene fecha, usar el orden oficial de fase y jornada. Aplicar ese mismo orden para decidir qué rivales vienen después en la ficha. Si el proveedor tampoco informa ese orden, mostrar los encuentros como pendientes de programación.

## Datos y antecedentes

### 4. ¿Qué cuenta como partido jugado si la liga otorga un 3–0 administrativo o da por terminado un encuentro suspendido?

**Respuesta propuesta.** Mostrar el resultado oficial en la ficha con su estado. Para las muestras, Elo y la evaluación, exigir un marcador verificable al término del tiempo reglamentario. Así se evita contabilizar un 3–0 administrativo como tres goles anotados en el campo.

### 5. ¿Cómo se comprobará qué resultados estaban disponibles al pronosticar partidos de hace cinco temporadas?

**Respuesta propuesta.** Desde el lanzamiento, guardar tanto cuándo terminó cada partido como cuándo se recibió su resultado. Para la evaluación histórica, verificar si el proveedor conserva las horas de publicación y las correcciones. Si solo conserva el marcador definitivo, documentar la regla utilizada para estimar su disponibilidad y presentar la evaluación como una reconstrucción. Incluir esta capacidad entre los criterios de selección del proveedor.

### 6. ¿Qué verá el usuario si amplía la vista a diez partidos y solo hay siete disponibles entre las dos temporadas permitidas?

**Respuesta propuesta.** Mostrar los siete, indicar «7 de 10 partidos disponibles» y calcular los gráficos con denominador siete. El pronóstico seguirá disponible si sus muestras originales de cinco estaban completas. El usuario podrá reproducir cada porcentaje con los marcadores que ve.

## Modelo y evaluación

### 7. ¿Con qué Elo empieza la primera temporada de entrenamiento y qué puntuación conserva cada club al cambiar de temporada?

**Respuesta propuesta.** Iniciar a todos los clubes con el mismo valor si el historial previo es insuficiente para reconstruir Elo. Conservar la puntuación de quienes permanecen en la liga y calcular el Elo inicial de los ascendidos con la media de esos clubes, antes del primer partido de la nueva temporada. Fijar estas reglas antes de evaluar la quinta temporada.

### 8. ¿Sobre qué partidos se decidirá que el modelo supera a la referencia si algunos quedan sin pronóstico?

**Respuesta propuesta.** Calcular la pérdida logarítmica del modelo y de la referencia sobre los mismos encuentros. Publicar también la cobertura sobre el total elegible, por ejemplo, «240 de 300 partidos tuvieron pronóstico». Fijar la cobertura mínima antes de evaluar, porque el modelo podría superar la referencia y dejar sin pronóstico una parte importante del calendario.

### 9. ¿Qué se mostrará si la aplicación está lista y el modelo no supera el criterio de publicación?

**Respuesta propuesta.** Habilitar calendarios, antecedentes y gráficos, y mostrar «Modelo en evaluación» en el espacio de probabilidades. Si se usa el resultado de la quinta temporada para rediseñar el modelo, reservar un período posterior para evaluarlo de nuevo.

### 10. ¿Qué pronóstico puede publicarse si falla la API justo antes del corte y hay un resultado reciente sin confirmar?

**Respuesta propuesta.** Mostrar los datos guardados con su hora de actualización. Si el resultado faltante podría cambiar una muestra o el Elo de alguno de los clubes, registrar «Pronóstico pendiente por actualización de datos». Si la incidencia afecta únicamente a un escudo o a la fecha de un rival posterior, publicar normalmente. En el historial se distinguirá una falla de actualización de una falta real de partidos previos.
