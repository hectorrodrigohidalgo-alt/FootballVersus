import { useState } from "react";
import { cambiarLocal } from "../servicios/seleccion";
import type { Club } from "../tipos/club";
import type { Comparacion, Seleccion } from "../tipos/comparacion";
import type { Liga } from "../tipos/liga";
import type { SeleccionEquipos } from "../tipos/seleccion-equipos";

type Estado =
  | { tipo: "inicial" | "validando" }
  | { tipo: "error"; error: string }
  | Comparacion;

export function useFormularioEquipos(liga: Liga) {
  const [equipos, setEquipos] = useState<SeleccionEquipos>({});
  const [estado, setEstado] = useState<Estado>({ tipo: "inicial" });
  const { local, visitante } = equipos;
  const visitantes = local
    ? liga.clubes.filter((club) => club.id !== local.id)
    : [];
  const enviando = estado.tipo === "validando";
  const puedeComparar =
    !enviando && !!local && !!visitante && local.id !== visitante.id;

  function volver() {
    setEstado({ tipo: "inicial" });
  }

  function seleccionarLocal(club: Club) {
    setEquipos(cambiarLocal(equipos, club));
    volver();
  }

  function seleccionarVisitante(club: Club) {
    setEquipos({ local, visitante: club });
    volver();
  }

  async function comparar() {
    if (!puedeComparar) return;
    setEstado({ tipo: "validando" });
    const fallo = "No se pudo validar el cruce. Inténtalo de nuevo.";
    try {
      const seleccion: Seleccion = {
        liga: liga.id,
        temporada: liga.temporada,
        local: local.id,
        visitante: visitante.id,
      };
      const respuesta = await fetch("/api/comparaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seleccion),
      });
      const datos = await respuesta.json();
      if (respuesta.ok &&
        (datos.tipo === "oficial" || datos.tipo === "hipotetico")) {
        setEstado(datos);
      } else {
        const error = typeof datos.error === "string" ? datos.error : fallo;
        setEstado({ tipo: "error", error });
      }
    } catch {
      setEstado({ tipo: "error", error: fallo });
    }
  }

  return {
    local,
    visitante,
    visitantes,
    estado,
    enviando,
    puedeComparar,
    seleccionarLocal,
    seleccionarVisitante,
    comparar,
    volver,
  };
}
