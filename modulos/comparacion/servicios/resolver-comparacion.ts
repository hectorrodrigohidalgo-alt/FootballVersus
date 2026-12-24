import type {
  Calendario, Comparacion, Seleccion,
} from "../tipos/comparacion";
import { validarComparacion } from "./validar-comparacion";

export async function resolverComparacion(
  seleccion: Seleccion,
  calendario: Calendario,
): Promise<Comparacion | { error: string }> {
  const resultado = await validarComparacion(seleccion, calendario);
  if ("error" in resultado) return resultado;

  const partido = await calendario.proximoPendiente(resultado);
  if (!partido) return { ...resultado, tipo: "hipotetico" };
  return {
    ...resultado,
    tipo: "oficial",
    partidoId: partido.id,
    fecha: partido.fecha,
  };
}
