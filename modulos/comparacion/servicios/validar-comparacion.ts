import type { Calendario, Seleccion } from "../tipos/comparacion";

export async function validarComparacion(
  seleccion: Seleccion,
  calendario: Pick<Calendario, "clubesHabilitados">,
) {
  const { liga, temporada, local, visitante } = seleccion;
  if (local === visitante) {
    return { error: "El local y el visitante deben ser distintos." };
  }

  const clubes = await calendario.clubesHabilitados(liga, temporada);
  if (!clubes.includes(local) || !clubes.includes(visitante)) {
    return { error: "Selecciona clubes de la liga y temporada habilitadas." };
  }
  return seleccion;
}
