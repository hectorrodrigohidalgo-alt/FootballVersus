"use client";

import { useState } from "react";
import { cambiarLocal } from "../servicios/seleccion";
import type { Club } from "../tipos/club";
import type { Comparacion, Seleccion } from "../tipos/comparacion";
import type { SeleccionEquipos } from "../tipos/seleccion-equipos";
import { FichaOficial } from "./ficha-oficial";
import { SelectorEquipo } from "./selector-equipo";

type FormularioEquiposProps = {
  liga: { id: string; nombre: string; temporada: string; clubes: Club[] };
};

type Estado =
  | { tipo: "inicial" | "validando" }
  | { tipo: "error"; error: string }
  | Comparacion;

export function FormularioEquipos({ liga }: FormularioEquiposProps) {
  const { temporada, clubes } = liga;
  const [equipos, setEquipos] = useState<SeleccionEquipos>({});
  const [estado, setEstado] = useState<Estado>({ tipo: "inicial" });
  const enviando = estado.tipo === "validando";
  const { local, visitante } = equipos;
  const visitantes = local
    ? clubes.filter((club) => club.id !== local.id)
    : [];

  function actualizarEquipos(seleccion: SeleccionEquipos) {
    setEquipos(seleccion);
    setEstado({ tipo: "inicial" });
  }

  async function comparar() {
    if (!local || !visitante) return;
    setEstado({ tipo: "validando" });
    const fallo = "No se pudo validar el cruce. Inténtalo de nuevo.";
    try {
      const seleccion: Seleccion = {
        liga: liga.id,
        temporada,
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

  if (estado.tipo === "oficial" && local && visitante) {
    return (
      <FichaOficial
        liga={liga.nombre}
        temporada={estado.temporada}
        local={local}
        visitante={visitante}
        fecha={estado.fecha}
        onVolver={() => setEstado({ tipo: "inicial" })}
      />
    );
  }

  return (
    <>
      <h1 className="portada flex items-center rounded-t-3xl text-white">
        Comparar <br />equipos
      </h1>
      <form className="grid gap-5 p-6 sm:px-10 sm:py-8">
        <div>
          <label htmlFor="liga">Liga</label>
          <div className="relative">
            <svg
              className="trofeo absolute text-blue-600"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"
            >
              <path d="M6 3h12v5a6 6 0 0 1-12 0ZM12 14v5M7 21h10" />
              <path d="M6 5H2v1q0 5 5 5m11-6h4v1q0 5-5 5M9 19h6v2H9Z" />
            </svg>
            <select id="liga" className="campo appearance-none pl-14">
              <option>{liga.nombre}</option>
            </select>
          </div>
        </div>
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
            onSeleccionar={(club) =>
              actualizarEquipos({ local, visitante: club })
            }
          />
          <button
            type="button"
            className="comparar rounded-xl font-semibold"
            autoFocus={Boolean(local && visitante)}
            onClick={comparar}
            disabled={!local || !visitante || local.id === visitante.id}
          >
            {enviando ? "Validando…" : "Comparar"}
          </button>
          {estado.tipo === "error" && (
            <p role="alert" className="text-sm text-red-700">{estado.error}</p>
          )}
          {estado.tipo === "hipotetico" && (
            <p role="status" className="text-sm text-emerald-800">
              Selección válida. {local?.nombre} recibe a {visitante?.nombre}.
            </p>
          )}
        </fieldset>
      </form>
    </>
  );
}
