import type { Seleccion } from "../tipos/comparacion";

function esId(valor: unknown): valor is string {
  return typeof valor === "string" && valor.trim().length > 0;
}

export function leerSeleccion(valor: unknown): Seleccion | undefined {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) return;

  const datos = valor as Record<string, unknown>;
  const { liga, temporada, local, visitante } = datos;
  if (esId(liga) && esId(temporada) && esId(local) && esId(visitante)) {
    return { liga, temporada, local, visitante };
  }
}
