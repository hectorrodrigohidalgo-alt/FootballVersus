import type {
  Calendario, Comparacion, Edicion, Partido, PartidoProgramado, ProximoRival,
  Seleccion,
} from "../tipos/comparacion";
import { desdeConsulta, esPosterior } from "./calendario";
import { validarComparacion } from "./validar-comparacion";

function proximosRivales(
  partidos: PartidoProgramado[], club: string, referencia?: Partido,
) {
  const rivales: ProximoRival[] = [];
  for (const partido of partidos) {
    const { id, fecha, local, visitante } = partido;
    if (local.id !== club && visitante.id !== club) continue;
    const posterior = referencia ? esPosterior(partido, referencia) : true;
    if (posterior === false) continue;
    const rival = local.id === club ? visitante : local;
    const fila: ProximoRival = { partidoId: id, fecha, rival };
    if (posterior === undefined) fila.ordenPendiente = true;
    rivales.push(fila);
  }
  return rivales;
}

function crearCalendarios(
  seleccion: Seleccion, partidos: PartidoProgramado[], referencia?: Partido,
) {
  return {
    local: proximosRivales(partidos, seleccion.local, referencia),
    visitante: proximosRivales(partidos, seleccion.visitante, referencia),
  };
}

export async function resolverComparacion(
  seleccion: Seleccion,
  calendario: Calendario,
  consulta = Date.now(),
): Promise<Comparacion | { error: string }> {
  const resultado = await validarComparacion(seleccion, calendario);
  if ("error" in resultado) return resultado;

  const partido = await calendario.proximoPendiente(resultado);
  if (partido) return crearFichaOficial(resultado, partido, calendario);

  const partidos = await calendario.partidosDeEquipos(resultado);
  const proximos = partidos.filter((p) => desdeConsulta(p, consulta));
  return {
    ...resultado,
    tipo: "hipotetico",
    calendarios: crearCalendarios(resultado, proximos),
  };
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
  const partidos = await calendario.partidosDeEquipos(seleccion);
  return {
    ...seleccion,
    tipo: "oficial",
    partidoId: partido.id,
    fecha: partido.fecha,
    calendarios: crearCalendarios(seleccion, partidos, partido),
  };
}
