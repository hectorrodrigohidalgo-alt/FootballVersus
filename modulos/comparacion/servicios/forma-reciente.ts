import type {
  PorEquipo, ResultadoClub, ResultadoLiga, Seleccion,
} from "../tipos/comparacion";
import { ordenarPartidos } from "./calendario";

function resultadoDelClub(partido: ResultadoLiga, club: string): ResultadoClub {
  const marcador = partido.marcadorReglamentario;
  if (marcador.local === marcador.visitante) return "E";
  const ganador = marcador.local > marcador.visitante
    ? partido.local : partido.visitante;
  return ganador === club ? "V" : "D";
}

export function calcularFormaReciente(
  resultados: PorEquipo<ResultadoLiga[]>, seleccion: Seleccion,
  consulta: number, fechaOficial?: string | null,
) {
  const inicio = fechaOficial ? Date.parse(fechaOficial) : Infinity;
  function muestra(partidos: ResultadoLiga[], club: string) {
    const actuales = partidos.filter((p) =>
      p.temporada === seleccion.temporada
    ).slice(-5);
    const faltan = 5 - actuales.length;
    const anteriores = faltan > 0 ? partidos.filter((p) =>
      p.temporada !== seleccion.temporada
    ).slice(-faltan) : [];
    const elegidos = [...anteriores, ...actuales].sort(ordenarPartidos);
    return {
      resultados: elegidos.map((p) => resultadoDelClub(p, club)),
      procedencia: elegidos.map(({ liga, temporada, division }) => ({
        temporada, division, esDivisionOrigen: liga !== seleccion.liga,
      })),
    };
  }

  function muestrasDelEquipo(rol: "local" | "visitante") {
    const club = seleccion[rol];
    const disponibles = resultados[rol].filter((partido) => {
      const conocido = Date.parse(partido.marcadorReglamentario.conocidoEn);
      return Date.parse(partido.fecha) <= conocido &&
        conocido <= consulta && conocido < inicio;
    }).sort(ordenarPartidos);
    return {
      general: muestra(disponibles, club),
      porLocalia: muestra(disponibles.filter((p) => p[rol] === club), club),
    };
  }

  const local = muestrasDelEquipo("local");
  const visitante = muestrasDelEquipo("visitante");
  return {
    formaReciente: {
      local: local.general.resultados, visitante: visitante.general.resultados,
    },
    formaPorLocalia: {
      local: local.porLocalia.resultados,
      visitante: visitante.porLocalia.resultados,
    },
    procedencia: {
      formaReciente: {
        local: local.general.procedencia,
        visitante: visitante.general.procedencia,
      },
      formaPorLocalia: {
        local: local.porLocalia.procedencia,
        visitante: visitante.porLocalia.procedencia,
      },
    },
  };
}
