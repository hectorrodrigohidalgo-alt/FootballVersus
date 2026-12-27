"use client";

import { useFormularioEquipos } from "../../hooks/use-formulario-equipos";
import type { Liga } from "../../tipos/liga";
import { FichaComparacion } from "../ficha/ficha-comparacion";
import { SelectorEquipo } from "./selector-equipo";

type FormularioEquiposProps = {
  liga: Liga;
};

export function FormularioEquipos({ liga }: FormularioEquiposProps) {
  const {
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
  } = useFormularioEquipos(liga);

  if (
    local && visitante &&
    (estado.tipo === "oficial" || estado.tipo === "hipotetico")
  ) {
    return (
      <FichaComparacion
        liga={liga.nombre}
        comparacion={estado}
        local={local}
        visitante={visitante}
        onVolver={volver}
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
            clubes={liga.clubes}
            elegido={local}
            onSeleccionar={seleccionarLocal}
          />
          <SelectorEquipo
            rol="visitante"
            clubes={visitantes}
            elegido={visitante}
            onSeleccionar={seleccionarVisitante}
          />
          <button
            type="button"
            className="comparar rounded-xl font-semibold"
            autoFocus={puedeComparar}
            onClick={comparar}
            disabled={!puedeComparar}
          >
            {enviando ? "Validando…" : "Comparar"}
          </button>
          {estado.tipo === "error" && (
            <p role="alert" className="text-sm text-red-700">{estado.error}</p>
          )}
        </fieldset>
      </form>
    </>
  );
}
