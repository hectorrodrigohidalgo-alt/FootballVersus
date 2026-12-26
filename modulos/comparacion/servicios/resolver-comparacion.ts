import type {
  Calendario, Comparacion, PartidoPosterior, ProximoRival, Seleccion,
} from "../tipos/comparacion";
import { validarComparacion } from "./validar-comparacion";

function proximosRivales(partidos: PartidoPosterior[], club: string) {
  const rivales: ProximoRival[] = [];
  for (const { id, fecha, local, visitante } of partidos) {
    if (local.id !== club && visitante.id !== club) continue;
    const rival = local.id === club ? visitante : local;
    rivales.push({ partidoId: id, fecha, rival });
  }
  return rivales;
}

export async function resolverComparacion(
  seleccion: Seleccion,
  calendario: Calendario,
): Promise<Comparacion | { error: string }> {
  const resultado = await validarComparacion(seleccion, calendario);
  if ("error" in resultado) return resultado;

  const partido = await calendario.proximoPendiente(resultado);
  if (!partido) return { ...resultado, tipo: "hipotetico" };

  const posteriores = partido.fecha === null
    ? []
    : await calendario.partidosPosteriores(resultado, partido.fecha);
  return {
    ...resultado,
    tipo: "oficial",
    partidoId: partido.id,
    fecha: partido.fecha,
    calendarios: {
      local: proximosRivales(posteriores, resultado.local),
      visitante: proximosRivales(posteriores, resultado.visitante),
    },
  };
}
