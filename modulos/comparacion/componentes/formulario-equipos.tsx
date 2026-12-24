"use client";

import { useState } from "react";
import { cambiarLocal } from "../servicios/seleccion";
import type { Club } from "../tipos/club";
import type { SeleccionEquipos } from "../tipos/seleccion-equipos";
import { SelectorEquipo } from "./selector-equipo";

export function FormularioEquipos({ clubes }: { clubes: Club[] }) {
  const [equipos, setEquipos] = useState<SeleccionEquipos>({});
  const { local, visitante } = equipos;
  const visitantes = local
    ? clubes.filter((club) => club.id !== local.id)
    : [];

  return (
    <>
      <SelectorEquipo
        rol="local"
        clubes={clubes}
        elegido={local}
        onSeleccionar={(club) => setEquipos(cambiarLocal(equipos, club))}
      />
      <SelectorEquipo
        rol="visitante"
        clubes={visitantes}
        elegido={visitante}
        onSeleccionar={(club) => setEquipos({ local, visitante: club })}
      />
      <button
        type="button"
        className="comparar rounded-xl font-semibold"
        disabled={!local || !visitante || local.id === visitante.id}
      >
        Comparar
      </button>
    </>
  );
}
