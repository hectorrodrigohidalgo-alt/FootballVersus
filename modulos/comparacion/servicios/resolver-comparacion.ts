import type {
  Calendario, Comparacion, Edicion, Partido, PartidoProgramado, ProximoRival,
  Seleccion,
} from "../tipos/comparacion";
import { validarComparacion } from "./validar-comparacion";

function proximosRivales(partidos: PartidoProgramado[], club: string) {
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
  return crearFichaOficial(resultado, partido, calendario);
}

export async function consultarPartido(
  edicion: Edicion, id: string, calendario: Calendario,
) {
  const partido = await calendario.partidoPorId(edicion, id);
  if (!partido) return;

  const { local, visitante } = partido;
  const seleccion = { ...edicion, local: local.id, visitante: visitante.id };
  const comparacion = await crearFichaOficial(seleccion, partido, calendario);
  return { local, visitante, comparacion };
}

async function crearFichaOficial(
  seleccion: Seleccion, partido: Partido, calendario: Calendario,
): Promise<Comparacion> {
  const posteriores = partido.fecha === null
    ? []
    : await calendario.partidosPosteriores(seleccion, partido.fecha);
  return {
    ...seleccion,
    tipo: "oficial",
    partidoId: partido.id,
    fecha: partido.fecha,
    calendarios: {
      local: proximosRivales(posteriores, seleccion.local),
      visitante: proximosRivales(posteriores, seleccion.visitante),
    },
  };
}
