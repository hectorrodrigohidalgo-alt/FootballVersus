import type {
  ResultadoClub, ResultadoLiga, Seleccion,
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
  resultados: ResultadoLiga[], seleccion: Seleccion,
  consulta: number, fechaOficial?: string | null,
) {
  const inicio = fechaOficial ? Date.parse(fechaOficial) : Infinity;
  const disponibles = resultados.filter((partido) => {
    const conocido = Date.parse(partido.marcadorReglamentario.conocidoEn);
    return Date.parse(partido.fecha) <= conocido &&
      conocido <= consulta && conocido < inicio;
  }).sort(ordenarPartidos);

  function ultimosCinco(club: string, rol?: "local" | "visitante") {
    return disponibles
      .filter((partido) => rol
        ? partido[rol] === club
        : partido.local === club || partido.visitante === club)
      .slice(-5)
      .map((partido) => resultadoDelClub(partido, club));
  }

  return {
    formaReciente: {
      local: ultimosCinco(seleccion.local),
      visitante: ultimosCinco(seleccion.visitante),
    },
    formaPorLocalia: {
      local: ultimosCinco(seleccion.local, "local"),
      visitante: ultimosCinco(seleccion.visitante, "visitante"),
    },
  };
}
