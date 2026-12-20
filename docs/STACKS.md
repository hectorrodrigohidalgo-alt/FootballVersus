# Stack tecnológico de FootballVersus

Versiones consultadas el 13 de diciembre de 2026. La compatibilidad conjunta queda pendiente de validación mediante instalación, compilación y pruebas.

| Área | Tecnologías | Uso |
|---|---|---|
| Aplicación web | Node.js 26 LTS, Next.js 16.5.1, React 19.3.1 y TypeScript 7.0.2 | Validar clubes y localía, abrir fichas oficiales o hipotéticas y mostrar calendarios. |
| Interfaz | Tailwind CSS 4.3.5 con @tailwindcss/postcss y Chart.js 4.6.2 | Adaptar los calendarios a móvil y escritorio y explorar muestras de cinco o diez partidos. |
| Datos | PostgreSQL 18.7, Drizzle ORM 0.45.4 y Drizzle Kit 0.31.11 | Consultar partidos, gestionar migraciones y conservar los pronósticos oficiales y sus muestras. Drizzle Studio permite inspeccionar las tablas. |
| Desarrollo local | Docker Compose 5.8.1 | Ejecutar PostgreSQL como servicio db con un volumen persistente. Next.js y Python se ejecutan en el equipo anfitrión. La aplicación TypeScript se conecta mediante DATABASE_URL. |
| Proveedor recomendado | API-Football v3 | Consultar clubes, escudos, calendarios y marcadores de la Premier League inglesa (ID 39). Usar el EFL Championship para completar el historial de los ascendidos. |
| Sincronización | Node.js, fetch y tareas programadas | Actualizar el calendario diariamente, recoger resultados tras el final previsto y registrar cuándo se conoció cada marcador. Actualizar cada encuentro por su identificador de proveedor. |
| Servicio de pronóstico | Python 3.13 y FastAPI 0.168.0 | Recibir clubes, localía, historial y fecha de corte. Devolver probabilidades y partidos utilizados o identificar la muestra incompleta. |
| Análisis y modelos | pandas 3.1.2 y scikit-learn 1.10.0 | Calcular Elo y estadísticas con el mismo corte temporal en entrenamiento e inferencia. Usar LogisticRegression multinomial como modelo principal y evaluar GradientBoostingClassifier con pérdida logarítmica como candidato. |
| Pruebas | Vitest 5.1.2, Playwright 1.66.0 y pytest 9.2.0 | Verificar reglas de la aplicación, recorridos en navegador y cálculos históricos. |

## Temporadas propuestas

Utilizar 2020/21 como historial previo, entrenar con 2021/22 a 2023/24, ajustar y comparar modelos en 2024/25 y evaluar el modelo elegido en 2025/26. Publicarlo para 2026/27 si obtiene menor pérdida logarítmica que la referencia histórica en los mismos partidos.

Antes de contratar el proveedor, verificar los 380 resultados de cada temporada completa de Premier League y las muestras previas en casa y fuera de los ascendidos en el Championship.

## Referencias

Las versiones de Tailwind, Next.js y Drizzle se consultaron con Context7 y se contrastaron con los registros de paquetes. Se eligieron las versiones estables de Drizzle ORM y Kit.

- [Next.js](https://www.npmjs.com/package/next), [Tailwind CSS](https://www.npmjs.com/package/tailwindcss), [Drizzle ORM](https://www.npmjs.com/package/drizzle-orm) y [Drizzle Kit](https://www.npmjs.com/package/drizzle-kit).
- [PostgreSQL](https://www.postgresql.org/support/versioning/) y [Docker Compose](https://github.com/docker/compose/releases).
- [FastAPI](https://pypi.org/project/fastapi/), [pandas](https://pypi.org/project/pandas/) y [scikit-learn](https://pypi.org/project/scikit-learn/).
- [API-Football v3](https://www.api-football.com/documentation-v3), [especificación funcional](spec.md) e [historias de usuario](stories.md).