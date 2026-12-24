"use client";

import { useState } from "react";
import { cambiarLocal } from "../servicios/seleccion";
import type { Club } from "../tipos/club";
import type { Seleccion } from "../tipos/comparacion";
import type { SeleccionEquipos } from "../tipos/seleccion-equipos";
import { SelectorEquipo } from "./selector-equipo";

type FormularioEquiposProps = {
  liga: string;
  temporada: string;
  clubes: Club[];
};

type Estado = "inicial" | "validando" | "valida" | { error: string };

export function FormularioEquipos({
  liga,
  temporada,
  clubes,
}: FormularioEquiposProps) {
  const [equipos, setEquipos] = useState<SeleccionEquipos>({});
  const [estado, setEstado] = useState<Estado>("inicial");
  const enviando = estado === "validando";
  const { local, visitante } = equipos;
  const visitantes = local
    ? clubes.filter((club) => club.id !== local.id)
    : [];

  function actualizarEquipos(seleccion: SeleccionEquipos) {
    setEquipos(seleccion);
    setEstado("inicial");
  }

  async function comparar() {
    if (!local || !visitante) return;
    setEstado("validando");
    const fallo = "No se pudo validar el cruce. Inténtalo de nuevo.";
    try {
      const seleccion: Seleccion = {
        liga,
        temporada,
        local: local.id,
        visitante: visitante.id,
      };
      const respuesta = await fetch("/api/comparaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(seleccion),
      });
      if (respuesta.ok) {
        setEstado("valida");
      } else {
        const { error } = await respuesta.json();
        setEstado({ error: typeof error === "string" ? error : fallo });
      }
    } catch {
      setEstado({ error: fallo });
    }
  }

  return (
    <fieldset className="grid min-w-0 gap-5" disabled={enviando}>
      <SelectorEquipo
        rol="local"
        clubes={clubes}
        elegido={local}
        onSeleccionar={(club) =>
          actualizarEquipos(cambiarLocal(equipos, club))
        }
      />
      <SelectorEquipo
        rol="visitante"
        clubes={visitantes}
        elegido={visitante}
        onSeleccionar={(club) => actualizarEquipos({ local, visitante: club })}
      />
      <button
        type="button"
        className="comparar rounded-xl font-semibold"
        onClick={comparar}
        disabled={!local || !visitante || local.id === visitante.id}
      >
        {enviando ? "Validando…" : "Comparar"}
      </button>
      {typeof estado === "object" && (
        <p role="alert" className="text-sm text-red-700">{estado.error}</p>
      )}
      {estado === "valida" && (
        <p role="status" className="text-sm text-emerald-800">
          Selección válida. {local?.nombre} recibe a {visitante?.nombre}.
        </p>
      )}
    </fieldset>
  );
}
