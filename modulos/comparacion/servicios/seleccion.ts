import type { Club } from "../tipos/club";
import type { SeleccionEquipos } from "../tipos/seleccion-equipos";

export function cambiarLocal(
  { visitante }: SeleccionEquipos,
  local: Club,
): SeleccionEquipos {
  return {
    local,
    visitante: visitante?.id === local.id ? undefined : visitante,
  };
}
