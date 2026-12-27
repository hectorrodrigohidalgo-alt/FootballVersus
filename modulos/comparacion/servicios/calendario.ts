import type { Partido } from "../tipos/comparacion";

export function ordenarPartidos(a: Partido, b: Partido) {
  if (a.fecha === null && b.fecha !== null) return 1;
  if (a.fecha !== null && b.fecha === null) return -1;
  if (a.fecha !== null && b.fecha !== null) {
    const diferencia = Date.parse(a.fecha) - Date.parse(b.fecha);
    if (diferencia) return diferencia;
  } else {
    const jornadaA = a.jornada ?? Infinity;
    const jornadaB = b.jornada ?? Infinity;
    if (jornadaA !== jornadaB) return jornadaA - jornadaB;
  }
  return a.id.localeCompare(b.id);
}

export function desdeConsulta(partido: Partido, consulta: number) {
  return partido.fecha === null || Date.parse(partido.fecha) >= consulta;
}

export function esPosterior(
  partido: Partido, referencia: Partido,
): boolean | undefined {
  if (partido.id === referencia.id) return false;
  if (partido.fecha !== null && referencia.fecha !== null) {
    return Date.parse(partido.fecha) > Date.parse(referencia.fecha);
  }
  if (partido.jornada == null || referencia.jornada == null) return;
  return partido.jornada > referencia.jornada;
}
